import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { generateQuotePDF } from '../../../../lib/quoteService';
import { sendEmail } from '../../../../lib/emailService';
import { notifyQuoteSent } from '../../../../lib/discordBotService';
import { requireAuth, addSecurityHeaders, createErrorResponse } from '../../../../lib/security';
import { appBaseUrl } from '../../../../lib/brandSystem';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> }
) {
  try {
    // 1. Require authentication
    const { user, error: authError } = await requireAuth(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    const { quoteId } = await params;
    const { adminNotes } = await request.json();

    // 2. Get quote
    const quote = await db.quotes.getById(quoteId);
    if (!quote) {
      return addSecurityHeaders(createErrorResponse('Quote not found', 404));
    }

    // 3. Verify ownership (admin only for approvals)
    const isAdmin = user.app_metadata?.role === 'admin';
    if (!isAdmin) {
      return addSecurityHeaders(createErrorResponse('Only admins can approve quotes', 403));
    }

    // 4. Get lead info
    const lead = await db.leads.getById(quote.lead_id);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }

    // 5. Generate PDF
    let pdfBase64: string | null = null;
    try {
      pdfBase64 = await generateQuotePDF(quote, lead);
    } catch (pdfError) {
      console.error('PDF generation failed:', pdfError);
      // Continue without PDF if generation fails
    }

    // 6. Update quote status
    const updatedQuote = await db.quotes.approveAndSend(quoteId, adminNotes);

    // 7. Update lead status
    await db.leads.updateStatus(quote.lead_id, 'quote_sent');

    // 8. Log activity
    await db.activityLog.logLeadEvent(quote.lead_id, 'quote_approved_and_sent', {
      quote_id: quoteId,
      total: quote.total,
      approved_by: user.id,
      admin_notes: adminNotes,
    });

    // 9. Send email to lead (non-blocking)
    try {
      const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quoteId}`;
      const emailBody = `
        <h2>Your Exilence AI Proposal is Ready</h2>
        <p>Hi ${lead.name},</p>
        <p>Thank you for meeting with us. Based on our discussion, we've prepared a personalized proposal for your AI implementation.</p>
        <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
          <h3>${quote.title}</h3>
          <p><strong>Total Investment:</strong> $${quote.total.toLocaleString()}</p>
          <p><strong>Valid Until:</strong> ${new Date(quote.valid_until).toLocaleDateString()}</p>
        </div>
        <p><a href="${quoteUrl}" style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Full Proposal</a></p>
        <p>Or copy and paste this link:<br>${quoteUrl}</p>
        <p>This proposal is valid for 14 days. Please review and let us know if you have any questions.</p>
        <p>Best regards,<br>Nishant & The Exilence Team</p>
      `;

      await sendEmail({
        to: lead.email,
        subject: `Your Exilence AI Proposal - $${quote.total.toLocaleString()}`,
        body: emailBody,
        html: true,
        fromName: 'Exilence',
      });
    } catch (emailError) {
      console.error('Failed to send quote email:', emailError);
      // Don't fail if email fails - admin can resend manually
    }

    // 9. Send Discord notification (non-blocking)
    notifyQuoteSent(quote.lead_id, {
      quoteId: quoteId,
      total: quote.total,
      approvedBy: user.email,
    }).catch((err: Error) => {
      console.error('Failed to send Discord notification:', err);
    });

    // 10. Return success
    return addSecurityHeaders(NextResponse.json({
      success: true,
      quote: updatedQuote,
      message: 'Quote approved and sent to lead',
    }));

  } catch (error) {
    console.error('Approve quote error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to approve and send quote',
      500,
      error
    ));
  }
}
