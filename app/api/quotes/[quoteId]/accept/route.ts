import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { notifyContractSigned } from '../../../../lib/discordBotService';
import { sendEmail } from '../../../../lib/emailService';
import { addSecurityHeaders, createErrorResponse } from '../../../../lib/security';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> }
) {
  try {
    const { quoteId } = await params;

    // 1. Get quote
    const quote = await db.quotes.getById(quoteId);
    if (!quote) {
      return addSecurityHeaders(createErrorResponse('Quote not found', 404));
    }

    // 2. Check if already responded
    if (quote.status === 'approved' || quote.status === 'rejected') {
      return addSecurityHeaders(createErrorResponse('Quote already responded to', 400));
    }

    // 3. Update quote status
    await db.quotes.update(quoteId, {
      status: 'approved',
      approved_at: new Date().toISOString(),
    });

    // 4. Update lead status
    await db.leads.updateStatus(quote.lead_id, 'quote_reviewed');

    // 5. Log activity
    await db.activityLog.logLeadEvent(quote.lead_id, 'quote_accepted', {
      quote_id: quoteId,
      total: quote.total,
    });

    // 6. Get lead info for notifications
    const lead = await db.leads.getById(quote.lead_id);

    // 7. Send Discord notification (non-blocking)
    notifyContractSigned(quote.lead_id, {
      quoteId: quoteId,
      total: quote.total,
    }).catch((err: Error) => {
      console.error('Failed to send Discord notification:', err);
    });

    // 8. Send email notification to admin (non-blocking)
    if (lead) {
      sendEmail({
        to: 'exilencegroup@gmail.com',
        subject: `🎉 PROPOSAL ACCEPTED! - ${lead.name} - $${quote.total.toLocaleString()}`,
        body: `
          <div style="text-align: center; padding: 20px; background: #000; color: #fff;">
            <h1 style="font-size: 48px; margin: 0;">🎉</h1>
            <h2 style="margin: 10px 0;">Proposal Accepted!</h2>
          </div>
          
          <div style="padding: 20px;">
            <p><strong>${lead.name}</strong> (${lead.email}) has <strong>ACCEPTED</strong> the proposal!</p>
            
            <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #22c55e;">
              <p><strong>Lead:</strong> ${lead.name} ${lead.company ? `(${lead.company})` : ''}</p>
              <p><strong>Industry:</strong> ${lead.industry || 'N/A'}</p>
              <p><strong>Project Value:</strong> <span style="font-size: 24px; color: #22c55e; font-weight: bold;">$${quote.total.toLocaleString()}</span></p>
              <p><strong>Quote:</strong> ${quote.title}</p>
            </div>
            
            <p style="background: #fef3c7; padding: 15px; border-radius: 6px; color: #92400e;">
              <strong>Next Steps:</strong> Contact ${lead.name} to finalize the contract and begin onboarding.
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

    // 9. Return success
    return addSecurityHeaders(NextResponse.json({
      success: true,
      message: 'Quote accepted successfully',
    }));

  } catch (error) {
    console.error('Quote accept error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to accept quote',
      500,
      error
    ));
  }
}
