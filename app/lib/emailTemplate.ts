import { buildBrandedEmail, escapeHtml } from './brandSystem';

export interface EmailData {
  recipientName: string;
  recipientCompany: string;
  recipientIndustry?: string;
  recipientEmail: string;
  content: string;
  type: 'cold' | 'followup' | 'reply';
  customContext?: string;
}

export interface GeneratedEmail {
  subject: string;
  htmlContent: string;
  textContent: string;
}

/**
 * Generate a professional HTML email template with Exilence branding.
 */
export function generateEmailTemplate(data: EmailData): GeneratedEmail {
  const subject = generateSubject(data);
  const email = buildBrandedEmail({
    subject,
    title: data.type === 'cold' ? 'AI systems for your next growth stage' : 'Next step from Exilence',
    eyebrow: 'Sales conversation',
    recipientName: data.recipientName,
    preheader: `A note for ${data.recipientCompany || 'your team'} from Exilence.`,
    bodyHtml: renderTextContent(data.content),
    cta: {
      label: data.type === 'cold' ? 'Start a project' : 'Schedule follow-up',
      url: 'https://exilence.tech/contact',
    },
    footerNote: 'Sent by Exilence sales automation with human-approved brand standards.',
  });

  return {
    subject,
    htmlContent: email.html,
    textContent: email.text,
  };
}

function generateSubject(data: EmailData): string {
  const { recipientCompany, type } = data;

  const subjects = {
    cold: [
      `AI growth opportunities for ${recipientCompany}`,
      `Scaling ${recipientCompany} with AI systems`,
      `Quick question about ${recipientCompany}'s growth`,
      `AI automation for ${recipientCompany}`,
    ],
    followup: [
      `Following up: AI systems for ${recipientCompany}`,
      `Next steps for ${recipientCompany}`,
      `Re: Our conversation about AI solutions`,
      `Quick follow-up for ${recipientCompany}`,
    ],
    reply: [
      `Re: Your inquiry about AI solutions`,
      `Response to your question`,
      `Next steps for ${recipientCompany}`,
    ],
  };

  const options = subjects[type];
  return options[Math.floor(Math.random() * options.length)];
}

function renderTextContent(content: string) {
  return escapeHtml(content)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}
