import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { calculateLeadScore } from '../../../lib/leadScoring';
import { notifyLeadCreated, sendHighValueLeadAlert } from '../../../lib/discordBotService';
import { sendEmail } from '../../../lib/emailService';

export async function POST(request: NextRequest) {
  try {
    const {
      name,
      email,
      phone_number,
      company,
      industry,
      country,
      revenue,
      intentScore,
      messages,
      strategy,
      mainProblem,
      product_name,
      product_type,
      source = 'chatbot'
    } = await request.json();

    // Calculate lead score using backend logic
    const calculatedScore = calculateLeadScore({
      revenue,
      industry,
      company,
      conversation: messages,
    });

    // Check if lead already exists
    const existingLead = await db.leads.getByEmail(email);

    let lead;
    if (existingLead) {
      // Update existing lead
      lead = await db.leads.update(existingLead.id, {
        name,
        phone_number,
        company,
        industry,
        country,
        revenue,
        score: calculatedScore,
        conversation: messages || existingLead.conversation,
        strategy: strategy || existingLead.strategy,
        main_problem: mainProblem || existingLead.main_problem,
        product_name: product_name || existingLead.product_name,
        product_type: product_type || existingLead.product_type,
        status: existingLead.status === 'new' ? 'nurturing' : existingLead.status,
      });
    } else {
      // Save new lead
      lead = await db.leads.create({
        name,
        email,
        phone_number,
        company,
        industry,
        country,
        revenue,
        score: calculatedScore,
        status: 'new',
        source,
        conversation: messages || [],
        strategy: strategy || undefined,
        main_problem: mainProblem || undefined,
        product_name: product_name || undefined,
        product_type: product_type || undefined,
        current_email_step: 0,
      });

      // Log lead created activity
      await db.activityLog.logLeadEvent(lead.id, 'lead_created', {
        name,
        email,
        company,
        industry,
        score: calculatedScore,
      });

      // Send Discord notification
      notifyLeadCreated(lead.id).catch(err => {
        console.error('Failed to send Discord notification:', err);
      });

      // Send email notification to exilencegroup@gmail.com
      await sendLeadNotificationEmail(lead, source).catch(err => {
        console.error('Failed to send email notification:', err);
      });

      // Send high-value lead alert if score is 8+
      if (lead.score >= 8) {
        await sendHighValueLeadAlert(lead.id);
        await sendHighValueLeadEmailNotification(lead).catch(err => {
          console.error('Failed to send high-value lead email:', err);
        });
      }
    }

    // Log conversation messages if provided
    if (messages && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'user') {
        await db.activityLog.logLeadEvent(lead.id, 'conversation_updated', {
          message_count: messages.length,
          last_message: lastMessage.content.substring(0, 200),
        });
      }
    }

    // Trigger email sequence for new leads
    if (!existingLead && lead.score >= 1) {
      // Import and trigger email processing
      const { processLeadEmailSequence } = await import('../../../lib/emailService');
      processLeadEmailSequence(lead.id).catch(err => {
        console.error('Failed to trigger email sequence:', err);
      });
    }

    return NextResponse.json({ 
      success: true, 
      leadId: lead.id,
      status: lead.status,
      score: lead.score,
    });
  } catch (error) {
    console.error('Save lead error:', error);
    return NextResponse.json(
      { error: 'Failed to save lead', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Helper function to send lead notification email
async function sendLeadNotificationEmail(lead: any, source: string) {
  const lastMessage = lead.conversation?.[lead.conversation.length - 1]?.content || 'No message';

  const subject = `🎯 New Lead: ${lead.name} from ${lead.company || 'Unknown Company'}`;
  const body = `
New Lead Inquiry

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Lead Details:
• Name: ${lead.name}
• Email: ${lead.email}
• Phone: ${lead.phone_number || 'Not provided'}
• Company: ${lead.company || 'Not provided'}
• Industry: ${lead.industry || 'Not provided'}
• Website: ${lead.website || 'Not provided'}

Project Details:
• Project Type: ${lead.product_type || 'Not specified'}
• Budget: ${lead.revenue || 'Not specified'}
• Timeline: ${lead.timeline || 'Not specified'}
• Source: ${source}

Lead Score: ${lead.score}/10

Message:
${lastMessage}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

View in Admin: https://exilence.com/admin/leads/${lead.id}
  `.trim();

  await sendEmail({
    to: 'exilencegroup@gmail.com',
    subject,
    body,
    fromName: 'Exilence Lead System',
  });
}

// Helper function to send high-value lead email alert
async function sendHighValueLeadEmailNotification(lead: any) {
  const subject = `🔥 HIGH VALUE LEAD: ${lead.name} (${lead.score}/10)`;
  const body = `
⚠️ HIGH VALUE LEAD ALERT ⚠️

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Lead Score: ${lead.score}/10
Name: ${lead.name}
Company: ${lead.company || 'Unknown'}
Email: ${lead.email}
Phone: ${lead.phone_number || 'Not provided'}
Budget: ${lead.revenue || 'Not specified'}
Project Type: ${lead.product_type || 'Not specified'}

This lead has a high intent score and should be prioritized.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

View in Admin: https://exilence.com/admin/leads/${lead.id}
  `.trim();

  await sendEmail({
    to: 'exilencegroup@gmail.com',
    subject,
    body,
    fromName: 'Exilence Lead System',
  });
}
