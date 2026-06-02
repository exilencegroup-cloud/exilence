export interface OutreachOutcomeInput {
  variantKey?: string;
  sent?: boolean;
  delivered?: boolean;
  opened?: boolean;
  clicked?: boolean;
  replied?: boolean;
  positiveReply?: boolean;
  questionReply?: boolean;
  notNowReply?: boolean;
  notInterestedReply?: boolean;
  wrongPersonReply?: boolean;
  meetingBooked?: boolean;
  noOpenAfterThreshold?: boolean;
  noReplyAfterSequence?: boolean;
  failure?: boolean;
  bounce?: boolean;
  unsubscribe?: boolean;
  complaint?: boolean;
}

export interface VariantPerformanceSummary {
  variantKey: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  replied: number;
  positiveReplies: number;
  meetingsBooked: number;
  failures: number;
  bounces: number;
  unsubscribes: number;
  resultScore: number;
  recommendation: string;
}

const OUTCOME_WEIGHTS = {
  sent: 1,
  delivered: 1,
  opened: 1,
  clicked: 2,
  replied: 4,
  positiveReply: 6,
  questionReply: 3,
  notNowReply: 1,
  notInterestedReply: -10,
  wrongPersonReply: -1,
  meetingBooked: 10,
  noOpenAfterThreshold: -3,
  noReplyAfterSequence: -4,
  failure: -8,
  bounce: -8,
  unsubscribe: -10,
  complaint: -10,
} as const;

export function scoreOutreachOutcome(input: OutreachOutcomeInput): number {
  let score = 0;

  for (const [key, weight] of Object.entries(OUTCOME_WEIGHTS)) {
    if (input[key as keyof OutreachOutcomeInput]) {
      score += weight;
    }
  }

  return score;
}

export function summarizeVariantPerformance(events: OutreachOutcomeInput[]): VariantPerformanceSummary[] {
  const byVariant = new Map<string, VariantPerformanceSummary>();

  for (const event of events) {
    const variantKey = event.variantKey || 'unknown';
    const summary = byVariant.get(variantKey) ?? createEmptySummary(variantKey);

    summary.sent += event.sent ? 1 : 0;
    summary.delivered += event.delivered ? 1 : 0;
    summary.opened += event.opened ? 1 : 0;
    summary.clicked += event.clicked ? 1 : 0;
    summary.replied += event.replied ? 1 : 0;
    summary.positiveReplies += event.positiveReply ? 1 : 0;
    summary.meetingsBooked += event.meetingBooked ? 1 : 0;
    summary.failures += event.failure ? 1 : 0;
    summary.bounces += event.bounce ? 1 : 0;
    summary.unsubscribes += event.unsubscribe ? 1 : 0;
    summary.resultScore += scoreOutreachOutcome(event);
    byVariant.set(variantKey, summary);
  }

  return Array.from(byVariant.values())
    .map((summary) => ({
      ...summary,
      recommendation: buildSnapshotRecommendation(summary),
    }))
    .sort((left, right) => right.resultScore - left.resultScore || left.variantKey.localeCompare(right.variantKey));
}

export function buildSnapshotRecommendation(summary: Pick<VariantPerformanceSummary, 'sent' | 'opened' | 'clicked' | 'positiveReplies' | 'meetingsBooked' | 'failures' | 'bounces' | 'resultScore'>): string {
  if (summary.bounces > 0 || summary.failures > Math.max(2, summary.sent * 0.1)) {
    return 'pause_and_review_delivery';
  }

  if (summary.sent > 0 && summary.opened === 0) {
    return 'refresh_subject_and_segment';
  }

  if (summary.opened > 0 && summary.clicked === 0 && summary.positiveReplies === 0) {
    return 'soften_cta_or_offer';
  }

  if (summary.meetingsBooked > 0 || summary.positiveReplies > 0 || (summary.clicked > 0 && summary.resultScore >= 10)) {
    return 'scale_variant';
  }

  if (summary.resultScore < 0) {
    return 'deprioritize_variant';
  }

  return 'keep_learning';
}

function createEmptySummary(variantKey: string): VariantPerformanceSummary {
  return {
    variantKey,
    sent: 0,
    delivered: 0,
    opened: 0,
    clicked: 0,
    replied: 0,
    positiveReplies: 0,
    meetingsBooked: 0,
    failures: 0,
    bounces: 0,
    unsubscribes: 0,
    resultScore: 0,
    recommendation: 'keep_learning',
  };
}
