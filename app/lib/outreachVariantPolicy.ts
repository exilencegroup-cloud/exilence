export interface DefaultOutreachVariantInput {
  agentName: string;
  industry?: string | null;
  country?: string | null;
  service?: string | null;
  campaign?: string | null;
  sequenceStep?: number | null;
}

export interface OutreachVariantPolicy {
  variant_key: string;
  agent_name: string;
  sequence_step: number | null;
  industry: string | null;
  country: string | null;
  service: string | null;
  campaign: string | null;
  subject_style: string;
  opener_style: string;
  offer_angle: string;
  cta_style: string;
  followup_style: string;
  risk_level: string;
  active: boolean;
  metadata: Record<string, unknown>;
}

export interface FollowUpStyleInput {
  opened?: boolean;
  clicked?: boolean;
  replied?: boolean;
  daysSinceSent?: number;
}

export interface EventFingerprintInput {
  provider?: string | null;
  providerEventId?: string | null;
  providerMessageId?: string | null;
  eventType?: string | null;
  eventTime?: string | null;
}

export function normalizeVariantSegment(value: unknown): string {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'general';
}

export function buildDefaultOutreachVariant(input: DefaultOutreachVariantInput): OutreachVariantPolicy {
  const agentName = input.agentName.trim() || 'outreach_agent';
  const industry = input.industry?.trim() || null;
  const country = input.country?.trim() || null;
  const service = input.service?.trim() || null;
  const campaign = input.campaign?.trim() || null;
  const sequenceStep = Number.isFinite(input.sequenceStep) ? Number(input.sequenceStep) : null;
  const keyParts = [
    agentName,
    normalizeVariantSegment(service),
    normalizeVariantSegment(industry),
    normalizeVariantSegment(country),
    sequenceStep === null ? 'step-any' : `step-${sequenceStep}`,
  ];

  return {
    variant_key: keyParts.join('__'),
    agent_name: agentName,
    sequence_step: sequenceStep,
    industry,
    country,
    service,
    campaign,
    subject_style: 'audit',
    opener_style: 'relevance_first',
    offer_angle: 'audit_first',
    cta_style: 'quick_question',
    followup_style: 'value_bump',
    risk_level: 'normal',
    active: true,
    metadata: {
      generated_by: 'outreachVariantPolicy',
    },
  };
}

export function chooseFollowUpStyle(input: FollowUpStyleInput): string {
  if (input.replied) {
    return 'reply_stop';
  }

  if (input.clicked) {
    return 'clicked_no_reply_resource';
  }

  if (input.opened) {
    return 'opened_no_reply_small_cta';
  }

  return 'new_subject_lighter_ask';
}

export function buildEventFingerprint(input: EventFingerprintInput): string {
  const provider = normalizeVariantSegment(input.provider);

  if (input.providerEventId?.trim()) {
    return [provider, 'event', input.providerEventId.trim()].join(':');
  }

  return [
    provider,
    'message',
    input.providerMessageId?.trim() || 'unknown-message',
    normalizeVariantSegment(input.eventType),
    input.eventTime?.trim() || 'unknown-time',
  ].join(':');
}
