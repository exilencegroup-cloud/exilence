import { db, type EmailLog, type Lead } from './database';
import { buildBrandedEmail, escapeHtml } from './brandSystem';

const EMAIL_FROM = process.env.EMAIL_FROM || 'exile@exilence.app';
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || 'Exile - AI Expert Agent';
const EMAIL_API_KEY = process.env.EMAIL_API_KEY || '';
const EMAIL_PROVIDER = process.env.EMAIL_PROVIDER || 'resend';

export interface EmailTemplate {
  delay: number; // hours after previous email
  subject: string;
  template: string; // email body template
  body?: string; // fallback for backwards compatibility
  personalization: {
    useStrategy: boolean;
    includeROI: boolean;
    includeCaseStudies: boolean;
  };
  cta: {
    text: string;
    link: string;
    type: 'book_call' | 'view_demo' | 'request_quote' | 'none';
  };
}

export interface SendEmailParams {
  to: string | string[];
  subject: string;
  body: string;
  from?: string;
  fromName?: string;
  html?: boolean;
  cc?: string[];
  metadata?: Record<string, any>;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// Send email via API
export async function sendEmail(params: SendEmailParams): Promise<EmailSendResult> {
  try {
    const recipients = Array.isArray(params.to) ? params.to : [params.to];

    if (!EMAIL_API_KEY) {
      console.log('EMAIL FALLBACK:', recipients.join(', '), params.subject);
      return { success: true, messageId: `fallback-${Date.now()}` };
    }

    if (EMAIL_PROVIDER === 'resend') {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${EMAIL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: `${params.fromName || EMAIL_FROM_NAME} <${params.from || EMAIL_FROM}>`,
          to: recipients,
          cc: params.cc,
          subject: params.subject,
          html: params.html ? params.body : undefined,
          text: !params.html ? params.body : undefined,
        }),
      });

      if (!response.ok) throw new Error(`Resend error: ${await response.text()}`);
      const data = await response.json();
      return { success: true, messageId: data.id };
    }

    throw new Error(`Unsupported provider: ${EMAIL_PROVIDER}`);
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Generate personalized email using AI or templates
export async function generateEmailContent(
  lead: Lead,
  template: EmailTemplate,
  stepNumber: number
): Promise<{ subject: string; body: string }> {
  // For now, use simple template substitution
  const result = substituteTemplateVariables(template, lead);
  return { subject: result.subject, body: result.body || '' };
}

function substituteTemplateVariables(template: EmailTemplate, lead: Lead) {
  const vars: Record<string, string> = {
    '{{name}}': lead.name,
    '{{email}}': lead.email,
    '{{company}}': lead.company || 'your company',
    '{{industry}}': lead.industry || 'your industry',
    '{{score}}': String(lead.score),
    '{{main_problem}}': lead.main_problem || 'your challenges',
    '{{lead_id}}': lead.id,
  };

  if (lead.strategy) {
    vars['{{recommended_systems}}'] = lead.strategy.recommended_systems.join(', ');
  }

  let subject = template.subject;
  let body = template.template || template.body || '';

  Object.entries(vars).forEach(([key, value]) => {
    subject = subject.replaceAll(key, value);
    body = body.replaceAll(key, value);
  });

  return { subject, body };
}

// Send nurture email and log it
export async function sendNurtureEmail(
  lead: Lead,
  sequenceId: string,
  stepNumber: number,
  template: EmailTemplate
): Promise<EmailLog | null> {
  try {
    const { subject, body } = await generateEmailContent(lead, template, stepNumber);
    const ctaUrl = template.cta.type !== 'none'
      ? template.cta.link.replace('{{lead_id}}', lead.id)
      : undefined;
    const brandedEmail = buildBrandedEmail({
      subject,
      title: subject,
      eyebrow: 'Inbound nurture',
      recipientName: lead.name,
      bodyHtml: renderEmailBody(body),
      cta: ctaUrl ? { label: template.cta.text, url: ctaUrl } : undefined,
      footerNote: 'Sent by the Exilence inbound nurture workflow.',
    });

    const result = await sendEmail({
      to: lead.email,
      subject: brandedEmail.subject,
      body: brandedEmail.html,
      html: true,
      metadata: { lead_id: lead.id, sequence_id: sequenceId, step_number: String(stepNumber) },
    });

    const emailLog = await db.emailLogs.create({
      lead_id: lead.id,
      sequence_id: sequenceId,
      step_number: stepNumber,
      subject: brandedEmail.subject,
      body: brandedEmail.html,
      status: result.success ? 'sent' : 'failed',
      sent_at: new Date().toISOString(),
    });

    await db.leads.update(lead.id, {
      last_email_sent_at: new Date().toISOString(),
      current_email_step: stepNumber + 1,
    });

    await db.activityLog.logLeadEvent(lead.id, 'email_sent', {
      sequence_id: sequenceId,
      step_number: stepNumber,
      subject: brandedEmail.subject,
    });

    return emailLog;
  } catch (error) {
    console.error('Send nurture email error:', error);
    return null;
  }
}

function renderEmailBody(body: string) {
  return escapeHtml(body)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

// Check if should send next email
export function shouldSendNextEmail(lead: Lead, emailDelay: number): boolean {
  if (!lead.last_email_sent_at) return true;
  const hoursSince = (Date.now() - new Date(lead.last_email_sent_at).getTime()) / (1000 * 60 * 60);
  return hoursSince >= emailDelay;
}

export async function processLeadEmailSequence(leadId: string): Promise<boolean> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return false;

    // Find sequence
    if (!lead.email_sequence_id) {
      const sequences = await db.emailSequences.getByScoreAndIndustry(lead.score, lead.industry);
      if (sequences.length === 0) return false;
      
      await db.leads.update(lead.id, {
        email_sequence_id: sequences[0].id,
        current_email_step: 0,
      });
      lead.email_sequence_id = sequences[0].id;
      lead.current_email_step = 0;
    }

    const sequence = await db.emailSequences.getById(lead.email_sequence_id);
    if (!sequence?.emails?.length) return false;
    if (lead.current_email_step >= sequence.emails.length) return false;

    const template = sequence.emails[lead.current_email_step] as unknown as EmailTemplate;
    if (!shouldSendNextEmail(lead, template.delay)) return false;

    // Send the email
    const emailLog = await sendNurtureEmail(lead, sequence.id, lead.current_email_step, template);
    
    if (emailLog) {
      // Update lead status if first email
      if (lead.current_email_step === 0 && lead.status === 'new') {
        await db.leads.updateStatus(lead.id, 'nurturing');
      }
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Process lead email sequence error:', error);
    return false;
  }
}
