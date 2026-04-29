import { NextRequest, NextResponse } from 'next/server';
import { ImapFlow } from 'imapflow';
import { db } from '../../../lib/database';
import { sendEmail } from '../../../lib/emailService';

export async function POST(request: NextRequest) {
  try {
    // This endpoint would be called by a cron job to check for new replies
    // For now, we'll create the structure but need IMAP credentials

    const gmailUser = process.env.GMAIL_IMAP_USER;
    const gmailPass = process.env.GMAIL_IMAP_PASSWORD;

    if (!gmailUser || !gmailPass) {
      return NextResponse.json(
        { error: 'Gmail IMAP credentials not configured' },
        { status: 500 }
      );
    }

    const client = new ImapFlow({
      host: 'imap.gmail.com',
      port: 993,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    await client.connect();

    // Select inbox
    const mailbox = await client.mailboxOpen('INBOX');

    // Search for unread emails
    const searchResult = await client.search({
      seen: false,
    });

    const results = [];

    if (Array.isArray(searchResult)) {
      for (const uid of searchResult) {
        // Fetch email
        const message = await client.fetchOne(uid, { envelope: true, source: true });

        if (!message || !message.source || !message.envelope || !message.envelope.from) continue;

        const emailContent = message.source.toString();
        const sender = message.envelope.from[0];
        const senderName = sender.name || 'there';
        const senderEmail = sender.address || '';

        // Skip if no valid email
        if (!senderEmail) continue;

        // Classify the email
        const classifyResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/email/classify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            emailContent,
            senderInfo: {
              name: sender.name,
              email: sender.address,
            },
          }),
        });

        if (!classifyResponse.ok) {
          console.error('Failed to classify email');
          continue;
        }

        const classifyData = await classifyResponse.json();

        // Take action based on classification
        let action = '';
        let autoResponse = '';
        
        if (classifyData.classification === 'interested') {
          action = 'Send meeting link';
          autoResponse = `Hi ${senderName},\n\nGreat to hear from you! I'd love to discuss this further.\n\nYou can book a time that works for you here: https://calendly.com/exilence\n\nLooking forward to speaking with you!\n\nBest,\nExile\nExilence`;
          
          // Send auto-response
          await sendEmail({
            to: senderEmail,
            subject: 'Re: Let\'s connect - Exilence',
            body: autoResponse,
          });
          
        } else if (classifyData.classification === 'not_now') {
          action = 'Schedule follow-up';
          autoResponse = `Hi ${senderName},\n\nThanks for getting back to us. I understand now might not be the right time.\n\nI'll follow up with you in a week to see if things have changed. Feel free to reach out anytime if you'd like to discuss sooner.\n\nBest,\nExile\nExilence`;
          
          // Send auto-response
          await sendEmail({
            to: senderEmail,
            subject: 'Re: Following up - Exilence',
            body: autoResponse,
          });
          
          // Update lead status to schedule follow-up
          const lead = await db.leads.getByEmail(senderEmail);
          if (lead) {
            await db.leads.update(lead.id, { status: 'nurturing' });
            await db.activityLog.logLeadEvent(lead.id, 'email_reply_not_now', {
              classification: 'not_now',
            });
          }
          
        } else if (classifyData.classification === 'not_interested') {
          action = 'Stop sequence';
          autoResponse = `Hi ${senderName},\n\nThanks for letting me know. I've noted your preference and won't send further emails.\n\nIf you change your mind in the future, feel free to reach out anytime.\n\nBest regards,\nExile\nExilence`;
          
          // Send auto-response
          await sendEmail({
            to: senderEmail,
            subject: 'Re: Thanks for your response - Exilence',
            body: autoResponse,
          });
          
          // Update lead status
          const lead = await db.leads.getByEmail(senderEmail);
          if (lead) {
            await db.leads.update(lead.id, { status: 'lost' as any });
            await db.activityLog.logLeadEvent(lead.id, 'email_reply_not_interested', {
              classification: 'not_interested',
            });
          }
          
        } else if (classifyData.classification === 'question') {
          action = 'Generate and send answer';
          
          // Generate AI response to the question
          const answerResponse = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/consultant`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: emailContent,
              history: [],
              memory: {},
            }),
          });
          
          if (answerResponse.ok) {
            const answerData = await answerResponse.text();
            autoResponse = `Hi ${senderName},\n\n${answerData}\n\nBest,\nExile\nExilence`;
            
            // Send auto-response
            await sendEmail({
              to: senderEmail,
              subject: 'Re: Your question - Exilence',
              body: autoResponse,
            });
          } else {
            autoResponse = `Hi ${senderName},\n\nThanks for your question. I'll review it and get back to you with a detailed response shortly.\n\nBest,\nExile\nExilence`;
            
            await sendEmail({
              to: senderEmail,
              subject: 'Re: Your question - Exilence',
              body: autoResponse,
            });
          }
          
          // Log the question
          const lead = await db.leads.getByEmail(senderEmail);
          if (lead) {
            await db.activityLog.logLeadEvent(lead.id, 'email_question_received', {
              question: emailContent.substring(0, 500),
            });
          }
        }

        // Mark as read
        await client.messageFlagsSet(uid, ['\\Seen']);

        results.push({
          uid,
          sender: sender.address,
          classification: classifyData.classification,
          action,
        });
      }
    }

    await client.logout();

    return NextResponse.json({ success: true, processed: results.length, results });
  } catch (error) {
    console.error('Reply handler error:', error);
    return NextResponse.json(
      { error: 'Failed to process replies' },
      { status: 500 }
    );
  }
}
