/**
 * Brevo (Sendinblue) Email Service
 * Professional email delivery with 300 free emails per day
 * No domain verification required
 */

// Test mode configuration
const getTestRecipient = (email: string): string => {
  const testEmail = process.env.TEST_EMAIL_RECIPIENT || 'nishant.techdawn@gmail.com';
  const isTestMode = process.env.NODE_ENV === 'development' || process.env.TEST_MODE === 'true';
  
  if (isTestMode && email !== testEmail) {
    console.log(`🧪 TEST MODE: Redirecting email from ${email} to ${testEmail}`);
    return testEmail;
  }
  
  return email;
};

const isTestMode = (): boolean => {
  return process.env.NODE_ENV === 'development' || process.env.TEST_MODE === 'true';
};
import { getBrandedWelcomeEmailTemplate, getBrandedQualificationEmailTemplate, getBrandedProposalEmailTemplate } from './brandedEmailTemplates';
import { sendEmail as sendEmailViaResend } from './resendService';
import { sendEmailViaBrevoSmtp } from './brevoSmtpService';
import { sendEmailViaGmailSmtp } from './gmailSmtpService';
import { generateEmailTemplate } from './emailTemplate';

interface EmailMessage {
  to: string | string[];
  from: string;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: string;
    encoding?: string;
  }>;
}

interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  cost?: number;
  provider?: string;
}

/**
 * Send email using Brevo API
 */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.BREVO_API_KEY;
  
  if (!apiKey) {
    return sendEmailFallback(message, 'BREVO_API_KEY is not configured');
  }

  try {
    const brevoApiUrl = 'https://api.brevo.com/v3/smtp/email';
    
    // In test mode, redirect all emails to test address
    const testTo = Array.isArray(message.to) ? message.to[0] : message.to;
    const finalRecipient = getTestRecipient(testTo);
    
    // Log test mode redirection
    if (isTestMode() && testTo !== finalRecipient) {
      console.log(`🧪 TEST MODE: Email redirected from ${testTo} to ${finalRecipient}`);
    }
    
    const payload = {
      sender: {
        name: 'EXILENCE',
        email: 'exilencegroup@gmail.com'
      },
      to: Array.isArray(finalRecipient) ? finalRecipient : [{ email: finalRecipient }],
      subject: message.subject,
      htmlContent: message.html,
      textContent: message.text,
      replyTo: message.replyTo ? { email: message.replyTo } : { email: 'exilencegroup@gmail.com' },
      headers: {
        'X-Mailer': 'EXILENCE Email Service',
        'X-Priority': '3',
        'List-Unsubscribe': '<mailto:unsubscribe@exilence.tech>',
        'Reply-To': message.replyTo || 'exilencegroup@gmail.com',
        'X-Auto-Response-Suppress': 'OOF, DR, RN, NRN, AutoReply'
      }
    };

    console.log('📧 Sending email via Brevo:', {
      to: finalRecipient,
      subject: message.subject,
      from: message.from
    });

    const response = await fetch(brevoApiUrl, {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('❌ Brevo API error:', errorData);
      return sendEmailFallback(message, errorData.message || 'Failed to send email');
    }

    const responseData = await response.json();
    
    console.log('✅ Email sent successfully via Brevo:', {
      messageId: responseData.messageId,
      to: finalRecipient
    });

    return {
      success: true,
      messageId: responseData.messageId,
      cost: 0.0002,
      provider: 'Brevo'
    };

  } catch (error) {
    console.error('❌ Brevo service error:', error);
    return sendEmailFallback(message, error instanceof Error ? error.message : 'Unknown error');
  }
}

async function sendEmailFallback(message: EmailMessage, brevoError: string): Promise<EmailResult> {
  const fallbackErrors = [`Brevo API: ${brevoError}`];

  if (process.env.BREVO_SMTP_KEY && process.env.BREVO_SMTP_LOGIN) {
    const smtpResult = await sendEmailViaBrevoSmtp({
      to: message.to,
      from: message.from,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });

    if (smtpResult.success) {
      console.log('✅ Email sent via Brevo SMTP fallback:', {
        messageId: smtpResult.messageId,
        to: message.to,
      });

      return {
        success: true,
        messageId: smtpResult.messageId,
        provider: smtpResult.provider,
      };
    }

    fallbackErrors.push(`Brevo SMTP: ${smtpResult.error || 'unknown error'}`);
  }

  if (process.env.RESEND_API_KEY) {
    const resendFrom =
      process.env.RESEND_SENDER_EMAIL ||
      process.env.RESEND_FROM_EMAIL ||
      process.env.EMAIL_FROM ||
      process.env.BREVO_SENDER_EMAIL ||
      message.from;

    const resendResult = await sendEmailViaResend({
      to: message.to,
      from: resendFrom,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
      attachments: message.attachments?.map((attachment) => ({
        filename: attachment.filename,
        content: attachment.content,
        contentType: 'application/octet-stream',
      })),
    });

    if (resendResult.success) {
      console.log('✅ Email sent via Resend fallback:', {
        messageId: resendResult.messageId,
        to: message.to,
      });

      return {
        ...resendResult,
        provider: 'Resend',
      };
    }

    fallbackErrors.push(`Resend: ${resendResult.error || 'unknown error'}`);
  }

  if (process.env.GMAIL_SMTP_PASSWORD || process.env.GMAIL_IMAP_PASSWORD) {
    const gmailResult = await sendEmailViaGmailSmtp({
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text,
      replyTo: message.replyTo,
    });

    if (gmailResult.success) {
      console.log('✅ Email sent via Gmail SMTP fallback:', {
        messageId: gmailResult.messageId,
        to: message.to,
      });

      return {
        success: true,
        messageId: gmailResult.messageId,
        provider: gmailResult.provider,
      };
    }

    fallbackErrors.push(`Gmail SMTP: ${gmailResult.error || 'unknown error'}`);
  }

  if (!process.env.BREVO_SMTP_KEY && !process.env.RESEND_API_KEY && !process.env.GMAIL_SMTP_PASSWORD && !process.env.GMAIL_IMAP_PASSWORD) {
    console.log('🔧 Using mock email sending for testing');
    return mockSendEmail(message);
  }

  return {
    success: false,
    error: fallbackErrors.join(' | '),
    provider: 'Brevo',
  };
}

/**
 * Mock email sending for testing
 */
function mockSendEmail(message: EmailMessage): EmailResult {
  console.log('📧 Mock email sent:', {
    to: message.to,
    subject: message.subject,
    from: message.from
  });

  return {
    success: true,
    messageId: `mock-${Date.now()}`,
    cost: 0,
    provider: 'Mock'
  };
}

/**
 * Send email sequence using Brevo
 */
export async function sendEmailSequence(
  leadId: string,
  lead: any,
  sequenceType: 'welcome' | 'qualification' | 'proposal' | 'followup' | 'nurture'
): Promise<EmailResult> {
  try {
      // Get the appropriate template based on sequence type
    let template;
    switch (sequenceType) {
      case 'welcome':
        template = getBrandedWelcomeEmailTemplate(lead);
        break;
      case 'qualification':
        template = getBrandedQualificationEmailTemplate(lead);
        break;
      case 'proposal':
        template = getBrandedProposalEmailTemplate(lead);
        break;
      case 'followup':
        {
          const generated = generateEmailTemplate({
            recipientName: lead.name || 'there',
            recipientCompany: lead.company || 'your team',
            recipientEmail: lead.email,
            content: 'Just checking in on your AI automation priorities. If timing is still active, we can move this into a focused implementation plan.',
            type: 'followup',
          });
          template = {
            subject: generated.subject,
            html: generated.htmlContent,
            text: generated.textContent,
          };
        }
        break;
      case 'nurture':
        {
          const generated = generateEmailTemplate({
            recipientName: lead.name || 'there',
            recipientCompany: lead.company || 'your team',
            recipientEmail: lead.email,
            content: 'We are sharing a short note with practical automation opportunities based on your earlier conversation with Exilence.',
            type: 'followup',
          });
          template = {
            subject: generated.subject,
            html: generated.htmlContent,
            text: generated.textContent,
          };
        }
        break;
      default:
        throw new Error(`Unknown sequence type: ${sequenceType}`);
    }

    const result = await sendEmail({
      to: lead.email,
      from: 'exilencegroup@gmail.com',
      subject: template.subject,
      html: template.html,
      text: template.text,
      replyTo: 'exilencegroup@gmail.com'
    });

    if (result.success) {
      console.log('🤖 Email automation completed:', {
        leadId,
        leadEmail: lead.email,
        sequenceType,
        sequenceName: template.subject,
        messageId: result.messageId,
        cost: result.cost
      });
    }

    return result;

  } catch (error) {
    console.error('❌ Email automation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}
