import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { notifyQuoteViewed } from '../../../lib/discordBotService';
import { sendEmail } from '../../../lib/emailService';
import { appBaseUrl } from '../../../lib/brandSystem';

export async function POST(request: NextRequest) {
  try {
    const { quoteId, leadId } = await request.json();

    if (!quoteId || !leadId) {
      return NextResponse.json({ error: 'Quote ID and Lead ID required' }, { status: 400 });
    }

    // Verify quote exists and belongs to lead
    const quote = await db.quotes.getById?.(quoteId);
    if (!quote) {
      return NextResponse.json({ error: 'Quote not found' }, { status: 404 });
    }

    if (quote.lead_id !== leadId) {
      return NextResponse.json({ error: 'Quote does not belong to this lead' }, { status: 403 });
    }

    // Update quote status to viewed
    const currentViewCount = (quote as any).view_count || 0;
    const now = new Date().toISOString();

    await db.quotes.update(quoteId, {
      status: 'viewed',
      viewed_at: now,
      view_count: currentViewCount + 1,
      last_viewed_ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
    });

    // Log activity
    await db.activityLog.logLeadEvent(leadId, 'quote_viewed', {
      quote_id: quoteId,
      view_count: currentViewCount + 1,
    });

    // Send Discord notification
    notifyQuoteViewed(leadId).catch(err => {
      console.error('Failed to send Discord notification:', err);
    });

    // Check if quote hasn't been viewed in 7 days, trigger follow-up
    const lastViewed = quote.viewed_at ? new Date(quote.viewed_at) : null;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    if (!lastViewed || lastViewed < sevenDaysAgo) {
      // Trigger follow-up email
      try {
        const lead = await db.leads.getById(leadId);
        if (lead) {
          const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quoteId}`;
          
          await sendEmail({
            to: lead.email,
            subject: `Following up on your AI Implementation Quote - ${lead.company || lead.name}`,
            body: `
Hi ${lead.name},

I wanted to follow up on the quote I sent you for your AI implementation project.

It's been a while since you viewed the quote, and I wanted to make sure you had a chance to review it. If you have any questions or would like to discuss the proposal further, I'm happy to schedule a call.

**Quote Details:**
- Total: $${(quote as any).total?.toLocaleString() || 'Contact for details'}
- Valid Until: ${(quote as any).valid_until ? new Date((quote as any).valid_until).toLocaleDateString() : 'Contact for details'}

You can view your quote here: ${quoteUrl}

Looking forward to hearing from you.

Best regards,
Exile
Exilence Group
exilencegroup@gmail.com
          `,
          });
          
          // Log follow-up email sent
          await db.activityLog.logLeadEvent(leadId, 'quote_followup_email_sent', {
            quote_id: quoteId,
          });
          
          console.log('Quote follow-up email sent successfully');
        }
      } catch (emailError) {
        console.error('Failed to send quote follow-up email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({ 
      success: true, 
      quote: await db.quotes.getById?.(quoteId),
    });
  } catch (error) {
    console.error('Track quote view error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
