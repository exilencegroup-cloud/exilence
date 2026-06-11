import { buildBrandedEmail, escapeHtml, formatCurrencyUsd } from './brandSystem';

type EmailTemplateResult = { subject: string; html: string; text: string };

export function getBrandedWelcomeEmailTemplate(lead: any): EmailTemplateResult {
  const email = buildBrandedEmail({
    subject: "Welcome to EXILENCE - let's build your AI solution",
    title: 'Welcome to Exilence',
    eyebrow: 'Inbound inquiry',
    recipientName: lead.name || 'there',
    preheader: 'We received your inquiry and are ready to shape the next step.',
    bodyHtml: `
      <p>Thanks for reaching out. We reviewed your initial inquiry and are ready to help shape the right AI-powered solution.</p>
      <div class="panel">
        <p><strong>What we build:</strong></p>
        <ul>
          <li>AI systems and autonomous agents</li>
          <li>Workflow automation and decision intelligence</li>
          <li>Premium digital products and customer experiences</li>
          <li>Revenue-focused implementation systems</li>
        </ul>
      </div>
      <p>The next step is a strategy call where we clarify goals, constraints, and the highest-leverage implementation path.</p>
    `,
    cta: {
      label: 'Schedule strategy call',
      url: 'https://calendly.com/exilence/30min',
    },
  });

  return { subject: email.subject, html: email.html, text: email.text };
}

export function getBrandedQualificationEmailTemplate(lead: any): EmailTemplateResult {
  const score = Number(lead.score || 7);
  const email = buildBrandedEmail({
    subject: 'Project qualification - next steps for your AI solution',
    title: 'Project qualification complete',
    eyebrow: score >= 8 ? 'High-priority lead' : 'Qualified inbound lead',
    recipientName: lead.name || 'there',
    preheader: 'Your project has been qualified for the Exilence sales pipeline.',
    bodyHtml: `
      <p>Based on the conversation so far, your project is ready for the next step in our AI solutions pipeline.</p>
      <div class="panel">
        <p><strong>Lead score:</strong> ${escapeHtml(`${score}/10`)}</p>
        <p><strong>Project type:</strong> ${escapeHtml(lead.projectType || 'AI solution')}</p>
        <p><strong>Timeline:</strong> ${escapeHtml(lead.timeline || 'To be confirmed')}</p>
        <p><strong>Budget:</strong> ${escapeHtml(lead.budget || 'To be discussed')}</p>
      </div>
      <p>On the strategy call, we will cover technical requirements, solution architecture, success metrics, timeline, and commercial structure.</p>
    `,
    cta: {
      label: 'Schedule strategy call',
      url: 'https://calendly.com/exilence/30min',
    },
  });

  return { subject: email.subject, html: email.html, text: email.text };
}

export function getBrandedProposalEmailTemplate(lead: any): EmailTemplateResult {
  const investment =
    lead.budget === 'high'
      ? formatCurrencyUsd(25000)
      : lead.budget === 'medium'
        ? formatCurrencyUsd(15000)
        : formatCurrencyUsd(10000);
  const timeline = lead.timeline === 'immediately' ? '4-6 weeks' : lead.timeline === 'month' ? '6-8 weeks' : '8-12 weeks';

  const email = buildBrandedEmail({
    subject: 'Your custom AI solution - proposal and pricing',
    title: `Your custom ${lead.projectType || 'AI solution'} proposal`,
    eyebrow: 'Proposal delivery',
    recipientName: lead.name || 'there',
    preheader: 'Review the proposed scope, investment, timeline, and expected outcomes.',
    bodyHtml: `
      <p>Following our analysis, we prepared a tailored proposal for an AI-powered solution designed around your business goals.</p>
      <div class="panel">
        <p><strong>Starting investment:</strong> ${escapeHtml(investment)}</p>
        <p><strong>Estimated delivery:</strong> ${escapeHtml(timeline)}</p>
      </div>
      <p>The proposal focuses on automation, decision intelligence, integration with existing systems, and measurable operational or revenue outcomes.</p>
      <ul>
        <li>Defined implementation scope and milestones</li>
        <li>Scalable architecture and integration plan</li>
        <li>Commercial structure and delivery timeline</li>
        <li>Success metrics for the first implementation cycle</li>
      </ul>
    `,
    cta: {
      label: 'Review proposal',
      url: 'https://calendly.com/exilence/30min',
    },
  });

  return { subject: email.subject, html: email.html, text: email.text };
}

export default {
  getBrandedWelcomeEmailTemplate,
  getBrandedQualificationEmailTemplate,
  getBrandedProposalEmailTemplate,
};
