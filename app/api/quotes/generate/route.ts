import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { createQuote, generateQuote, generateQuotePDF } from '../../../lib/quoteService';
import { notifyQuoteSent } from '../../../lib/discordBotService';
import { sendEmail } from '../../../lib/emailService';
import { requireAuth, checkRateLimit, validateInput, addSecurityHeaders, createErrorResponse, verifyOwnership } from '../../../lib/security';
import { QuoteGenerateSchema } from '../../../lib/validation';
import { appBaseUrl } from '../../../lib/brandSystem';

export async function POST(request: NextRequest) {
  try {
    // 1. Check rate limit
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? request.headers.get('x-real-ip') ?? 'unknown';
    const rateLimitResult = await checkRateLimit(`quote_generate:${ip}`);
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
    const { data: validatedData, error: validationError } = await validateInput(QuoteGenerateSchema, body);
    if (validationError) {
      return addSecurityHeaders(validationError);
    }
    
    const { leadId, meetingId, customItems } = validatedData as any;

    // 4. Verify lead ownership (prevent IDOR)
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }
    
    const isLeadOwner = await verifyOwnership(user.id, 'lead', leadId);
    const isAdmin = user.app_metadata?.role === 'admin';
    if (!isLeadOwner && !isAdmin) {
      return addSecurityHeaders(createErrorResponse('Access denied to this lead', 403));
    }

    // 5. Verify meeting ownership if provided
    if (meetingId) {
      const meeting = await db.meetings.getById?.(meetingId);
      if (!meeting) {
        return addSecurityHeaders(createErrorResponse('Meeting not found', 404));
      }
      if (meeting.lead_id !== leadId) {
        return addSecurityHeaders(createErrorResponse('Meeting does not belong to this lead', 403));
      }
    }

    // 6. Generate quote
    const generated = await generateQuote(leadId);
    if (!generated) {
      return addSecurityHeaders(createErrorResponse('Failed to generate quote', 500));
    }

    // 7. Create quote in database
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const quote = await db.quotes.create({
      lead_id: leadId,
      meeting_id: meetingId || null,
      title: generated.title,
      description: generated.description,
      items: generated.items,
      subtotal: generated.subtotal,
      discount: generated.discount,
      tax: generated.tax,
      total: generated.total,
      status: 'sent',
      approval_status: 'approved',
      valid_until: validUntil.toISOString(),
      notes: generated.notes,
      created_by: user.id,
    });

    // 8. Update lead status
    await db.leads.updateStatus(leadId, 'quote_sent');

    // 9. Log activity with user attribution
    await db.activityLog.logLeadEvent(leadId, 'quote_generated', {
      quote_id: quote.id,
      total: generated.total,
      meeting_id: meetingId,
      generated_by: user.id,
      ip_address: ip,
    });

    // 10. Send Discord notification (non-blocking)
    notifyQuoteSent(leadId, {
      title: generated.title,
      total: generated.total,
      validUntil: validUntil.toISOString(),
      generatedBy: user.email,
    }).catch(err => {
      console.error('Failed to send Discord notification:', err);
    });

    // 11. Send email to lead with quote
    try {
      const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quote.id}`;
      
      await sendEmail({
        to: lead.email,
        subject: `Your AI Implementation Quote - ${lead.company || lead.name}`,
        body: `
Hi ${lead.name},

Thank you for the opportunity to work with ${lead.company || 'your company'}.

Based on our discussion, I've prepared a custom quote for your AI implementation project.

**Quote Details:**
- Total: $${generated.total.toLocaleString()}
- Valid Until: ${validUntil.toLocaleDateString()}

You can view and accept your quote here: ${quoteUrl}

If you have any questions or would like to discuss the quote further, please don't hesitate to reach out.

Best regards,
Exile
Exilence Group
exilencegroup@gmail.com
        `,
      });

      // Log email sent
      await db.activityLog.logLeadEvent(leadId, 'quote_email_sent', {
        quote_id: quote.id,
        sent_by: user.id,
      });
    } catch (emailError) {
      console.error('Failed to send quote email:', emailError);
      // Don't fail the quote creation if email fails
    }

    // 12. Generate PDF for the quote
    let pdfUrl: string | null = null;
    try {
      const pdfBase64 = await generateQuotePDF(quote, lead);
      if (pdfBase64) {
        // In a real implementation, you would upload this to a storage service
        // For now, we'll return the base64 data URL
        pdfUrl = pdfBase64;
      }
    } catch (pdfError) {
      console.error('Failed to generate PDF:', pdfError);
      // Don't fail the quote creation if PDF generation fails
    }

    // 13. Return success response with security headers
    const response = NextResponse.json({ 
      success: true, 
      quote,
      pdfUrl,
      rateLimit: {
        remaining: rateLimitResult.remaining,
        reset: rateLimitResult.reset,
      }
    });

    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Generate quote error:', error);
    return addSecurityHeaders(createErrorResponse('Failed to generate quote', 500, error));
  }
}
