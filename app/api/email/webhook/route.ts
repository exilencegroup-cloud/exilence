import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { notifyEmailOpened, notifyEmailClicked } from '../../../lib/discordBotService';

// Handle email webhook events (opens, clicks, bounces, etc.)
export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    // Handle different webhook formats (Resend, SendGrid, etc.)
    // Resend format
    if (payload.type && payload.data) {
      const { type, data } = payload;
      
      // Extract lead_id from tags or metadata
      const leadId = data.tags?.find((t: { name: string }) => t.name === 'lead_id')?.value ||
                     data.metadata?.lead_id;
      
      if (!leadId) {
        console.log('Webhook: No lead_id found in payload');
        return NextResponse.json({ received: true });
      }

      const emailId = data.id;

      switch (type) {
        case 'email.opened':
          await handleEmailOpened(emailId, leadId);
          break;
        case 'email.clicked':
          await handleEmailClicked(emailId, leadId, data.click?.link);
          break;
        case 'email.bounced':
          await handleEmailBounced(emailId, leadId, data.bounce?.message);
          break;
        case 'email.delivered':
          await handleEmailDelivered(emailId, leadId);
          break;
      }
    }

    // SendGrid format
    else if (Array.isArray(payload)) {
      for (const event of payload) {
        const leadId = event.lead_id;
        if (!leadId) continue;

        switch (event.event) {
          case 'open':
            await handleEmailOpened(event.sg_message_id, leadId);
            break;
          case 'click':
            await handleEmailClicked(event.sg_message_id, leadId, event.url);
            break;
          case 'bounce':
          case 'dropped':
            await handleEmailBounced(event.sg_message_id, leadId, event.reason);
            break;
          case 'delivered':
            await handleEmailDelivered(event.sg_message_id, leadId);
            break;
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ received: true }); // Always return 200 to prevent retries
  }
}

async function handleEmailOpened(emailId: string, leadId: string) {
  try {
    // Find the email log by message ID or lead
    const logs = await db.emailLogs.getByLead(leadId);
    const emailLog = logs.find(l => l.status === 'sent' && !l.opened_at);
    
    if (emailLog) {
      await db.emailLogs.markOpened(emailLog.id);
      
      // Log activity
      await db.activityLog.logLeadEvent(leadId, 'email_opened', {
        email_id: emailLog.id,
        subject: emailLog.subject,
      });

      // Trigger status transition from nurturing to engaged
      const { transitionLeadStatus } = await import('../../../lib/leadStatusAutomation');
      await transitionLeadStatus(leadId, 'email_opened');

      // Send Discord notification
      notifyEmailOpened(leadId, emailLog.subject, emailLog.step_number).catch(err => {
        console.error('Failed to send Discord notification:', err);
      });
    }
  } catch (error) {
    console.error('Handle email opened error:', error);
  }
}

async function handleEmailClicked(emailId: string, leadId: string, url?: string) {
  try {
    const logs = await db.emailLogs.getByLead(leadId);
    const emailLog = logs.find(l => l.status === 'opened' && !l.clicked_at);
    
    if (emailLog) {
      await db.emailLogs.markClicked(emailLog.id);
      
      await db.activityLog.logLeadEvent(leadId, 'email_clicked', {
        email_id: emailLog.id,
        subject: emailLog.subject,
        url,
      });

      // Trigger status transition
      const { transitionLeadStatus } = await import('../../../lib/leadStatusAutomation');
      await transitionLeadStatus(leadId, 'email_clicked');

      // Send Discord notification
      notifyEmailClicked(leadId, emailLog.subject).catch(err => {
        console.error('Failed to send Discord notification:', err);
      });
    }
  } catch (error) {
    console.error('Handle email clicked error:', error);
  }
}

async function handleEmailBounced(emailId: string, leadId: string, reason?: string) {
  try {
    const logs = await db.emailLogs.getByLead(leadId);
    const emailLog = logs[0]; // Most recent
    
    if (emailLog) {
      await db.emailLogs.updateStatus(emailLog.id, 'bounced', {
        bounce_reason: reason,
      });
      
      await db.activityLog.logLeadEvent(leadId, 'email_bounced', {
        email_id: emailLog.id,
        reason,
      });

      // Consider marking lead as invalid
      if (reason?.includes('invalid') || reason?.includes('does not exist')) {
        await db.leads.updateStatus(leadId, 'lost');
      }
    }
  } catch (error) {
    console.error('Handle email bounced error:', error);
  }
}

async function handleEmailDelivered(emailId: string, leadId: string) {
  try {
    const logs = await db.emailLogs.getByLead(leadId);
    const emailLog = logs.find(l => l.status === 'sent');
    
    if (emailLog) {
      await db.emailLogs.updateStatus(emailLog.id, 'delivered');
    }
  } catch (error) {
    console.error('Handle email delivered error:', error);
  }
}
