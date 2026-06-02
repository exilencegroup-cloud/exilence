import { appBaseUrl, buildBrandedEmail, escapeHtml } from './brandSystem';
import type { BrandedEmailCta } from './brandSystem';
import type { EmailReplyAnalysis, EmailReplyClassification } from './emailReplyClassification';

export type ReplyResponseAction = 'auto_send' | 'human_review' | 'suppress';
export type ReplyResponseRiskLevel = 'low' | 'medium' | 'high';

export interface ComposeReplyResponseInput {
  lead: any;
  analysis: EmailReplyAnalysis;
  replyText: string;
  senderName?: string;
}

export interface ReplyResponseAudit {
  reason: string;
  classification: EmailReplyClassification;
  recommendedServices: string[];
  detectedRiskTerms: string[];
}

export interface ReplyResponse {
  action: ReplyResponseAction;
  riskLevel: ReplyResponseRiskLevel;
  subject: string;
  html: string;
  text: string;
  audit: ReplyResponseAudit;
}

const HIGH_RISK_TERMS = [
  'price',
  'pricing',
  'cost',
  'discount',
  'proposal',
  'quote',
  'contract',
  'terms',
  'guarantee',
  'refund',
  'legal',
  'invoice',
  'payment',
];

function contextFromLead(lead: any) {
  const journeyContext = lead?.journey_context || {};
  const strategy = lead?.strategy || {};
  const recommendedServices = Array.isArray(journeyContext.recommended_services)
    ? journeyContext.recommended_services.filter((service: unknown) => typeof service === 'string' && service.trim())
    : [];

  if (recommendedServices.length === 0 && typeof journeyContext.recommended_service === 'string') {
    recommendedServices.push(journeyContext.recommended_service);
  }

  return {
    recommendedServices,
    recommendedSolution:
      typeof journeyContext.recommended_solution === 'string' ? journeyContext.recommended_solution : '',
    detectedGaps: Array.isArray(journeyContext.detected_gaps)
      ? journeyContext.detected_gaps.filter((gap: unknown) => typeof gap === 'string' && gap.trim())
      : [],
    expectedOutcomes: Array.isArray(strategy.expected_outcomes)
      ? strategy.expected_outcomes.filter((outcome: unknown) => typeof outcome === 'string' && outcome.trim())
      : [],
    outreachSubject:
      typeof journeyContext.outreach_subject === 'string' && journeyContext.outreach_subject.trim()
        ? journeyContext.outreach_subject
        : `AI growth opportunities for ${lead?.company || lead?.name || 'your team'}`,
  };
}

export function detectRiskTerms(replyText: string) {
  const normalized = replyText.toLowerCase();
  return HIGH_RISK_TERMS.filter((term) => new RegExp(`\\b${term}\\b`, 'i').test(normalized));
}

function buildSubject(outreachSubject: string) {
  return /^re:/i.test(outreachSubject) ? outreachSubject : `Re: ${outreachSubject}`;
}

function bookingCta(): BrandedEmailCta {
  return {
    label: 'Book a strategy call',
    url: process.env.NEXT_PUBLIC_CALENDLY_URL || `${appBaseUrl().replace(/\/$/, '')}/contact`,
  };
}

function listHtml(items: string[]) {
  if (items.length === 0) return '';
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function followUpPhrase(days?: number) {
  if (!days) return 'later';
  if (days >= 28 && days <= 35) return 'next month';
  return `in ${days} days`;
}

function buildContextPanel(context: ReturnType<typeof contextFromLead>) {
  return `<div class="panel">
    <div class="section-label">Relevant context</div>
    ${
      context.recommendedServices.length > 0
        ? `<p><strong>Recommended service:</strong> ${escapeHtml(context.recommendedServices.join(', '))}</p>`
        : ''
    }
    ${context.recommendedSolution ? `<p><strong>Recommended solution:</strong> ${escapeHtml(context.recommendedSolution)}</p>` : ''}
    ${
      context.detectedGaps.length > 0
        ? `<p><strong>Detected gaps:</strong> ${escapeHtml(context.detectedGaps.join(', '))}</p>`
        : ''
    }
    ${context.expectedOutcomes.length > 0 ? `<p><strong>Expected outcomes:</strong></p>${listHtml(context.expectedOutcomes)}` : ''}
  </div>`;
}

function decideAction(input: ComposeReplyResponseInput, detectedRiskTerms: string[]) {
  const { analysis } = input;

  if (analysis.classification === 'wrong_person') {
    return {
      action: 'human_review' as const,
      riskLevel: 'medium' as const,
      reason: 'Reply is a wrong-person redirect and should be routed to the redirected stakeholder/contact before responding.',
    };
  }

  if (detectedRiskTerms.length > 0) {
    return {
      action: 'human_review' as const,
      riskLevel: 'high' as const,
      reason: `Commercial or legal review required for detected terms: ${detectedRiskTerms.join(', ')}.`,
    };
  }

  if (analysis.signals.wrongPerson) {
    return {
      action: 'human_review' as const,
      riskLevel: 'medium' as const,
      reason: 'Reply appears to be from the wrong person and should be routed to the redirected stakeholder/contact.',
    };
  }

  if (analysis.signals.ambiguous) {
    return {
      action: 'human_review' as const,
      riskLevel: 'medium' as const,
      reason: 'Reply is ambiguous and needs human review before responding.',
    };
  }

  if (analysis.classification === 'not_interested' || analysis.classification === 'not_now') {
    return {
      action: 'auto_send' as const,
      riskLevel: 'low' as const,
      reason: analysis.reason,
    };
  }

  if (analysis.classification === 'question' && analysis.shouldAutoRespond) {
    return {
      action: 'auto_send' as const,
      riskLevel: 'low' as const,
      reason: `Low-risk question can be answered automatically. ${analysis.reason || ''}`.trim(),
    };
  }

  if (analysis.classification === 'interested' && analysis.shouldAutoRespond) {
    return {
      action: 'auto_send' as const,
      riskLevel: 'low' as const,
      reason: `Interested reply can receive the booking link automatically. ${analysis.reason || ''}`.trim(),
    };
  }

  return {
    action: 'human_review' as const,
    riskLevel: 'medium' as const,
    reason: analysis.reason || 'Reply does not safely match an automated response path.',
  };
}

function buildBodyHtml(input: ComposeReplyResponseInput, context: ReturnType<typeof contextFromLead>, decision: ReturnType<typeof decideAction>) {
  const primaryService = context.recommendedServices[0] || 'the recommended Exilence service';

  if (decision.action === 'human_review') {
    return `<p>This reply should be reviewed before sending a response.</p>
      <p><strong>Review reason:</strong> ${escapeHtml(decision.reason)}</p>
      ${buildContextPanel(context)}`;
  }

  if (input.analysis.classification === 'not_interested') {
    return `<p>Thanks for letting us know. We will stop this outreach thread and will not send further follow-ups on this opportunity.</p>
      <p>Wishing you and the ${escapeHtml(input.lead?.company || 'team')} team all the best.</p>`;
  }

  if (input.analysis.classification === 'not_now') {
    return `<p>Thanks for the note. We will leave this for now and check back ${escapeHtml(followUpPhrase(input.analysis.followUpDays))}.</p>
      <p>When the timing is better, the most relevant starting point still looks like <strong>${escapeHtml(primaryService)}</strong>.</p>
      ${buildContextPanel(context)}`;
  }

  if (input.analysis.classification === 'interested') {
    return `<p>Great to hear from you. The simplest next step is a short strategy call so we can confirm where Exilence can create the most practical impact for ${escapeHtml(input.lead?.company || 'your team')}.</p>
      ${buildContextPanel(context)}
      <p>On the call, we can keep it focused: what is working today, where AI agents or an AI-first digital experience could help, and what should stay manual.</p>`;
  }

  return `<p>Happy to explain. Based on what we saw, the first useful move would be to focus on <strong>${escapeHtml(primaryService)}</strong>.</p>
    ${buildContextPanel(context)}
    <p>That gives the team a clearer path toward ${escapeHtml(
      context.expectedOutcomes[0] || 'more qualified inbound conversations'
    )} while keeping the response experience practical for prospects.</p>`;
}

export function composeReplyResponse(input: ComposeReplyResponseInput): ReplyResponse {
  const context = contextFromLead(input.lead);
  const detectedRiskTerms = detectRiskTerms(input.replyText);
  const decision = decideAction(input, detectedRiskTerms);
  const subject = buildSubject(context.outreachSubject);
  const title = decision.action === 'human_review' ? 'Reply needs review' : 'Thanks for the reply';
  const cta = decision.action === 'auto_send' && input.analysis.classification === 'interested'
    ? bookingCta()
    : undefined;
  const branded = buildBrandedEmail({
    subject,
    title,
    eyebrow: 'Inbound reply response',
    recipientName: input.senderName || input.lead?.name,
    bodyHtml: buildBodyHtml(input, context, decision),
    cta,
    footerNote: 'You are receiving this because you replied to an Exilence outreach conversation.',
  });

  return {
    action: decision.action,
    riskLevel: decision.riskLevel,
    subject: branded.subject,
    html: branded.html,
    text: branded.text,
    audit: {
      reason: decision.reason,
      classification: input.analysis.classification,
      recommendedServices: context.recommendedServices,
      detectedRiskTerms,
    },
  };
}

function renderParagraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br />')}</p>`)
    .join('');
}

function shouldSkipAIEnhancement(fallback: ReplyResponse) {
  return fallback.action !== 'auto_send' || fallback.riskLevel !== 'low' || fallback.audit.detectedRiskTerms.length > 0;
}

export async function composeReplyResponseWithAI(input: ComposeReplyResponseInput): Promise<ReplyResponse> {
  const fallback = composeReplyResponse(input);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey || shouldSkipAIEnhancement(fallback)) return fallback;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.REPLY_RESPONSE_OPENAI_MODEL || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: [
              'You write concise B2B sales reply emails for Exilence.',
              'Use only the provided business context and fallback message.',
              'Do not invent prices, discounts, guarantees, contracts, legal terms, invoices, refunds, payment terms, or exact delivery commitments.',
              'If the lead asks for pricing, proposal, quote, contract, discount, guarantee, refund, legal, invoice, or payment terms, return the fallback message unchanged.',
              'Return only email body paragraphs. Do not include a subject line, greeting, signature, markdown, or HTML.',
            ].join(' '),
          },
          {
            role: 'user',
            content: JSON.stringify({
              lead: {
                name: input.lead?.name,
                company: input.lead?.company,
                website: input.lead?.website,
                journey_context: input.lead?.journey_context,
                strategy: input.lead?.strategy,
              },
              classification: input.analysis.classification,
              reason: input.analysis.reason,
              replyText: input.replyText.slice(0, 4000),
              fallbackText: fallback.text,
            }),
          },
        ],
        temperature: 0.2,
        max_tokens: 450,
      }),
    });

    if (!response.ok) return fallback;
    const data = await response.json();
    const aiText = String(data?.choices?.[0]?.message?.content || '').trim();
    if (!aiText || detectRiskTerms(aiText).length > 0) return fallback;

    const email = buildBrandedEmail({
      subject: fallback.subject,
      title: 'Thanks for the reply',
      eyebrow: 'Inbound reply intelligence',
      recipientName: input.senderName || input.lead?.name,
      bodyHtml: renderParagraphs(aiText),
      cta: input.analysis.classification === 'interested' ? bookingCta() : undefined,
      footerNote: 'You are receiving this because you replied to an Exilence outreach conversation.',
    });

    return {
      ...fallback,
      subject: email.subject,
      html: email.html,
      text: email.text,
      audit: {
        ...fallback.audit,
        reason: `${fallback.audit.reason} AI wording enhancement applied.`,
      },
    };
  } catch (error) {
    console.error('Reply response composer AI fallback:', error);
    return fallback;
  }
}
