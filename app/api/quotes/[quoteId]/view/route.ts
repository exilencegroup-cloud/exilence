import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { notifyQuoteViewed } from '../../../../lib/discordBotService';
import { sendEmail } from '../../../../lib/emailService';
import { addSecurityHeaders, createErrorResponse } from '../../../../lib/security';
import { appBaseUrl } from '../../../../lib/brandSystem';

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

    // 2. Update view count and status
    const now = new Date().toISOString();
    const viewCount = (quote.view_count || 0) + 1;
    
    await db.quotes.update(quoteId, {
      status: quote.status === 'sent' ? 'viewed' : quote.status,
      viewed_at: now,
      view_count: viewCount,
    });

    // 3. Update lead status if first view
    if (quote.status === 'sent') {
      await db.leads.updateStatus(quote.lead_id, 'quote_reviewed');
    }

    // 4. Log activity
    await db.activityLog.logLeadEvent(quote.lead_id, 'quote_viewed', {
      quote_id: quoteId,
      view_count: viewCount,
    });

    // 5. Send notifications (only on first view)
    if (viewCount === 1) {
      // Discord notification
      notifyQuoteViewed(quote.lead_id).catch((err: Error) => {
        console.error('Failed to send Discord notification:', err);
      });

      // Email notification to admin
      const lead = await db.leads.getById(quote.lead_id);
      if (lead) {
        const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quoteId}`;
        sendEmail({
          to: 'exilencegroup@gmail.com',
          subject: `👁️ Proposal Viewed - ${lead.name}`,
          body: `
            <h2>Lead Viewed Proposal</h2>
            <p><strong>${lead.name}</strong> (${lead.email}) has viewed their proposal for the first time.</p>
            
            <div style="background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px;">
              <p><strong>Quote:</strong> ${quote.title}</p>
              <p><strong>Total:</strong> $${quote.total.toLocaleString()}</p>
              <p><strong>Valid Until:</strong> ${new Date(quote.valid_until).toLocaleDateString()}</p>
            </div>
            
            <p>
              <a href="${quoteUrl}" style="background: #000; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                View Proposal
              </a>
            </p>
          `,
          html: true,
          fromName: 'Exilence System',
        }).catch((err: Error) => {
          console.error('Failed to send admin email notification:', err);
        });
      }
    }

    // 6. Return success
    return addSecurityHeaders(NextResponse.json({
      success: true,
      message: 'Quote view recorded',
    }));

  } catch (error) {
    console.error('Quote view error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to record view',
      500,
      error
    ));
  }
}
