import { NextRequest, NextResponse } from 'next/server';
import { sendEmail } from '../../../lib/emailService';
import { db } from '../../../lib/database';

export async function POST(request: NextRequest) {
  try {
    const { to, subject, htmlContent, textContent, leadId, type } = await request.json();

    // Send via new email service
    const result = await sendEmail({
      to,
      subject,
      body: textContent || htmlContent,
      html: !!htmlContent,
    });

    if (!result.success) {
      throw new Error(result.error || 'Failed to send email');
    }

    // Log email to database
    if (leadId) {
      await db.emailLogs.create({
        lead_id: leadId,
        sequence_id: type === 'nurture' ? 'manual' : undefined,
        step_number: 0,
        subject,
        body: textContent || htmlContent,
        status: 'sent',
        sent_at: new Date().toISOString(),
      });

      await db.activityLog.logLeadEvent(leadId, 'email_sent', {
        subject,
        type: type || 'manual',
      });
    }

    return NextResponse.json({ success: true, messageId: result.messageId });
  } catch (error) {
    console.error('Send email error:', error);
    return NextResponse.json(
      { error: 'Failed to send email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
