import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { notifyQuoteSent } from '../../../../lib/discordBotService';
import { sendEmail } from '../../../../lib/emailService';
import { requireAuth, addSecurityHeaders, createErrorResponse } from '../../../../lib/security';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> }
) {
  try {
    const { quoteId } = await params;
    const { reason, adminNotes } = await request.json();

    // 1. Get quote
    const quote = await db.quotes.getById(quoteId);
    if (!quote) {
      return addSecurityHeaders(createErrorResponse('Quote not found', 404));
    }

    // 2. Check authentication
    const { user, error: authError } = await requireAuth(request);
    const isAdmin = !authError && user?.app_metadata?.role === 'admin';

    // 3. Handle based on user type
    if (isAdmin) {
      // Admin rejecting a pending quote
      if (quote.approval_status !== 'pending') {
        return addSecurityHeaders(createErrorResponse('Can only reject pending quotes', 400));
      }

      const updatedQuote = await db.quotes.update(quoteId, {
        approval_status: 'rejected',
        admin_notes: adminNotes || reason,
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      });

      await db.activityLog.logLeadEvent(quote.lead_id, 'quote_rejected_by_admin', {
        quote_id: quoteId,
        total: quote.total,
        rejected_by: user.id,
        reason: reason,
        admin_notes: adminNotes,
      });

      return addSecurityHeaders(NextResponse.json({
        success: true,
        quote: updatedQuote,
        message: 'Quote rejected by admin',
      }));
    } else {
      // Lead declining a sent quote (no auth required for public link)
      if (quote.status !== 'sent' && quote.status !== 'viewed') {
        return addSecurityHeaders(createErrorResponse('Quote not available for response', 400));
      }

      await db.quotes.update(quoteId, {
        status: 'rejected',
        rejection_reason: reason,
        rejected_at: new Date().toISOString(),
      });

      await db.activityLog.logLeadEvent(quote.lead_id, 'quote_declined', {
        quote_id: quoteId,
        total: quote.total,
        reason: reason,
      });

      // Get lead info for notifications
      const lead = await db.leads.getById(quote.lead_id);

      // Notify admin - Discord (non-blocking)
      notifyQuoteSent(quote.lead_id, {
        quoteId: quoteId,
        total: quote.total,
        declined: true,
        reason: reason,
      }).catch((err: Error) => {
        console.error('Failed to send Discord notification:', err);
      });

      // Notify admin - Email (non-blocking)
      if (lead) {
        sendEmail({
          to: 'exilencegroup@gmail.com',
          subject: `❌ Proposal Declined - ${lead.name}`,
          body: `
            <div style="text-align: center; padding: 20px; background: #fef2f2; color: #991b1b;">
              <h1 style="font-size: 48px; margin: 0;">😞</h1>
              <h2 style="margin: 10px 0;">Proposal Declined</h2>
            </div>
            
            <div style="padding: 20px;">
              <p><strong>${lead.name}</strong> (${lead.email}) has <strong>DECLINED</strong> the proposal.</p>
              
              <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #ef4444;">
                <p><strong>Lead:</strong> ${lead.name} ${lead.company ? `(${lead.company})` : ''}</p>
                <p><strong>Industry:</strong> ${lead.industry || 'N/A'}</p>
                <p><strong>Proposal Value:</strong> $${quote.total.toLocaleString()}</p>
                <p><strong>Quote:</strong> ${quote.title}</p>
              </div>
              
              ${reason ? `
              <div style="background: #fff7ed; padding: 15px; border-radius: 6px; border-left: 4px solid #f97316; margin: 20px 0;">
                <p><strong>Reason Given:</strong></p>
                <p style="color: #9a3412;">${reason}</p>
              </div>
              ` : ''}
              
              <p style="background: #f3f4f6; padding: 15px; border-radius: 6px; color: #4b5563;">
                <strong>Suggestion:</strong> Consider following up with ${lead.name} to understand their concerns and potentially revise the proposal.
              </p>
              
              <p>
                <a href="${process.env.NEXT_PUBLIC_APP_URL || 'https://exilence.vercel.app'}/admin/leads?id=${lead.id}" 
                   style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-top: 10px;">
                  View Lead Profile
                </a>
              </p>
            </div>
          `,
          html: true,
          fromName: 'Exilence System',
        }).catch((err: Error) => {
          console.error('Failed to send admin email notification:', err);
        });
      }

      return addSecurityHeaders(NextResponse.json({
        success: true,
        message: 'Quote declined',
      }));
    }

  } catch (error) {
    console.error('Reject quote error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to reject quote',
      500,
      error
    ));
  }
}
