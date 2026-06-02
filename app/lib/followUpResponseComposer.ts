import { appBaseUrl, buildBrandedEmail, escapeHtml } from './brandSystem';
import { chooseFollowUpStyle } from './outreachVariantPolicy';

export interface ComposeFollowUpResponseInput {
  lead: any;
  task: any;
}

export interface FollowUpResponseAudit {
  taskId?: string;
  taskType: string;
  recommendedService: string;
  recommendedSolution: string;
  followUpStyle: string;
  engagementState?: Record<string, any>;
  usedPayloadFields: string[];
  usedLeadContextFields: string[];
}

export interface FollowUpResponse {
  subject: string;
  html: string;
  text: string;
  audit: FollowUpResponseAudit;
}

function compactStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter(Boolean);
}

function firstString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function collectBenefits(solutionOpportunities: unknown): string[] {
  if (!Array.isArray(solutionOpportunities)) return [];

  return solutionOpportunities
    .flatMap((opportunity) => compactStrings((opportunity as any)?.benefits))
    .filter((benefit, index, all) => all.indexOf(benefit) === index);
}

function followUpTiming(task: any) {
  const days = Number(task?.payload?.follow_up_days);
  if (!Number.isFinite(days) || days <= 0) return 'when timing is better';
  if (days >= 28 && days <= 35) return 'next month';
  return `in ${Math.round(days)} days`;
}

function contextFromInput(input: ComposeFollowUpResponseInput) {
  const { lead, task } = input;
  const payload = task?.payload || {};
  const engagementState = normalizeEngagementState(payload.engagement_state, lead?.last_reply_at);
  const followUpStyle = chooseFollowUpStyle(engagementState);
  const journeyContext = lead?.journey_context || {};
  const strategy = lead?.strategy || {};
  const usedPayloadFields: string[] = [];
  const usedLeadContextFields: string[] = [];

  if (payload.engagement_state) usedPayloadFields.push('engagement_state');

  const recommendedService = firstString(
    payload.recommended_service,
    payload.service,
    journeyContext.recommended_service,
    compactStrings(journeyContext.recommended_services)[0],
    compactStrings(strategy.recommended_systems)[0]
  ) || 'AI growth system';

  if (payload.recommended_service || payload.service) usedPayloadFields.push('recommended_service');
  if (!payload.recommended_service && !payload.service && (journeyContext.recommended_service || journeyContext.recommended_services)) {
    usedLeadContextFields.push('journey_context.recommended_service');
  }

  const recommendedSolution = firstString(
    payload.recommended_solution,
    journeyContext.recommended_solution,
    compactStrings(strategy.technical_approach)[0]
  ) || 'a short AI growth audit to confirm the strongest first step';

  if (payload.recommended_solution) usedPayloadFields.push('recommended_solution');
  if (!payload.recommended_solution && journeyContext.recommended_solution) {
    usedLeadContextFields.push('journey_context.recommended_solution');
  }

  const detectedGaps = compactStrings(payload.detected_gaps).length
    ? compactStrings(payload.detected_gaps)
    : compactStrings(journeyContext.detected_gaps);

  if (compactStrings(payload.detected_gaps).length) usedPayloadFields.push('detected_gaps');
  if (!compactStrings(payload.detected_gaps).length && compactStrings(journeyContext.detected_gaps).length) {
    usedLeadContextFields.push('journey_context.detected_gaps');
  }

  const benefits = collectBenefits(payload.solution_opportunities);
  if (benefits.length) usedPayloadFields.push('solution_opportunities');

  const expectedOutcomes = benefits.length ? benefits : compactStrings(strategy.expected_outcomes);
  if (!benefits.length && compactStrings(strategy.expected_outcomes).length) {
    usedLeadContextFields.push('strategy.expected_outcomes');
  }

  const cta = firstString(payload.cta, journeyContext.cta, strategy.cta) || 'Would it be useful if I sent the first audit view?';
  if (payload.cta) usedPayloadFields.push('cta');
  if (!payload.cta && (journeyContext.cta || strategy.cta)) usedLeadContextFields.push('cta');

  return {
    company: lead?.company || lead?.name || 'your team',
    recipientName: lead?.name || lead?.company || undefined,
    recommendedService,
    recommendedSolution,
    detectedGaps,
    expectedOutcomes,
    cta,
    engagementState,
    followUpStyle,
    usedPayloadFields,
    usedLeadContextFields,
  };
}

function normalizeEngagementState(state?: Record<string, any>, lastReplyAt?: string | null) {
  const replied = Boolean(state?.replied || lastReplyAt);
  const clicked = Boolean(state?.clicked || state?.state === 'clicked_no_reply');
  const opened = Boolean(clicked || state?.opened || state?.state === 'opened_no_reply');

  return {
    ...state,
    opened,
    clicked,
    replied,
    last_reply_at: lastReplyAt || state?.last_reply_at || null,
    daysSinceSent: Number.isFinite(Number(state?.daysSinceSent))
      ? Number(state?.daysSinceSent)
      : undefined,
  };
}

function followUpStyleLeadIn(style: string) {
  if (style === 'clicked_no_reply_resource') {
    return 'I thought a more useful next step would be a very small resource-style audit, not a broad pitch.';
  }

  if (style === 'opened_no_reply_small_cta') {
    return 'I will keep this simpler than the first note: the only useful next step is a quick yes/no on whether an audit view would help.';
  }

  if (style === 'new_subject_lighter_ask') {
    return 'Trying a lighter follow-up in case the first note was not the right shape for the moment.';
  }

  return 'Checking back with a concise follow-up.';
}

function renderList(items: string[]) {
  if (!items.length) return '';
  return `<ul>${items.slice(0, 4).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`;
}

function buildBodyHtml(input: ComposeFollowUpResponseInput, context: ReturnType<typeof contextFromInput>) {
  const isNotNow = input.task?.type === 'reply_not_now';
  const timing = followUpTiming(input.task);
  const benefits = context.expectedOutcomes.length
    ? context.expectedOutcomes
    : ['Clarify the best first AI solution', 'Reduce manual follow-up work', 'Create a clearer qualified-reply path'];

  return `
    <p>${
      isNotNow
        ? `Checking back ${escapeHtml(timing)} as requested.`
        : `Just following up on the earlier note around <strong>${escapeHtml(context.recommendedService)}</strong>.`
    }</p>
    <p>${escapeHtml(followUpStyleLeadIn(context.followUpStyle))}</p>
    <p>The practical first step still looks like <strong>${escapeHtml(context.recommendedSolution)}</strong></p>
    <div class="panel">
      <div class="section-label">Why this may be useful</div>
      ${renderList(benefits)}
    </div>
    ${
      context.detectedGaps.length
        ? `<div class="section-label">Context we noticed</div>${renderList(context.detectedGaps)}`
        : ''
    }
    <p>This can stay lightweight: a quick audit view first, then only a deeper build discussion if the opportunity is real.</p>
  `;
}

function subjectFor(input: ComposeFollowUpResponseInput, company: string) {
  if (input.task?.type === 'reply_not_now') return `Re: follow-up for ${company}`;
  return `Quick follow-up for ${company}`;
}

export function composeFollowUpResponse(input: ComposeFollowUpResponseInput): FollowUpResponse {
  const context = contextFromInput(input);
  const subject = subjectFor(input, context.company);
  const branded = buildBrandedEmail({
    subject,
    title: `Quick follow-up for ${context.company}`,
    preheader: `A concise follow-up on ${context.recommendedService} for ${context.company}.`,
    eyebrow: input.task?.type === 'reply_not_now' ? 'Requested follow-up' : 'AI growth opportunity',
    recipientName: context.recipientName,
    bodyHtml: buildBodyHtml(input, context),
    cta: {
      label: context.cta,
      url: `${appBaseUrl().replace(/\/$/, '')}/contact`,
    },
    footerNote: 'You are receiving this because Exilence identified a relevant AI growth opportunity or follow-up request.',
  });

  return {
    subject: branded.subject,
    html: branded.html,
    text: branded.text,
    audit: {
      taskId: input.task?.id,
      taskType: input.task?.type || 'unknown',
      recommendedService: context.recommendedService,
      recommendedSolution: context.recommendedSolution,
      followUpStyle: context.followUpStyle,
      engagementState: context.engagementState,
      usedPayloadFields: context.usedPayloadFields,
      usedLeadContextFields: context.usedLeadContextFields,
    },
  };
}
