import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { notifyMeetingCompleted, notifyNewProposalPending } from '../../../lib/discordBotService';
import { generateQuote } from '../../../lib/quoteService';
import { sendEmail } from '../../../lib/emailService';
import { requireAuth, checkRateLimit, validateInput, addSecurityHeaders, createErrorResponse, verifyOwnership } from '../../../lib/security';
import { MeetingCompleteSchema } from '../../../lib/validation';
import { appBaseUrl } from '../../../lib/brandSystem';

export async function POST(request: NextRequest) {
  try {
    // 1. Check rate limit
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? request.headers.get('x-real-ip') ?? 'unknown';
    const rateLimitResult = await checkRateLimit(`meeting_complete:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(NextResponse.json({ 
        error: 'Rate limit exceeded. Please try again later.' 
      }, { status: 429, headers: { 'Retry-After': '60' } }));
    }

    // 2. Require authentication
    const { user, error: authError } = await requireAuth(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // 3. Validate input
    const body = await request.json();
    const { data: validatedData, error: validationError } = await validateInput(MeetingCompleteSchema, body);
    if (validationError) {
      return addSecurityHeaders(validationError);
    }

    const { meetingId, duration, notes, outcome, nextSteps, recordingUrl } = validatedData as any;

    // 4. Verify meeting exists and ownership
    const meeting = await db.meetings.getById?.(meetingId);
    if (!meeting) {
      return addSecurityHeaders(createErrorResponse('Meeting not found', 404));
    }

    // 5. Check ownership (prevent IDOR)
    const isOwner = await verifyOwnership(user.id, 'meeting', meetingId);
    const isAdmin = user.app_metadata?.role === 'admin';
    if (!isOwner && !isAdmin) {
      return addSecurityHeaders(createErrorResponse('Access denied', 403));
    }

    // 6. Validate lead ownership
    const lead = await db.leads.getById(meeting.lead_id);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }

    const isLeadOwner = await verifyOwnership(user.id, 'lead', meeting.lead_id);
    if (!isLeadOwner && !isAdmin) {
      return addSecurityHeaders(createErrorResponse('Access denied to this lead', 403));
    }

    // 7. Update meeting with completion data
    const updateData: any = {
      status: 'completed',
      actual_duration: duration || meeting.duration,
      notes: notes || '',
      outcome: outcome || 'qualified',
      completed_by: user.id,
      completed_at: new Date().toISOString(),
    };

    if (recordingUrl) {
      updateData.recording_url = recordingUrl;
    }

    if (nextSteps) {
      updateData.next_steps = nextSteps;
    }

    await db.meetings.update(meetingId, updateData);

    // 8. Update lead status based on outcome
    const statusMap: Record<string, string> = {
      'qualified': 'meeting_complete',
      'follow_up': 'nurturing',
      'not_interested': 'lost',
      'needs_info': 'engaged',
    };

    const newStatus = statusMap[outcome] || 'meeting_complete';
    await db.leads.updateStatus(meeting.lead_id, newStatus as any);

    // 9. Log activity with user attribution
    await db.activityLog.logLeadEvent(meeting.lead_id, 'meeting_completed', {
      meeting_id: meetingId,
      outcome,
      duration: duration || meeting.duration,
      notes: notes?.substring(0, 500),
      completed_by: user.id,
      ip_address: ip,
    });

    // 10. Send Discord notification (non-blocking)
    notifyMeetingCompleted(meeting.lead_id, {
      duration: duration || meeting.duration,
      followUpActions: nextSteps ? [nextSteps] : undefined,
      completedBy: user.email,
    }).catch((err: Error) => {
      console.error('Failed to send Discord notification:', err);
    });

    // 11. Auto-generate quote for qualified leads (non-blocking)
    let generatedQuote = null;
    if (outcome === 'qualified' || !outcome) {
      try {
        // Get transcript from meeting or notes
        const transcript = meeting.transcript || notes || '';
        
        // Generate quote using AI
        const quoteData = await generateQuote(meeting.lead_id, transcript);
        
        if (quoteData) {
          // Create quote with pending approval status
          const validUntil = new Date();
          validUntil.setDate(validUntil.getDate() + 14);

          generatedQuote = await db.quotes.create({
            lead_id: meeting.lead_id,
            meeting_id: meetingId,
            title: quoteData.title,
            description: quoteData.description,
            items: quoteData.items,
            subtotal: quoteData.subtotal,
            discount: quoteData.discount,
            tax: quoteData.tax,
            total: quoteData.total,
            notes: quoteData.notes,
            status: 'draft',
            approval_status: 'pending',
            valid_until: validUntil.toISOString(),
            created_by: user.id,
          });

          // Log activity
          await db.activityLog.logLeadEvent(meeting.lead_id, 'quote_auto_generated', {
            quote_id: generatedQuote.id,
            meeting_id: meetingId,
            total: quoteData.total,
            auto_generated: true,
          });

          // Notify admin for approval - Discord
          notifyNewProposalPending(meeting.lead_id, {
            quoteId: generatedQuote.id,
            total: quoteData.total,
            itemCount: quoteData.items.length,
            generatedBy: user.email,
          }).catch((err: Error) => {
            console.error('Failed to send Discord notification:', err);
          });

          // Notify admin for approval - Email
          const adminReviewUrl = `${appBaseUrl().replace(/\/$/, '')}/admin/quotes/pending`;
          sendEmail({
            to: 'exilencegroup@gmail.com',
            subject: `📝 New Proposal Pending Approval - ${lead.name}`,
            body: `
              <h2>New AI-Generated Proposal Ready for Review</h2>
              <p>A new proposal has been generated from the meeting with <strong>${lead.name}</strong> (${lead.email}).</p>
              
              <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
                <p><strong>Lead:</strong> ${lead.name} ${lead.company ? `(${lead.company})` : ''}</p>
                <p><strong>Industry:</strong> ${lead.industry || 'N/A'}</p>
                <p><strong>Proposal Total:</strong> $${quoteData.total.toLocaleString()}</p>
                <p><strong>Items:</strong> ${quoteData.items.length}</p>
                <p><strong>Generated by:</strong> ${user.email}</p>
              </div>
              
              <p>
                <a href="${adminReviewUrl}" style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Review Proposal
                </a>
              </p>
              
              <p style="color: #666; font-size: 12px; margin-top: 20px;">
                Or visit: ${adminReviewUrl}
              </p>
            `,
            html: true,
            fromName: 'Exilence System',
          }).catch((err: Error) => {
            console.error('Failed to send admin email notification:', err);
          });
        }
      } catch (quoteError) {
        console.error('Auto-quote generation failed:', quoteError);
        // Don't fail the meeting completion if quote generation fails
      }
    }

    // 12. Return success response with security headers
    const response = NextResponse.json({ 
      success: true, 
      meeting: await db.meetings.getById?.(meetingId),
      lead: await db.leads.getById(meeting.lead_id),
      quote: generatedQuote,
      quoteGenerated: !!generatedQuote,
      rateLimit: {
        remaining: rateLimitResult.remaining,
        reset: rateLimitResult.reset,
      }
    });

    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Complete meeting error:', error);
    return addSecurityHeaders(createErrorResponse('Failed to complete meeting', 500, error));
  }
}
