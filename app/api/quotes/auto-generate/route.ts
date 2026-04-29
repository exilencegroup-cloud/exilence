import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { generateQuote } from '../../../lib/quoteService';
import { notifyNewProposalPending } from '../../../lib/discordBotService';
import { requireAuth, addSecurityHeaders, createErrorResponse } from '../../../lib/security';

export async function POST(request: NextRequest) {
  try {
    // 1. Require authentication
    const { user, error: authError } = await requireAuth(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // 2. Get request data
    const { leadId, meetingId, transcript, recordingUrl } = await request.json();

    if (!leadId) {
      return addSecurityHeaders(createErrorResponse('Lead ID is required', 400));
    }

    // 3. Get lead data
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }

    // 4. Get meeting data if provided
    let meetingTranscript = transcript;
    if (meetingId && !transcript) {
      const meeting = await db.meetings.getById?.(meetingId);
      if (meeting?.transcript) {
        meetingTranscript = meeting.transcript;
      }
    }

    // 5. Generate quote using AI
    const generatedQuote = await generateQuote(leadId, meetingTranscript);
    
    if (!generatedQuote) {
      return addSecurityHeaders(createErrorResponse('Failed to generate quote', 500));
    }

    // 6. Create quote in database with pending approval status
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 14); // 14 days validity

    const quote = await db.quotes.create({
      lead_id: leadId,
      meeting_id: meetingId,
      title: generatedQuote.title,
      description: generatedQuote.description,
      items: generatedQuote.items,
      subtotal: generatedQuote.subtotal,
      discount: generatedQuote.discount,
      tax: generatedQuote.tax,
      total: generatedQuote.total,
      notes: generatedQuote.notes,
      status: 'draft',
      approval_status: 'pending',
      valid_until: validUntil.toISOString(),
      created_by: user.id,
    });

    // 7. Update lead status
    await db.leads.updateStatus(leadId, 'meeting_complete');

    // 8. Log activity
    await db.activityLog.logLeadEvent(leadId, 'quote_generated', {
      quote_id: quote.id,
      meeting_id: meetingId,
      total: generatedQuote.total,
      item_count: generatedQuote.items.length,
      auto_generated: true,
    });

    // 9. Send Discord notification (non-blocking)
    notifyNewProposalPending(leadId, {
      quoteId: quote.id,
      total: generatedQuote.total,
      itemCount: generatedQuote.items.length,
      generatedBy: user.email,
    }).catch((err: Error) => {
      console.error('Failed to send Discord notification:', err);
    });

    // 10. Return success
    return addSecurityHeaders(NextResponse.json({
      success: true,
      quote: quote,
      message: 'Quote generated and pending approval',
    }));

  } catch (error) {
    console.error('Auto-generate quote error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to auto-generate quote',
      500,
      error
    ));
  }
}
