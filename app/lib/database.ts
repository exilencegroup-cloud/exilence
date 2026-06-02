import type { SupabaseClient } from '@supabase/supabase-js';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'converted'
  | 'meeting_booked'
  | 'nurturing'
  | 'engaged'
  | 'meeting_complete'
  | 'quote_sent'
  | 'quote_reviewed'
  | 'contract_sent'
  | 'signed'
  | 'customer'
  | 'lost'
  | 'hot'
  | 'cold';

export interface Strategy {
  business_summary: string;
  key_problems: string[];
  recommended_systems: string[];
  technical_approach: string[];
  expected_outcomes: string[];
  implementation_phases: string[];
  success_metrics: string[];
  timeline: string;
  estimated_investment: string;
  [key: string]: any;
}

export interface Lead {
  [key: string]: any;
  id: string;
  name: string;
  email: string;
  status: LeadStatus;
  createdAt: Date;
  updatedAt: Date;
  created_at: string;
  updated_at: string;
  phone?: string;
  phone_number?: string;
  company?: string;
  country?: string;
  message?: string;
  industry?: string;
  main_problem?: string;
  score: number;
  strategy?: Strategy;
  employees?: number | string;
  product_type?: string;
  product_name?: string;
  timeline?: string;
  website?: string;
  source?: string;
  revenue?: string;
  email_sequence_id?: string;
  current_email_step: number;
  last_email_sent_at?: string;
  last_reply_at?: string;
  journey_stage?: string;
  next_action?: string;
  next_agent?: string;
  last_agent?: string;
  human_review_required?: boolean;
  review_reason?: string;
  journey_context?: Record<string, any>;
  conversation?: Array<{
    role: string;
    content: string;
    timestamp?: string;
  }>;
}

export interface EmailSequence {
  [key: string]: any;
  id: string;
  name: string;
  description?: string;
  trigger_score_min?: number;
  trigger_score_max?: number;
  trigger_industries?: string[];
  days_after_capture?: number;
  emails: any[];
  is_active?: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailLog {
  [key: string]: any;
  id: string;
  lead_id: string;
  sequence_id?: string;
  outbound_email_id?: string;
  variant_id?: string;
  step_number: number;
  subject: string;
  body?: string;
  status: string;
  provider_message_id?: string;
  sent_at?: string;
  opened_at?: string;
  clicked_at?: string;
  bounce_reason?: string;
  metadata?: Record<string, any>;
  created_at?: string;
}

export interface Meeting {
  [key: string]: any;
  id: string;
  lead_id: string;
  type: string;
  scheduled_at: string;
  duration?: number;
  actual_duration?: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show' | string;
  meeting_link?: string;
  recording_url?: string;
  transcript?: string;
  ai_notes?: string;
  ai_agent_status?: string;
  ai_prep_packet?: any;
  ai_meeting_intelligence?: any;
  ai_agent_summary?: string;
  ai_agent_processed_at?: string;
  ai_quote_context?: string;
  transcript_source?: string;
  notes?: string;
  outcome?: string;
  next_steps?: string;
  follow_up_actions?: any[];
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  [key: string]: any;
  id: string;
  leadId: string;
  lead_id: string;
  amount: number;
  description: string;
  status: 'draft' | 'pending' | 'sent' | 'viewed' | 'approved' | 'rejected' | 'expired' | string;
  createdAt: Date;
  updatedAt: Date;
  created_at: string;
  updated_at: string;
  meetingId?: string;
  meeting_id?: string;
  title: string;
  items: any[];
  terms?: string;
  timeline?: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  valid_until: string;
  viewed_at?: string;
  view_count?: number;
  pdf_url?: string;
  approval_status?: string;
  approved_at?: string;
  sent_at?: string;
  admin_notes?: string;
  rejected_at?: string;
  rejection_reason?: string;
  quote_revision_notes?: string;
  quote_revision_requested_at?: string;
  quote_revision_version?: number;
  quote_change_summary?: string;
}

export interface Contract {
  [key: string]: any;
  id: string;
  lead_id?: string;
  quote_id?: string;
  status: string;
  approval_status?: string;
  approved_at?: string;
  approved_by?: string;
  approval_requested_at?: string;
  approval_decision_at?: string;
  admin_notes?: string;
  rejected_at?: string;
  document_url?: string;
  signing_url?: string;
  envelope_id?: string;
  signed_at?: string;
  declined_at?: string;
  decline_reason?: string;
  contract_draft_subject?: string;
  contract_draft_body?: string;
  contract_revision_notes?: string;
  contract_revision_requested_at?: string;
  contract_revision_version?: number;
  contract_change_summary?: string;
  onboarding_started_at?: string;
  onboarding_email_sent_at?: string;
  onboarding_email_status?: string;
  onboarding_reply_received_at?: string;
  onboarding_handoff_status?: string;
  onboarding_handoff_summary?: string;
  onboarding_stakeholder_details_received_at?: string;
  onboarding_access_details_received_at?: string;
  onboarding_timing_details_received_at?: string;
  kickoff_plan_status?: string;
  kickoff_plan_requested_at?: string;
  kickoff_plan_approved_at?: string;
  kickoff_plan_approved_by?: string;
  kickoff_plan_rejected_at?: string;
  kickoff_plan_sent_at?: string;
  kickoff_plan_admin_notes?: string;
  kickoff_plan_recipient_emails?: string[];
  kickoff_plan_last_error?: string;
  kickoff_plan_draft_subject?: string;
  kickoff_plan_draft_body?: string;
  kickoff_plan_revision_notes?: string;
  kickoff_plan_revision_requested_at?: string;
  kickoff_plan_revision_version?: number;
  kickoff_plan_change_summary?: string;
  implementation_owner_id?: string;
  implementation_owner_name?: string;
  implementation_owner_email?: string;
  implementation_owner_assigned_at?: string;
  implementation_checklist?: Array<{
    id: string;
    title: string;
    category: string;
    status: string;
    owner_id?: string;
    owner_name?: string;
    notes?: string;
    created_at?: string;
    completed_at?: string;
  }>;
  implementation_checklist_created_at?: string;
  kickoff_meeting_status?: string;
  kickoff_meeting_requested_at?: string;
  kickoff_meeting_scheduled_at?: string;
  kickoff_meeting_link?: string;
  kickoff_meeting_id?: string;
  delivery_status?: string;
  delivery_status_updated_at?: string;
  createdAt?: Date;
  updatedAt?: Date;
  created_at?: string;
  updated_at?: string;
}

export interface AnalyticsEvent {
  [key: string]: any;
  id: string;
  event_name: string;
  event_type: string;
  page?: string;
  data?: Record<string, any>;
  user_agent?: string;
  referrer?: string;
  ip_address?: string;
  session_id?: string;
  created_at?: string;
}

const ANALYTICS_EVENT_TYPES_ALLOWED_BY_PRODUCTION = new Set([
  'button_click',
  'link_click',
  'page_duration',
  'page_view',
]);

export type FollowUpTaskStatus = 'pending' | 'completed' | 'cancelled' | 'failed' | string;

export interface FollowUpTask {
  [key: string]: any;
  id: string;
  lead_id: string;
  type: 'reply_not_now' | 'manual' | 'sequence' | 'quote' | 'meeting' | 'onboarding_kickoff_followup' | string;
  status: FollowUpTaskStatus;
  due_at: string;
  reason?: string;
  payload?: Record<string, any>;
  attempts: number;
  last_error?: string;
  completed_at?: string;
  cancelled_at?: string;
  created_at: string;
  updated_at: string;
}

export type AgentTaskStatus =
  | 'pending'
  | 'running'
  | 'completed'
  | 'needs_review'
  | 'approval_required'
  | 'failed'
  | 'cancelled'
  | string;

export interface AgentTask {
  [key: string]: any;
  id: string;
  lead_id?: string;
  agent_name: string;
  entity_type: 'lead' | 'meeting' | 'quote' | 'contract' | 'onboarding' | 'reply' | string;
  entity_id: string;
  status: AgentTaskStatus;
  input?: Record<string, any>;
  output?: Record<string, any>;
  confidence?: number;
  quality_score?: number;
  quality_flags?: string[];
  manager_decision?: string;
  next_agent?: string;
  requires_human_approval?: boolean;
  created_by_agent_task_id?: string;
  error?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export type InboundReadinessTestRunStatus = 'running' | 'passed' | 'warning' | 'failed' | string;

export interface InboundReadinessTestRun {
  [key: string]: any;
  id: string;
  test_run_id: string;
  mode: 'dry_run' | 'live_test' | string;
  status: InboundReadinessTestRunStatus;
  requested_by?: string;
  test_email?: string;
  summary?: Record<string, any>;
  steps: any[];
  artifacts?: Record<string, any>;
  safety?: Record<string, any>;
  started_at: string;
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export type OutboundCampaignStatus = 'draft' | 'active' | 'paused' | 'completed' | 'archived' | string;
export type OutboundCampaignApprovalStatus = 'pending' | 'approved' | 'rejected' | 'not_required' | string;

export interface OutboundCampaign {
  [key: string]: any;
  id: string;
  name: string;
  status: OutboundCampaignStatus;
  approval_status: OutboundCampaignApprovalStatus;
  audience?: string;
  offer?: string;
  industry?: string;
  campaign_preset_id?: string;
  target_roles?: string[];
  pain_points?: string[];
  message_angle?: string;
  source?: string;
  daily_send_limit: number;
  created_at: string;
  updated_at: string;
}

export type OutboundProspectStatus =
  | 'imported'
  | 'enriched'
  | 'qualified'
  | 'queued'
  | 'contacted'
  | 'replied'
  | 'meeting_booked'
  | 'not_interested'
  | 'suppressed'
  | 'invalid'
  | string;

export interface OutboundProspect {
  [key: string]: any;
  id: string;
  campaign_id?: string;
  lead_id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  title?: string;
  website?: string;
  linkedin_url?: string;
  source?: string;
  status: OutboundProspectStatus;
  fit_score?: number;
  enrichment?: Record<string, any>;
  last_contacted_at?: string;
  reply_classification?: string;
  created_at: string;
  updated_at: string;
}

export type OutboundEmailStatus =
  | 'draft'
  | 'queued'
  | 'sent'
  | 'opened'
  | 'clicked'
  | 'replied'
  | 'bounced'
  | 'failed'
  | 'blocked'
  | string;

export interface OutboundEmail {
  [key: string]: any;
  id: string;
  campaign_id?: string;
  prospect_id?: string;
  lead_id?: string;
  variant_id?: string;
  agent_task_id?: string;
  subject: string;
  body: string;
  status: OutboundEmailStatus;
  provider?: string;
  provider_message_id?: string;
  sequence_step?: number;
  failure_reason?: string;
  sent_at?: string;
  delivered_at?: string;
  opened_at?: string;
  clicked_at?: string;
  replied_at?: string;
  bounced_at?: string;
  complained_at?: string;
  unsubscribed_at?: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface OutreachVariant {
  [key: string]: any;
  id: string;
  variant_key: string;
  agent_name: string;
  sequence_step?: number;
  industry?: string;
  country?: string;
  service?: string;
  campaign?: string;
  subject_style?: string;
  opener_style?: string;
  offer_angle?: string;
  cta_style?: string;
  followup_style?: string;
  risk_level: string;
  active: boolean;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface OutboundEmailEvent {
  [key: string]: any;
  id: string;
  outbound_email_id?: string;
  email_log_id?: string;
  lead_id?: string;
  prospect_id?: string;
  campaign_id?: string;
  variant_id?: string;
  agent_task_id?: string;
  provider?: string;
  provider_event_id?: string;
  event_fingerprint: string;
  provider_message_id?: string;
  event_type: string;
  event_time?: string;
  received_at: string;
  url?: string;
  bounce_type?: string;
  bounce_reason?: string;
  ip?: string;
  user_agent?: string;
  raw_payload?: Record<string, any>;
  processed_at?: string;
  created_at: string;
}

export interface OutreachPerformanceSnapshot {
  [key: string]: any;
  id: string;
  snapshot_date: string;
  segment_key: string;
  variant_id?: string;
  agent_name?: string;
  campaign?: string;
  industry?: string;
  country?: string;
  service?: string;
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  replied: number;
  positive_replies: number;
  question_replies: number;
  not_now_replies: number;
  not_interested_replies: number;
  wrong_person_replies: number;
  meetings_booked: number;
  failures: number;
  bounces: number;
  unsubscribes: number;
  result_score: number;
  recommendation?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export type SuppressionReason =
  | 'unsubscribe'
  | 'bounce'
  | 'not_interested'
  | 'wrong_person'
  | 'spam_complaint'
  | 'manual'
  | string;

export interface SuppressionEntry {
  [key: string]: any;
  id: string;
  email?: string;
  domain?: string;
  lead_id?: string;
  prospect_id?: string;
  reason: SuppressionReason;
  source?: string;
  created_at: string;
}

type Supabase = SupabaseClient<any, 'public', any>;

const memory = {
  leads: [] as Lead[],
  emailSequences: [] as EmailSequence[],
  emailLogs: [] as EmailLog[],
  meetings: [] as Meeting[],
  quotes: [] as Quote[],
  contracts: [] as Contract[],
  analyticsEvents: [] as AnalyticsEvent[],
  followUpTasks: [] as FollowUpTask[],
  agentTasks: [] as AgentTask[],
  inboundReadinessTestRuns: [] as InboundReadinessTestRun[],
  outboundCampaigns: [] as OutboundCampaign[],
  outboundProspects: [] as OutboundProspect[],
  outboundEmails: [] as OutboundEmail[],
  outreachVariants: [] as OutreachVariant[],
  outboundEmailEvents: [] as OutboundEmailEvent[],
  outreachPerformanceSnapshots: [] as OutreachPerformanceSnapshot[],
  suppressionList: [] as SuppressionEntry[],
  activityLog: [] as Array<{ id: string; lead_id: string; action: string; details?: any; created_at: string }>,
};

let supabaseClientPromise: Promise<Supabase | null> | null = null;

function now() {
  return new Date().toISOString();
}

function id(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function stripUndefined<T extends Record<string, any>>(input: T): T {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as T;
}

function parseDate(value?: string | Date): Date {
  if (value instanceof Date) return value;
  if (value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function normalizeStrategy(value: any): Strategy | undefined {
  if (!value) return undefined;
  const defaults: Strategy = {
    business_summary: '',
    key_problems: [],
    recommended_systems: [],
    technical_approach: [],
    expected_outcomes: [],
    implementation_phases: [],
    success_metrics: [],
    timeline: '',
    estimated_investment: '',
  };

  if (typeof value === 'string') {
    try {
      return { ...defaults, ...JSON.parse(value) };
    } catch {
      return { ...defaults, business_summary: value };
    }
  }
  return { ...defaults, ...value } as Strategy;
}

function normalizeLead(row: any): Lead {
  const createdAt = parseDate(row.created_at || row.createdAt);
  const updatedAt = parseDate(row.updated_at || row.updatedAt || row.created_at || row.createdAt);

  return {
    ...row,
    id: String(row.id),
    name: row.name || '',
    email: row.email || '',
    status: (row.status || 'new') as LeadStatus,
    phone: row.phone || row.phone_number,
    phone_number: row.phone_number || row.phone,
    score: row.score ?? 0,
    strategy: normalizeStrategy(row.strategy),
    conversation: row.conversation || [],
    current_email_step: row.current_email_step ?? 0,
    createdAt,
    updatedAt,
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function normalizeInboundReadinessTestRun(row: any): InboundReadinessTestRun {
  const timestamp = row.created_at || now();
  return {
    ...row,
    id: String(row.id),
    test_run_id: row.test_run_id || String(row.id),
    mode: row.mode || 'dry_run',
    status: row.status || 'running',
    summary: row.summary || {},
    steps: row.steps || [],
    artifacts: row.artifacts || {},
    safety: row.safety || {},
    started_at: row.started_at || timestamp,
    created_at: row.created_at || timestamp,
    updated_at: row.updated_at || timestamp,
  };
}

function normalizeOutboundCampaign(row: any): OutboundCampaign {
  const createdAt = parseDate(row.created_at);
  const updatedAt = parseDate(row.updated_at || row.created_at);
  return {
    ...row,
    id: String(row.id),
    name: row.name || 'Outbound Campaign',
    status: row.status || 'draft',
    approval_status: row.approval_status || 'pending',
    daily_send_limit: Number(row.daily_send_limit ?? 0),
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function outboundCampaignPayload(data: Partial<OutboundCampaign>) {
  return stripUndefined({
    name: data.name,
    status: data.status,
    approval_status: data.approval_status,
    audience: data.audience,
    offer: data.offer,
    industry: data.industry,
    campaign_preset_id: data.campaign_preset_id,
    target_roles: data.target_roles,
    pain_points: data.pain_points,
    message_angle: data.message_angle,
    source: data.source,
    daily_send_limit: data.daily_send_limit !== undefined ? Number(data.daily_send_limit) : undefined,
  });
}

function normalizeOutboundProspect(row: any): OutboundProspect {
  const createdAt = parseDate(row.created_at);
  const updatedAt = parseDate(row.updated_at || row.created_at);
  return {
    ...row,
    id: String(row.id),
    campaign_id: row.campaign_id ? String(row.campaign_id) : undefined,
    lead_id: row.lead_id ? String(row.lead_id) : undefined,
    email: row.email || '',
    status: row.status || 'imported',
    fit_score: row.fit_score !== undefined && row.fit_score !== null ? Number(row.fit_score) : undefined,
    enrichment: row.enrichment || {},
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function outboundProspectPayload(data: Partial<OutboundProspect>) {
  return stripUndefined({
    campaign_id: data.campaign_id,
    lead_id: data.lead_id,
    email: data.email,
    first_name: data.first_name,
    last_name: data.last_name,
    company: data.company,
    title: data.title,
    website: data.website,
    linkedin_url: data.linkedin_url,
    source: data.source,
    status: data.status,
    fit_score: data.fit_score !== undefined ? Number(data.fit_score) : undefined,
    enrichment: data.enrichment,
    last_contacted_at: data.last_contacted_at,
    reply_classification: data.reply_classification,
  });
}

function normalizeOutboundEmail(row: any): OutboundEmail {
  const createdAt = parseDate(row.created_at);
  const updatedAt = parseDate(row.updated_at || row.created_at);
  return {
    ...row,
    id: String(row.id),
    campaign_id: row.campaign_id ? String(row.campaign_id) : undefined,
    prospect_id: row.prospect_id ? String(row.prospect_id) : undefined,
    lead_id: row.lead_id ? String(row.lead_id) : undefined,
    variant_id: row.variant_id ? String(row.variant_id) : undefined,
    agent_task_id: row.agent_task_id ? String(row.agent_task_id) : undefined,
    subject: row.subject || '',
    body: row.body || '',
    status: row.status || 'draft',
    sequence_step: row.sequence_step !== undefined && row.sequence_step !== null ? Number(row.sequence_step) : undefined,
    metadata: row.metadata || {},
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function outboundEmailPayload(data: Partial<OutboundEmail>) {
  return stripUndefined({
    campaign_id: data.campaign_id,
    prospect_id: data.prospect_id,
    lead_id: data.lead_id,
    variant_id: data.variant_id,
    agent_task_id: data.agent_task_id,
    subject: data.subject,
    body: data.body,
    status: data.status,
    provider: data.provider,
    provider_message_id: data.provider_message_id,
    sequence_step: data.sequence_step,
    failure_reason: data.failure_reason,
    sent_at: data.sent_at,
    delivered_at: data.delivered_at,
    opened_at: data.opened_at,
    clicked_at: data.clicked_at,
    replied_at: data.replied_at,
    bounced_at: data.bounced_at,
    complained_at: data.complained_at,
    unsubscribed_at: data.unsubscribed_at,
    metadata: data.metadata,
  });
}

function normalizeOutreachVariant(row: any): OutreachVariant {
  const createdAt = parseDate(row.created_at);
  const updatedAt = parseDate(row.updated_at || row.created_at);
  return {
    ...row,
    id: String(row.id),
    variant_key: row.variant_key || '',
    agent_name: row.agent_name || '',
    sequence_step: row.sequence_step !== undefined && row.sequence_step !== null ? Number(row.sequence_step) : undefined,
    risk_level: row.risk_level || 'normal',
    active: row.active !== undefined ? Boolean(row.active) : true,
    metadata: row.metadata || {},
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function outreachVariantPayload(data: Partial<OutreachVariant>) {
  return stripUndefined({
    variant_key: data.variant_key,
    agent_name: data.agent_name,
    sequence_step: data.sequence_step !== undefined ? Number(data.sequence_step) : undefined,
    industry: data.industry,
    country: data.country,
    service: data.service,
    campaign: data.campaign,
    subject_style: data.subject_style,
    opener_style: data.opener_style,
    offer_angle: data.offer_angle,
    cta_style: data.cta_style,
    followup_style: data.followup_style,
    risk_level: data.risk_level,
    active: data.active,
    metadata: data.metadata,
  });
}

function normalizeOutboundEmailEvent(row: any): OutboundEmailEvent {
  const timestamp = row.created_at || row.received_at || now();
  return {
    ...row,
    id: String(row.id),
    outbound_email_id: row.outbound_email_id ? String(row.outbound_email_id) : undefined,
    email_log_id: row.email_log_id ? String(row.email_log_id) : undefined,
    lead_id: row.lead_id ? String(row.lead_id) : undefined,
    prospect_id: row.prospect_id ? String(row.prospect_id) : undefined,
    campaign_id: row.campaign_id ? String(row.campaign_id) : undefined,
    variant_id: row.variant_id ? String(row.variant_id) : undefined,
    agent_task_id: row.agent_task_id ? String(row.agent_task_id) : undefined,
    event_fingerprint: row.event_fingerprint || '',
    event_type: row.event_type || 'unknown',
    received_at: row.received_at || timestamp,
    raw_payload: row.raw_payload || {},
    created_at: row.created_at || timestamp,
  };
}

function outboundEmailEventPayload(data: Partial<OutboundEmailEvent>) {
  return stripUndefined({
    outbound_email_id: data.outbound_email_id,
    email_log_id: data.email_log_id,
    lead_id: data.lead_id,
    prospect_id: data.prospect_id,
    campaign_id: data.campaign_id,
    variant_id: data.variant_id,
    agent_task_id: data.agent_task_id,
    provider: data.provider,
    provider_event_id: data.provider_event_id,
    event_fingerprint: data.event_fingerprint,
    provider_message_id: data.provider_message_id,
    event_type: data.event_type,
    event_time: data.event_time,
    received_at: data.received_at,
    url: data.url,
    bounce_type: data.bounce_type,
    bounce_reason: data.bounce_reason,
    ip: data.ip,
    user_agent: data.user_agent,
    raw_payload: data.raw_payload,
    processed_at: data.processed_at,
  });
}

function normalizeOutreachPerformanceSnapshot(row: any): OutreachPerformanceSnapshot {
  const createdAt = parseDate(row.created_at);
  return {
    ...row,
    id: String(row.id),
    snapshot_date: row.snapshot_date || createdAt.toISOString().slice(0, 10),
    segment_key: row.segment_key || 'global',
    variant_id: row.variant_id ? String(row.variant_id) : undefined,
    sent: Number(row.sent ?? 0),
    delivered: Number(row.delivered ?? 0),
    opened: Number(row.opened ?? 0),
    clicked: Number(row.clicked ?? 0),
    replied: Number(row.replied ?? 0),
    positive_replies: Number(row.positive_replies ?? 0),
    question_replies: Number(row.question_replies ?? 0),
    not_now_replies: Number(row.not_now_replies ?? 0),
    not_interested_replies: Number(row.not_interested_replies ?? 0),
    wrong_person_replies: Number(row.wrong_person_replies ?? 0),
    meetings_booked: Number(row.meetings_booked ?? 0),
    failures: Number(row.failures ?? 0),
    bounces: Number(row.bounces ?? 0),
    unsubscribes: Number(row.unsubscribes ?? 0),
    result_score: Number(row.result_score ?? 0),
    metadata: row.metadata || {},
    created_at: row.created_at || createdAt.toISOString(),
  };
}

function outreachPerformanceSnapshotPayload(data: Partial<OutreachPerformanceSnapshot>) {
  return stripUndefined({
    snapshot_date: data.snapshot_date,
    segment_key: data.segment_key,
    variant_id: data.variant_id,
    agent_name: data.agent_name,
    campaign: data.campaign,
    industry: data.industry,
    country: data.country,
    service: data.service,
    sent: data.sent !== undefined ? Number(data.sent) : undefined,
    delivered: data.delivered !== undefined ? Number(data.delivered) : undefined,
    opened: data.opened !== undefined ? Number(data.opened) : undefined,
    clicked: data.clicked !== undefined ? Number(data.clicked) : undefined,
    replied: data.replied !== undefined ? Number(data.replied) : undefined,
    positive_replies: data.positive_replies !== undefined ? Number(data.positive_replies) : undefined,
    question_replies: data.question_replies !== undefined ? Number(data.question_replies) : undefined,
    not_now_replies: data.not_now_replies !== undefined ? Number(data.not_now_replies) : undefined,
    not_interested_replies: data.not_interested_replies !== undefined ? Number(data.not_interested_replies) : undefined,
    wrong_person_replies: data.wrong_person_replies !== undefined ? Number(data.wrong_person_replies) : undefined,
    meetings_booked: data.meetings_booked !== undefined ? Number(data.meetings_booked) : undefined,
    failures: data.failures !== undefined ? Number(data.failures) : undefined,
    bounces: data.bounces !== undefined ? Number(data.bounces) : undefined,
    unsubscribes: data.unsubscribes !== undefined ? Number(data.unsubscribes) : undefined,
    result_score: data.result_score !== undefined ? Number(data.result_score) : undefined,
    recommendation: data.recommendation,
    metadata: data.metadata,
  });
}

function analyticsEventPayload(data: Partial<AnalyticsEvent>) {
  const requestedType = data.event_type || 'page_view';
  if (ANALYTICS_EVENT_TYPES_ALLOWED_BY_PRODUCTION.has(requestedType)) {
    return data;
  }

  return {
    ...data,
    event_type: 'button_click',
    data: {
      ...(data.data || {}),
      logical_event_type: requestedType,
    },
  };
}

function applyOutboundEmailEventRollup(email: OutboundEmail, event: Partial<OutboundEmailEvent>): OutboundEmail {
  const eventTime = event.event_time || now();
  const patch: Partial<OutboundEmail> = {};

  switch (event.event_type) {
    case 'sent':
      patch.status = email.status === 'draft' || email.status === 'queued' ? 'sent' : email.status;
      patch.sent_at = email.sent_at || eventTime;
      break;
    case 'delivered':
      patch.status = ['draft', 'queued', 'sent'].includes(email.status) ? 'sent' : email.status;
      patch.delivered_at = email.delivered_at || eventTime;
      break;
    case 'open':
    case 'opened':
      patch.status = ['replied', 'clicked'].includes(email.status) ? email.status : 'opened';
      patch.opened_at = email.opened_at || eventTime;
      break;
    case 'click':
    case 'clicked':
      patch.status = email.status === 'replied' ? email.status : 'clicked';
      patch.clicked_at = email.clicked_at || eventTime;
      break;
    case 'reply':
    case 'replied':
      patch.status = 'replied';
      patch.replied_at = email.replied_at || eventTime;
      break;
    case 'bounce':
    case 'bounced':
      patch.status = 'bounced';
      patch.bounced_at = email.bounced_at || eventTime;
      patch.failure_reason = event.bounce_reason || email.failure_reason;
      break;
    case 'complaint':
    case 'complained':
    case 'spam_complaint':
      patch.complained_at = email.complained_at || eventTime;
      break;
    case 'unsubscribe':
    case 'unsubscribed':
      patch.unsubscribed_at = email.unsubscribed_at || eventTime;
      break;
    case 'failed':
    case 'failure':
      patch.status = 'failed';
      patch.failure_reason = event.bounce_reason || email.failure_reason;
      break;
  }

  return normalizeOutboundEmail({
    ...email,
    ...stripUndefined(patch),
    updated_at: now(),
  });
}

function normalizeSuppressionEntry(row: any): SuppressionEntry {
  const createdAt = parseDate(row.created_at);
  return {
    ...row,
    id: String(row.id),
    email: row.email?.toLowerCase(),
    domain: row.domain?.toLowerCase(),
    lead_id: row.lead_id ? String(row.lead_id) : undefined,
    prospect_id: row.prospect_id ? String(row.prospect_id) : undefined,
    reason: row.reason || 'manual',
    created_at: row.created_at || createdAt.toISOString(),
  };
}

function suppressionEntryPayload(data: Partial<SuppressionEntry>) {
  return stripUndefined({
    email: data.email?.toLowerCase(),
    domain: data.domain?.toLowerCase(),
    lead_id: data.lead_id,
    prospect_id: data.prospect_id,
    reason: data.reason,
    source: data.source,
  });
}

function leadPayload(data: Partial<Lead>) {
  return stripUndefined({
    name: data.name,
    email: data.email,
    phone_number: data.phone_number || data.phone,
    company: data.company,
    country: data.country,
    industry: data.industry,
    revenue: data.revenue,
    status: data.status,
    score: data.score,
    conversation: data.conversation,
    strategy: data.strategy,
    main_problem: data.main_problem,
    source: data.source,
    website: data.website,
    employees: data.employees,
    timeline: data.timeline,
    email_sequence_id: data.email_sequence_id,
    current_email_step: data.current_email_step,
    last_email_sent_at: data.last_email_sent_at,
    last_reply_at: data.last_reply_at,
    journey_stage: data.journey_stage,
    next_action: data.next_action,
    next_agent: data.next_agent,
    last_agent: data.last_agent,
    human_review_required: data.human_review_required,
    review_reason: data.review_reason,
    journey_context: data.journey_context,
    product_name: data.product_name,
    product_type: data.product_type,
  });
}

const SALES_CHANNEL_REQUIRED_LEAD_COLUMNS = [
  'website',
  'employees',
  'timeline',
  'last_reply_at',
  'journey_stage',
  'next_action',
  'next_agent',
  'last_agent',
  'human_review_required',
  'review_reason',
  'journey_context',
];

function normalizeQuote(row: any): Quote {
  const createdAt = parseDate(row.created_at || row.createdAt);
  const updatedAt = parseDate(row.updated_at || row.updatedAt || row.created_at || row.createdAt);
  const leadId = row.lead_id || row.leadId || '';
  const amount = Number(row.amount ?? row.total ?? 0);

  return {
    ...row,
    id: String(row.id),
    leadId,
    lead_id: leadId,
    meetingId: row.meeting_id || row.meetingId,
    meeting_id: row.meeting_id || row.meetingId,
    amount,
    title: row.title || row.description || 'AI Implementation Quote',
    total: Number(row.total ?? amount),
    subtotal: Number(row.subtotal ?? amount),
    discount: Number(row.discount ?? 0),
    tax: Number(row.tax ?? 0),
    description: row.description || row.title || '',
    status: row.status || row.approval_status || 'pending',
    items: row.items || [],
    valid_until: row.valid_until || row.validUntil || row.expires_at || createdAt.toISOString(),
    createdAt,
    updatedAt,
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function quotePayload(data: Partial<Quote>) {
  const hasTotal = data.total !== undefined || data.amount !== undefined;
  const total = hasTotal ? Number(data.total ?? data.amount ?? 0) : undefined;
  const hasSubtotal = data.subtotal !== undefined || total !== undefined;
  return stripUndefined({
    lead_id: data.lead_id || data.leadId,
    meeting_id: data.meeting_id || data.meetingId,
    title: data.title,
    description: data.description,
    amount: hasTotal ? Number(data.amount ?? total) : undefined,
    items: data.items,
    terms: data.terms,
    timeline: data.timeline,
    status: data.status,
    subtotal: hasSubtotal ? Number(data.subtotal ?? total) : undefined,
    discount: data.discount !== undefined ? Number(data.discount) : undefined,
    tax: data.tax !== undefined ? Number(data.tax) : undefined,
    total,
    notes: data.notes,
    valid_until: data.valid_until,
    viewed_at: data.viewed_at,
    view_count: data.view_count,
    pdf_url: data.pdf_url,
    approval_status: data.approval_status,
    approved_at: data.approved_at,
    sent_at: data.sent_at,
    admin_notes: data.admin_notes,
    rejected_at: data.rejected_at,
    rejection_reason: data.rejection_reason,
    quote_revision_notes: data.quote_revision_notes,
    quote_revision_requested_at: data.quote_revision_requested_at,
    quote_revision_version: data.quote_revision_version,
    quote_change_summary: data.quote_change_summary,
  });
}

function normalizeFollowUpTask(row: any): FollowUpTask {
  const createdAt = parseDate(row.created_at);
  const updatedAt = parseDate(row.updated_at || row.created_at);
  const dueAt = parseDate(row.due_at);

  return {
    ...row,
    id: String(row.id),
    lead_id: String(row.lead_id || ''),
    type: row.type || 'manual',
    status: row.status || 'pending',
    due_at: row.due_at || dueAt.toISOString(),
    reason: row.reason,
    payload: row.payload || {},
    attempts: Number(row.attempts ?? 0),
    last_error: row.last_error,
    completed_at: row.completed_at,
    cancelled_at: row.cancelled_at,
    created_at: row.created_at || createdAt.toISOString(),
    updated_at: row.updated_at || updatedAt.toISOString(),
  };
}

function followUpTaskPayload(data: Partial<FollowUpTask>) {
  return stripUndefined({
    lead_id: data.lead_id,
    type: data.type,
    status: data.status,
    due_at: data.due_at,
    reason: data.reason,
    payload: data.payload,
    attempts: data.attempts,
    last_error: data.last_error,
    completed_at: data.completed_at,
    cancelled_at: data.cancelled_at,
  });
}

async function getSupabase(): Promise<Supabase | null> {
  if (typeof window !== 'undefined') return null;
  if (supabaseClientPromise) return supabaseClientPromise;

  supabaseClientPromise = (async () => {
    const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SERVICE_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!url || !key) return null;

    const { createClient } = await import('@supabase/supabase-js');
    return createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }) as Supabase;
  })();

  return supabaseClientPromise;
}

async function withSupabase<T>(
  label: string,
  operation: (client: Supabase) => Promise<{ data: T | null; error: any; count?: number | null }>,
  fallback: () => T | Promise<T>
): Promise<T> {
  const client = await getSupabase();
  if (!client) return fallback();

  try {
    const { data, error, count } = await operation(client);
    if (error) {
      throw new Error(`${label}: ${error.message || String(error)}`);
    }
    return (data ?? count ?? (await fallback())) as T;
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(`${label}: falling back to in-memory database`, error);
      return fallback();
    }
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`${label}: ${String(error)}`);
  }
}

function sortRows<T extends Record<string, any>>(rows: T[], orderBy?: string, direction: 'asc' | 'desc' = 'desc') {
  if (!orderBy) return rows;
  return [...rows].sort((a, b) => {
    const left = a[orderBy];
    const right = b[orderBy];
    if (left === right) return 0;
    if (left === undefined || left === null) return direction === 'asc' ? -1 : 1;
    if (right === undefined || right === null) return direction === 'asc' ? 1 : -1;
    return left > right ? (direction === 'asc' ? 1 : -1) : direction === 'asc' ? -1 : 1;
  });
}

function seedSequences() {
  if (memory.emailSequences.length > 0) return;
  memory.emailSequences.push(
    {
      id: 'high-value',
      name: 'High-Value Lead Sequence',
      description: 'Intensive nurturing for score 8-10 leads',
      trigger_score_min: 8,
      trigger_score_max: 10,
      trigger_industries: ['all'],
      days_after_capture: 0,
      emails: [],
      is_active: true,
      created_at: now(),
      updated_at: now(),
    },
    {
      id: 'medium-value',
      name: 'Medium-Value Lead Sequence',
      description: 'Standard nurturing for score 5-7 leads',
      trigger_score_min: 5,
      trigger_score_max: 7,
      trigger_industries: ['all'],
      days_after_capture: 0,
      emails: [],
      is_active: true,
      created_at: now(),
      updated_at: now(),
    },
    {
      id: 'low-value',
      name: 'Low-Value Lead Sequence',
      description: 'Light nurturing for score 1-4 leads',
      trigger_score_min: 1,
      trigger_score_max: 4,
      trigger_industries: ['all'],
      days_after_capture: 0,
      emails: [],
      is_active: true,
      created_at: now(),
      updated_at: now(),
    }
  );
}

export const db = {
  leads: {
    getAll: async (): Promise<Lead[]> => db.leads.list({ limit: 1000 }),

    list: async (options?: {
      status?: LeadStatus;
      source?: string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<Lead[]> => {
      const limit = options?.limit ?? 50;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';

      return withSupabase(
        'list leads',
        async (client) => {
          let query = client.from('leads').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.source) query = query.eq('source', options.source);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeLead) ?? [] };
        },
        () => {
          let rows = memory.leads;
          if (options?.status) rows = rows.filter((lead) => lead.status === options.status);
          if (options?.source) rows = rows.filter((lead) => lead.source === options.source);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    count: async (options?: {
      status?: LeadStatus;
      source?: string;
      createdAfter?: Date;
      createdBefore?: Date;
    }): Promise<number> =>
      withSupabase(
        'count leads',
        async (client) => {
          let query = client.from('leads').select('id', { count: 'exact', head: true });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.source) query = query.eq('source', options.source);
          if (options?.createdAfter) query = query.gte('created_at', options.createdAfter.toISOString());
          if (options?.createdBefore) query = query.lte('created_at', options.createdBefore.toISOString());
          const result = await query;
          return { data: result.count ?? 0, error: result.error };
        },
        () => {
          let rows = memory.leads;
          if (options?.status) rows = rows.filter((lead) => lead.status === options.status);
          if (options?.source) rows = rows.filter((lead) => lead.source === options.source);
          if (options?.createdAfter) rows = rows.filter((lead) => lead.createdAt >= options.createdAfter!);
          if (options?.createdBefore) rows = rows.filter((lead) => lead.createdAt <= options.createdBefore!);
          return rows.length;
        }
      ),

    getById: async (leadId: string): Promise<Lead | null> =>
      withSupabase(
        'get lead by id',
        async (client) => {
          const result = await client.from('leads').select('*').eq('id', leadId).maybeSingle();
          return { ...result, data: result.data ? normalizeLead(result.data) : null };
        },
        () => clone(memory.leads.find((lead) => lead.id === leadId) || null)
      ),

    getByEmail: async (email: string): Promise<Lead | null> =>
      withSupabase(
        'get lead by email',
        async (client) => {
          const result = await client.from('leads').select('*').eq('email', email).maybeSingle();
          return { ...result, data: result.data ? normalizeLead(result.data) : null };
        },
        () => clone(memory.leads.find((lead) => lead.email.toLowerCase() === email.toLowerCase()) || null)
      ),

    create: async (data: any): Promise<Lead> =>
      withSupabase(
        'create lead',
        async (client) => {
          const result = await client.from('leads').insert(leadPayload(data)).select('*').single();
          return { ...result, data: result.data ? normalizeLead(result.data) : null };
        },
        () => {
          const createdAt = new Date();
          const lead = normalizeLead({
            ...leadPayload(data),
            id: id('lead'),
            created_at: createdAt.toISOString(),
            updated_at: createdAt.toISOString(),
          });
          memory.leads.push(lead);
          return clone(lead);
        }
      ),

    update: async (leadId: string, data: any): Promise<Lead | null> =>
      withSupabase(
        'update lead',
        async (client) => {
          const result = await client.from('leads').update(leadPayload(data)).eq('id', leadId).select('*').maybeSingle();
          return { ...result, data: result.data ? normalizeLead(result.data) : null };
        },
        () => {
          const index = memory.leads.findIndex((lead) => lead.id === leadId);
          if (index === -1) return null;
          memory.leads[index] = normalizeLead({
            ...memory.leads[index],
            ...leadPayload(data),
            updated_at: now(),
          });
          return clone(memory.leads[index]);
        }
      ),

    updateStatus: async (leadId: string, status: LeadStatus): Promise<Lead | null> => db.leads.update(leadId, { status }),

    delete: async (leadId: string): Promise<boolean> =>
      withSupabase(
        'delete lead',
        async (client) => {
          const result = await client.from('leads').delete().eq('id', leadId).select('id');
          return { ...result, data: true };
        },
        () => {
          const index = memory.leads.findIndex((lead) => lead.id === leadId);
          if (index === -1) return false;
          memory.leads.splice(index, 1);
          return true;
        }
      ),

    assertSalesChannelSchemaReady: async (): Promise<void> => {
      await withSupabase(
        'check leads sales channel schema',
        async (client) => {
          const result = await client
            .from('leads')
            .select(`id,${SALES_CHANNEL_REQUIRED_LEAD_COLUMNS.join(',')}`)
            .limit(1);
          return { data: result.error ? null : true, error: result.error };
        },
        () => true
      );
    },
  },

  emailSequences: {
    list: async (): Promise<EmailSequence[]> =>
      withSupabase(
        'list email sequences',
        async (client) => {
          const result = await client.from('email_sequences').select('*').eq('is_active', true).order('trigger_score_min');
          return { ...result, data: result.data ?? [] };
        },
        () => {
          seedSequences();
          return clone(memory.emailSequences.filter((sequence) => sequence.is_active !== false));
        }
      ),

    getById: async (sequenceId: string): Promise<EmailSequence | null> =>
      withSupabase(
        'get email sequence',
        async (client) => {
          const result = await client.from('email_sequences').select('*').eq('id', sequenceId).maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => {
          seedSequences();
          return clone(memory.emailSequences.find((sequence) => sequence.id === sequenceId) || null);
        }
      ),

    getByScoreAndIndustry: async (score = 0, industry?: string): Promise<EmailSequence[]> => {
      const sequences = await db.emailSequences.list();
      const normalizedIndustry = industry?.toLowerCase();
      return sequences.filter((sequence) => {
        const min = sequence.trigger_score_min ?? 0;
        const max = sequence.trigger_score_max ?? 10;
        const industries = sequence.trigger_industries?.map((item) => item.toLowerCase()) || ['all'];
        const industryMatches = industries.includes('all') || (normalizedIndustry ? industries.includes(normalizedIndustry) : true);
        return score >= min && score <= max && industryMatches;
      });
    },
  },

  emailLogs: {
    list: async (limit = 100): Promise<EmailLog[]> =>
      withSupabase(
        'list email logs',
        async (client) => {
          const result = await client.from('email_logs').select('*').order('sent_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.emailLogs, 'sent_at', 'desc').slice(0, limit))
      ),

    getByLead: async (leadId: string): Promise<EmailLog[]> =>
      withSupabase(
        'get email logs by lead',
        async (client) => {
          let query = client.from('email_logs').select('*').order('sent_at', { ascending: false });
          if (leadId !== 'all') query = query.eq('lead_id', leadId);
          const result = await query;
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(leadId === 'all' ? memory.emailLogs : memory.emailLogs.filter((log) => log.lead_id === leadId), 'sent_at', 'desc'))
      ),

    getByProviderMessageId: async (providerMessageId: string): Promise<EmailLog | null> =>
      withSupabase(
        'get email log by provider message id',
        async (client) => {
          const result = await client
            .from('email_logs')
            .select('*')
            .eq('provider_message_id', providerMessageId)
            .order('sent_at', { ascending: false })
            .limit(1)
            .maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => clone(memory.emailLogs.find((log) => log.provider_message_id === providerMessageId) || null)
      ),

    create: async (data: Partial<EmailLog>): Promise<EmailLog> =>
      withSupabase(
        'create email log',
        async (client) => {
          const result = await client.from('email_logs').insert(stripUndefined(data)).select('*').single();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const log = {
            id: id('email'),
            lead_id: data.lead_id || '',
            sequence_id: data.sequence_id,
            outbound_email_id: data.outbound_email_id,
            variant_id: data.variant_id,
            step_number: data.step_number ?? 0,
            subject: data.subject || '',
            body: data.body,
            status: data.status || 'sent',
            provider_message_id: data.provider_message_id,
            sent_at: data.sent_at || now(),
            metadata: data.metadata || {},
            created_at: data.created_at || now(),
          };
          memory.emailLogs.push(log);
          return clone(log);
        }
      ),

    markOpened: async (logId: string): Promise<EmailLog | null> => db.emailLogs.updateStatus(logId, 'opened', { opened_at: now() }),

    markClicked: async (logId: string): Promise<EmailLog | null> => db.emailLogs.updateStatus(logId, 'clicked', { clicked_at: now() }),

    updateStatus: async (logId: string, status: string, data?: Partial<EmailLog>): Promise<EmailLog | null> =>
      withSupabase(
        'update email log',
        async (client) => {
          const result = await client.from('email_logs').update(stripUndefined({ ...data, status })).eq('id', logId).select('*').maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const index = memory.emailLogs.findIndex((log) => log.id === logId);
          if (index === -1) return null;
          memory.emailLogs[index] = { ...memory.emailLogs[index], ...data, status };
          return clone(memory.emailLogs[index]);
        }
      ),
  },

  meetings: {
    getAll: async (): Promise<Meeting[]> => db.meetings.list(1000),

    list: async (limit = 100): Promise<Meeting[]> =>
      withSupabase(
        'list meetings',
        async (client) => {
          const result = await client.from('meetings').select('*').order('scheduled_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.meetings, 'scheduled_at', 'desc').slice(0, limit))
      ),

    getById: async (meetingId: string): Promise<Meeting | null> =>
      withSupabase(
        'get meeting',
        async (client) => {
          const result = await client.from('meetings').select('*').eq('id', meetingId).maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => clone(memory.meetings.find((meeting) => meeting.id === meetingId) || null)
      ),

    getByLead: async (leadId: string): Promise<Meeting[]> =>
      withSupabase(
        'get meetings by lead',
        async (client) => {
          const result = await client.from('meetings').select('*').eq('lead_id', leadId).order('scheduled_at', { ascending: false });
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.meetings.filter((meeting) => meeting.lead_id === leadId), 'scheduled_at', 'desc'))
      ),

    create: async (data: Partial<Meeting>): Promise<Meeting> =>
      withSupabase(
        'create meeting',
        async (client) => {
          const result = await client.from('meetings').insert(stripUndefined(data)).select('*').single();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const meeting: Meeting = {
            id: id('meeting'),
            lead_id: data.lead_id || '',
            type: data.type || 'strategy_call',
            scheduled_at: data.scheduled_at || now(),
            duration: data.duration ?? 30,
            status: data.status || 'scheduled',
            meeting_link: data.meeting_link,
            recording_url: data.recording_url,
            transcript: data.transcript,
            ai_notes: data.ai_notes,
            ai_agent_status: data.ai_agent_status,
            ai_prep_packet: data.ai_prep_packet,
            ai_meeting_intelligence: data.ai_meeting_intelligence,
            ai_agent_summary: data.ai_agent_summary,
            ai_agent_processed_at: data.ai_agent_processed_at,
            ai_quote_context: data.ai_quote_context,
            transcript_source: data.transcript_source,
            notes: data.notes,
            created_at: now(),
            updated_at: now(),
          };
          memory.meetings.push(meeting);
          return clone(meeting);
        }
      ),

    update: async (meetingId: string, data: Partial<Meeting>): Promise<Meeting | null> =>
      withSupabase(
        'update meeting',
        async (client) => {
          const result = await client.from('meetings').update(stripUndefined(data)).eq('id', meetingId).select('*').maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const index = memory.meetings.findIndex((meeting) => meeting.id === meetingId);
          if (index === -1) return null;
          memory.meetings[index] = { ...memory.meetings[index], ...data, updated_at: now() };
          return clone(memory.meetings[index]);
        }
      ),

    delete: async (meetingId: string): Promise<boolean> =>
      withSupabase(
        'delete meeting',
        async (client) => {
          const result = await client.from('meetings').delete().eq('id', meetingId).select('id');
          return { ...result, data: true };
        },
        () => {
          const index = memory.meetings.findIndex((meeting) => meeting.id === meetingId);
          if (index === -1) return false;
          memory.meetings.splice(index, 1);
          return true;
        }
      ),
  },

  quotes: {
    getAll: async (): Promise<Quote[]> => db.quotes.list(1000),

    list: async (limit = 100): Promise<Quote[]> =>
      withSupabase(
        'list quotes',
        async (client) => {
          const result = await client.from('quotes').select('*').order('created_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data?.map(normalizeQuote) ?? [] };
        },
        () => clone(sortRows(memory.quotes, 'created_at', 'desc').slice(0, limit))
      ),

    getById: async (quoteId: string): Promise<Quote | null> =>
      withSupabase(
        'get quote',
        async (client) => {
          const result = await client.from('quotes').select('*').eq('id', quoteId).maybeSingle();
          return { ...result, data: result.data ? normalizeQuote(result.data) : null };
        },
        () => clone(memory.quotes.find((quote) => quote.id === quoteId) || null)
      ),

    getByLead: async (leadId: string): Promise<Quote[]> => db.quotes.getByLeadId(leadId),

    getByLeadId: async (leadId: string): Promise<Quote[]> =>
      withSupabase(
        'get quotes by lead',
        async (client) => {
          const result = await client.from('quotes').select('*').eq('lead_id', leadId).order('created_at', { ascending: false });
          return { ...result, data: result.data?.map(normalizeQuote) ?? [] };
        },
        () => clone(sortRows(memory.quotes.filter((quote) => quote.lead_id === leadId), 'created_at', 'desc'))
      ),

    getByApprovalStatus: async (status: string): Promise<Quote[]> =>
      withSupabase(
        'get quotes by approval status',
        async (client) => {
          const result = await client.from('quotes').select('*').or(`approval_status.eq.${status},status.eq.${status}`).order('created_at', { ascending: false });
          return { ...result, data: result.data?.map(normalizeQuote) ?? [] };
        },
        () => clone(memory.quotes.filter((quote) => quote.approval_status === status || quote.status === status))
      ),

    create: async (data: Partial<Quote>): Promise<Quote> =>
      withSupabase(
        'create quote',
        async (client) => {
          const result = await client.from('quotes').insert(quotePayload(data)).select('*').single();
          return { ...result, data: result.data ? normalizeQuote(result.data) : null };
        },
        () => {
          const createdAt = new Date();
          const quote = normalizeQuote({
            ...quotePayload(data),
            id: id('quote'),
            created_at: createdAt.toISOString(),
            updated_at: createdAt.toISOString(),
          });
          memory.quotes.push(quote);
          return clone(quote);
        }
      ),

    update: async (quoteId: string, data: Partial<Quote>): Promise<Quote | null> =>
      withSupabase(
        'update quote',
        async (client) => {
          const result = await client.from('quotes').update(quotePayload(data)).eq('id', quoteId).select('*').maybeSingle();
          return { ...result, data: result.data ? normalizeQuote(result.data) : null };
        },
        () => {
          const index = memory.quotes.findIndex((quote) => quote.id === quoteId);
          if (index === -1) return null;
          memory.quotes[index] = normalizeQuote({ ...memory.quotes[index], ...quotePayload(data), updated_at: now() });
          return clone(memory.quotes[index]);
        }
      ),

    approveAndSend: async (quoteId: string, adminNotes?: string): Promise<Quote | null> =>
      db.quotes.update(quoteId, {
        status: 'sent',
        approval_status: 'approved',
        approved_at: now(),
        sent_at: now(),
        admin_notes: adminNotes,
      }),

    delete: async (quoteId: string): Promise<boolean> =>
      withSupabase(
        'delete quote',
        async (client) => {
          const result = await client.from('quotes').delete().eq('id', quoteId).select('id');
          return { ...result, data: true };
        },
        () => {
          const index = memory.quotes.findIndex((quote) => quote.id === quoteId);
          if (index === -1) return false;
          memory.quotes.splice(index, 1);
          return true;
        }
      ),
  },

  contracts: {
    getAll: async (): Promise<Contract[]> =>
      withSupabase(
        'list contracts',
        async (client) => {
          const result = await client.from('contracts').select('*').order('created_at', { ascending: false });
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.contracts, 'created_at', 'desc'))
      ),

    getById: async (contractId: string): Promise<Contract | null> =>
      withSupabase(
        'get contract',
        async (client) => {
          const result = await client.from('contracts').select('*').eq('id', contractId).maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => clone(memory.contracts.find((contract) => contract.id === contractId) || null)
      ),

    getByLeadId: async (leadId: string): Promise<Contract[]> =>
      withSupabase(
        'get contracts by lead',
        async (client) => {
          const result = await client.from('contracts').select('*').eq('lead_id', leadId).order('created_at', { ascending: false });
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.contracts.filter((contract) => contract.lead_id === leadId), 'created_at', 'desc'))
      ),

    create: async (data: Omit<Contract, 'id'>): Promise<Contract> =>
      withSupabase(
        'create contract',
        async (client) => {
          const result = await client.from('contracts').insert(stripUndefined(data)).select('*').single();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const contract = { id: id('contract'), status: data.status || 'draft', ...data, created_at: now(), updated_at: now() };
          memory.contracts.push(contract);
          return clone(contract);
        }
      ),

    update: async (contractId: string, data: Partial<Contract>): Promise<Contract | null> =>
      withSupabase(
        'update contract',
        async (client) => {
          const result = await client.from('contracts').update(stripUndefined(data)).eq('id', contractId).select('*').maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const index = memory.contracts.findIndex((contract) => contract.id === contractId);
          if (index === -1) return null;
          memory.contracts[index] = { ...memory.contracts[index], ...data, updated_at: now() };
          return clone(memory.contracts[index]);
        }
      ),

    delete: async (contractId: string): Promise<boolean> =>
      withSupabase(
        'delete contract',
        async (client) => {
          const result = await client.from('contracts').delete().eq('id', contractId).select('id');
          return { ...result, data: true };
        },
        () => {
          const index = memory.contracts.findIndex((contract) => contract.id === contractId);
          if (index === -1) return false;
          memory.contracts.splice(index, 1);
          return true;
        }
      ),
  },

  analyticsEvents: {
    getAll: async (limit = 100, offset = 0): Promise<AnalyticsEvent[]> =>
      withSupabase(
        'list analytics events',
        async (client) => {
          const result = await client.from('analytics_events').select('*').order('created_at', { ascending: false }).range(offset, offset + limit - 1);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.analyticsEvents, 'created_at', 'desc').slice(offset, offset + limit))
      ),

    getByEventType: async (eventType: string, limit = 100): Promise<AnalyticsEvent[]> =>
      withSupabase(
        'get analytics by event type',
        async (client) => {
          const result = await client.from('analytics_events').select('*').eq('event_type', eventType).order('created_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(memory.analyticsEvents.filter((event) => event.event_type === eventType).slice(0, limit))
      ),

    getByPage: async (page: string, limit = 100): Promise<AnalyticsEvent[]> =>
      withSupabase(
        'get analytics by page',
        async (client) => {
          const result = await client.from('analytics_events').select('*').eq('page', page).order('created_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(memory.analyticsEvents.filter((event) => event.page === page).slice(0, limit))
      ),

    create: async (data: Partial<AnalyticsEvent>): Promise<AnalyticsEvent> =>
      withSupabase(
        'create analytics event',
        async (client) => {
          const result = await client.from('analytics_events').insert(stripUndefined(analyticsEventPayload(data))).select('*').single();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const payload = analyticsEventPayload(data);
          const event = {
            id: id('event'),
            event_name: payload.event_name || 'unknown',
            event_type: payload.event_type || 'page_view',
            page: payload.page,
            data: payload.data,
            user_agent: payload.user_agent,
            referrer: payload.referrer,
            ip_address: payload.ip_address,
            session_id: payload.session_id,
            created_at: payload.created_at || now(),
          };
          memory.analyticsEvents.push(event);
          return clone(event);
        }
      ),

    getMetrics: async (timeRange: string): Promise<any> => {
      const rangeStart = new Date();
      if (timeRange === 'day') rangeStart.setDate(rangeStart.getDate() - 1);
      else if (timeRange === 'month') rangeStart.setMonth(rangeStart.getMonth() - 1);
      else rangeStart.setDate(rangeStart.getDate() - 7);

      const [events, leads, emailLogs, meetings, quotes] = await Promise.all([
        db.analyticsEvents.getAll(10000),
        db.leads.list({ limit: 10000 }),
        db.emailLogs.list(10000),
        db.meetings.list(10000),
        db.quotes.list(10000),
      ]);

      const recentEvents = events.filter((event) => parseDate(event.created_at) >= rangeStart);
      const recentLeads = leads.filter((lead) => lead.createdAt >= rangeStart);
      const recentEmailLogs = emailLogs.filter((log) => parseDate(log.sent_at || log.created_at) >= rangeStart);

      const countEvent = (type: string) => recentEvents.filter((event) => event.event_type === type || event.event_name === type).length;
      const emailsOpened = recentEmailLogs.filter((log) => log.opened_at || log.status === 'opened' || log.status === 'clicked').length;
      const emailsClicked = recentEmailLogs.filter((log) => log.clicked_at || log.status === 'clicked').length;
      const emailsSent = recentEmailLogs.length;

      return {
        totalEvents: recentEvents.length,
        pageViews: countEvent('page_view'),
        buttonClicks: countEvent('button_click'),
        linkClicks: countEvent('link_click'),
        formSubmissions: countEvent('form_submit'),
        uniqueVisitors: new Set(recentEvents.map((event) => event.session_id).filter(Boolean)).size,
        avgTimeOnPage: 0,
        avgDuration: 0,
        uniquePages: new Set(recentEvents.map((event) => event.page).filter(Boolean)).size,
        totalLeads: leads.length,
        newLeads: recentLeads.length,
        qualifiedLeads: leads.filter((lead) => (lead.score ?? 0) >= 5).length,
        hotLeads: leads.filter((lead) => (lead.score ?? 0) >= 8).length,
        emailsSent,
        emailsOpened,
        emailsClicked,
        openRate: emailsSent ? Math.round((emailsOpened / emailsSent) * 1000) / 10 : 0,
        clickRate: emailsSent ? Math.round((emailsClicked / emailsSent) * 1000) / 10 : 0,
        meetingsBooked: meetings.filter((meeting) => meeting.status === 'scheduled' || meeting.status === 'completed').length,
        quotesSent: quotes.filter((quote) => ['sent', 'viewed', 'approved'].includes(quote.status)).length,
        conversionRate: leads.length ? Math.round((leads.filter((lead) => ['customer', 'signed', 'converted'].includes(lead.status)).length / leads.length) * 1000) / 10 : 0,
        costPerLead: 0,
        skrappCredits: 0,
        resendCredits: 0,
      };
    },
  },

  followUpTasks: {
    list: async (options?: {
      status?: FollowUpTaskStatus;
      leadId?: string;
      dueBefore?: Date | string;
      dueAfter?: Date | string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<FollowUpTask[]> => {
      const limit = options?.limit ?? 100;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'due_at';
      const orderDirection = options?.orderDirection || 'asc';
      const dueBefore = options?.dueBefore ? parseDate(options.dueBefore).toISOString() : undefined;
      const dueAfter = options?.dueAfter ? parseDate(options.dueAfter).toISOString() : undefined;

      return withSupabase(
        'list follow-up tasks',
        async (client) => {
          let query = client.from('follow_up_tasks').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.leadId) query = query.eq('lead_id', options.leadId);
          if (dueBefore) query = query.lte('due_at', dueBefore);
          if (dueAfter) query = query.gte('due_at', dueAfter);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeFollowUpTask) ?? [] };
        },
        () => {
          let rows = memory.followUpTasks;
          if (options?.status) rows = rows.filter((task) => task.status === options.status);
          if (options?.leadId) rows = rows.filter((task) => task.lead_id === options.leadId);
          if (dueBefore) rows = rows.filter((task) => parseDate(task.due_at) <= parseDate(dueBefore));
          if (dueAfter) rows = rows.filter((task) => parseDate(task.due_at) >= parseDate(dueAfter));
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    listDue: async (limit = 100, dueBefore: Date | string = new Date()): Promise<FollowUpTask[]> =>
      db.followUpTasks.list({
        status: 'pending',
        dueBefore,
        limit,
        orderBy: 'due_at',
        orderDirection: 'asc',
      }),

    getById: async (taskId: string): Promise<FollowUpTask | null> =>
      withSupabase(
        'get follow-up task',
        async (client) => {
          const result = await client.from('follow_up_tasks').select('*').eq('id', taskId).maybeSingle();
          return { ...result, data: result.data ? normalizeFollowUpTask(result.data) : null };
        },
        () => clone(memory.followUpTasks.find((task) => task.id === taskId) || null)
      ),

    create: async (data: Partial<FollowUpTask> & Pick<FollowUpTask, 'lead_id' | 'type' | 'due_at'>): Promise<FollowUpTask> =>
      withSupabase(
        'create follow-up task',
        async (client) => {
          const result = await client
            .from('follow_up_tasks')
            .insert(followUpTaskPayload({ status: 'pending', attempts: 0, ...data }))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeFollowUpTask(result.data) : null };
        },
        () => {
          const createdAt = now();
          const task = normalizeFollowUpTask({
            ...followUpTaskPayload({ status: 'pending', attempts: 0, ...data }),
            id: id('followup_task'),
            created_at: createdAt,
            updated_at: createdAt,
          });
          memory.followUpTasks.push(task);
          return clone(task);
        }
      ),

    update: async (taskId: string, data: Partial<FollowUpTask>): Promise<FollowUpTask | null> =>
      withSupabase(
        'update follow-up task',
        async (client) => {
          const result = await client
            .from('follow_up_tasks')
            .update(followUpTaskPayload(data))
            .eq('id', taskId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeFollowUpTask(result.data) : null };
        },
        () => {
          const index = memory.followUpTasks.findIndex((task) => task.id === taskId);
          if (index === -1) return null;
          memory.followUpTasks[index] = normalizeFollowUpTask({
            ...memory.followUpTasks[index],
            ...followUpTaskPayload(data),
            updated_at: now(),
          });
          return clone(memory.followUpTasks[index]);
        }
      ),

    complete: async (taskId: string, payload?: Record<string, any>): Promise<FollowUpTask | null> => {
      const existing = await db.followUpTasks.getById(taskId);
      return db.followUpTasks.update(taskId, {
        status: 'completed',
        completed_at: now(),
        payload: payload ? { ...(existing?.payload || {}), ...payload } : existing?.payload,
      });
    },

    cancel: async (taskId: string, reason?: string): Promise<FollowUpTask | null> =>
      db.followUpTasks.update(taskId, {
        status: 'cancelled',
        cancelled_at: now(),
        reason,
      }),

    fail: async (taskId: string, error?: string): Promise<FollowUpTask | null> => {
      const existing = await db.followUpTasks.getById(taskId);
      return db.followUpTasks.update(taskId, {
        status: 'failed',
        attempts: (existing?.attempts ?? 0) + 1,
        last_error: error,
      });
    },
  },

  agentTasks: {
    list: async (options?: {
      status?: AgentTaskStatus;
      leadId?: string;
      agentName?: string;
      entityType?: string;
      entityId?: string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<AgentTask[]> => {
      const limit = options?.limit ?? 100;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';

      return withSupabase(
        'list agent tasks',
        async (client) => {
          let query = client.from('agent_tasks').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.leadId) query = query.eq('lead_id', options.leadId);
          if (options?.agentName) query = query.eq('agent_name', options.agentName);
          if (options?.entityType) query = query.eq('entity_type', options.entityType);
          if (options?.entityId) query = query.eq('entity_id', options.entityId);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data ?? [] };
        },
        () => {
          let rows = memory.agentTasks;
          if (options?.status) rows = rows.filter((task) => task.status === options.status);
          if (options?.leadId) rows = rows.filter((task) => task.lead_id === options.leadId);
          if (options?.agentName) rows = rows.filter((task) => task.agent_name === options.agentName);
          if (options?.entityType) rows = rows.filter((task) => task.entity_type === options.entityType);
          if (options?.entityId) rows = rows.filter((task) => task.entity_id === options.entityId);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    getById: async (taskId: string): Promise<AgentTask | null> =>
      withSupabase(
        'get agent task',
        async (client) => {
          const result = await client.from('agent_tasks').select('*').eq('id', taskId).maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => clone(memory.agentTasks.find((task) => task.id === taskId) || null)
      ),

    create: async (
      data: Partial<AgentTask> & Pick<AgentTask, 'agent_name' | 'entity_type' | 'entity_id'>
    ): Promise<AgentTask> =>
      withSupabase(
        'create agent task',
        async (client) => {
          const result = await client
            .from('agent_tasks')
            .insert(stripUndefined({
              status: 'pending',
              ...data,
            }))
            .select('*')
            .single();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const createdAt = now();
          const task: AgentTask = {
            id: id('agent_task'),
            agent_name: data.agent_name,
            entity_type: data.entity_type,
            entity_id: data.entity_id,
            lead_id: data.lead_id,
            status: data.status || 'pending',
            input: data.input,
            output: data.output,
            confidence: data.confidence,
            quality_score: data.quality_score,
            quality_flags: data.quality_flags,
            manager_decision: data.manager_decision,
            next_agent: data.next_agent,
            requires_human_approval: data.requires_human_approval,
            created_by_agent_task_id: data.created_by_agent_task_id,
            error: data.error,
            started_at: data.started_at,
            completed_at: data.completed_at,
            created_at: data.created_at || createdAt,
            updated_at: data.updated_at || createdAt,
          };
          memory.agentTasks.push(task);
          return clone(task);
        }
      ),

    update: async (taskId: string, data: Partial<AgentTask>): Promise<AgentTask | null> =>
      withSupabase(
        'update agent task',
        async (client) => {
          const result = await client
            .from('agent_tasks')
            .update(stripUndefined({ ...data, updated_at: now() }))
            .eq('id', taskId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ?? null };
        },
        () => {
          const index = memory.agentTasks.findIndex((task) => task.id === taskId);
          if (index === -1) return null;
          memory.agentTasks[index] = { ...memory.agentTasks[index], ...stripUndefined(data), updated_at: now() };
          return clone(memory.agentTasks[index]);
        }
      ),

    claimStatus: async (taskId: string, expectedStatus: AgentTaskStatus, data: Partial<AgentTask>): Promise<AgentTask | null> => {
      const fallback = () => {
        const index = memory.agentTasks.findIndex((task) => task.id === taskId);
        if (index === -1) return null;
        if (memory.agentTasks[index].status !== expectedStatus) return null;
        memory.agentTasks[index] = { ...memory.agentTasks[index], ...stripUndefined(data), updated_at: now() };
        return clone(memory.agentTasks[index]);
      };
      const client = await getSupabase();
      if (!client) return fallback();

      try {
        const result = await client
          .from('agent_tasks')
          .update(stripUndefined({ ...data, updated_at: now() }))
          .eq('id', taskId)
          .eq('status', expectedStatus)
          .select('*')
          .maybeSingle();

        if (result.error) {
          throw new Error(`claim agent task status: ${result.error.message || String(result.error)}`);
        }

        return result.data ?? null;
      } catch (error) {
        if (process.env.NODE_ENV !== 'production') {
          console.warn('claim agent task status: falling back to in-memory database', error);
          return fallback();
        }
        if (error instanceof Error) {
          throw error;
        }
        throw new Error(`claim agent task status: ${String(error)}`);
      }
    },

    fail: async (taskId: string, error?: string): Promise<AgentTask | null> =>
      db.agentTasks.update(taskId, {
        status: 'failed',
        error,
      }),
  },

  inboundReadinessTestRuns: {
    list: async (options?: {
      status?: InboundReadinessTestRunStatus;
      mode?: string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<InboundReadinessTestRun[]> => {
      const limit = options?.limit ?? 20;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';

      return withSupabase(
        'list inbound readiness test runs',
        async (client) => {
          let query = client.from('inbound_readiness_test_runs').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.mode) query = query.eq('mode', options.mode);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeInboundReadinessTestRun) ?? [] };
        },
        () => {
          let rows = memory.inboundReadinessTestRuns;
          if (options?.status) rows = rows.filter((run) => run.status === options.status);
          if (options?.mode) rows = rows.filter((run) => run.mode === options.mode);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    getById: async (runId: string): Promise<InboundReadinessTestRun | null> =>
      withSupabase(
        'get inbound readiness test run',
        async (client) => {
          const result = await client.from('inbound_readiness_test_runs').select('*').eq('id', runId).maybeSingle();
          return { ...result, data: result.data ? normalizeInboundReadinessTestRun(result.data) : null };
        },
        () => clone(memory.inboundReadinessTestRuns.find((run) => run.id === runId) || null)
      ),

    create: async (data: Partial<InboundReadinessTestRun> & Pick<InboundReadinessTestRun, 'test_run_id' | 'mode'>): Promise<InboundReadinessTestRun> =>
      withSupabase(
        'create inbound readiness test run',
        async (client) => {
          const result = await client
            .from('inbound_readiness_test_runs')
            .insert(stripUndefined({
              status: 'running',
              steps: [],
              summary: {},
              artifacts: {},
              safety: {},
              started_at: now(),
              ...data,
            }))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeInboundReadinessTestRun(result.data) : null };
        },
        () => {
          const createdAt = now();
          const run = normalizeInboundReadinessTestRun({
            id: id('readiness_run'),
            status: 'running',
            steps: [],
            summary: {},
            artifacts: {},
            safety: {},
            started_at: createdAt,
            created_at: createdAt,
            updated_at: createdAt,
            ...stripUndefined(data),
          });
          memory.inboundReadinessTestRuns.push(run);
          return clone(run);
        }
      ),

    update: async (runId: string, data: Partial<InboundReadinessTestRun>): Promise<InboundReadinessTestRun | null> =>
      withSupabase(
        'update inbound readiness test run',
        async (client) => {
          const result = await client
            .from('inbound_readiness_test_runs')
            .update(stripUndefined({ ...data, updated_at: now() }))
            .eq('id', runId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeInboundReadinessTestRun(result.data) : null };
        },
        () => {
          const index = memory.inboundReadinessTestRuns.findIndex((run) => run.id === runId);
          if (index === -1) return null;
          memory.inboundReadinessTestRuns[index] = normalizeInboundReadinessTestRun({
            ...memory.inboundReadinessTestRuns[index],
            ...stripUndefined(data),
            updated_at: now(),
          });
          return clone(memory.inboundReadinessTestRuns[index]);
        }
      ),
  },

  outboundCampaigns: {
    list: async (options?: {
      status?: OutboundCampaignStatus;
      approvalStatus?: OutboundCampaignApprovalStatus;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<OutboundCampaign[]> => {
      const limit = options?.limit ?? 100;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';

      return withSupabase(
        'list outbound campaigns',
        async (client) => {
          let query = client.from('outbound_campaigns').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.status) query = query.eq('status', options.status);
          if (options?.approvalStatus) query = query.eq('approval_status', options.approvalStatus);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeOutboundCampaign) ?? [] };
        },
        () => {
          let rows = memory.outboundCampaigns;
          if (options?.status) rows = rows.filter((campaign) => campaign.status === options.status);
          if (options?.approvalStatus) rows = rows.filter((campaign) => campaign.approval_status === options.approvalStatus);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    getById: async (campaignId: string): Promise<OutboundCampaign | null> =>
      withSupabase(
        'get outbound campaign',
        async (client) => {
          const result = await client.from('outbound_campaigns').select('*').eq('id', campaignId).maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundCampaign(result.data) : null };
        },
        () => clone(memory.outboundCampaigns.find((campaign) => campaign.id === campaignId) || null)
      ),

    create: async (data: Partial<OutboundCampaign> & Pick<OutboundCampaign, 'name'>): Promise<OutboundCampaign> =>
      withSupabase(
        'create outbound campaign',
        async (client) => {
          const result = await client
            .from('outbound_campaigns')
            .insert(outboundCampaignPayload(data))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutboundCampaign(result.data) : null };
        },
        () => {
          const createdAt = now();
          const campaign = normalizeOutboundCampaign({
            id: id('outbound_campaign'),
            created_at: createdAt,
            updated_at: createdAt,
            ...outboundCampaignPayload(data),
          });
          memory.outboundCampaigns.push(campaign);
          return clone(campaign);
        }
      ),

    update: async (campaignId: string, data: Partial<OutboundCampaign>): Promise<OutboundCampaign | null> =>
      withSupabase(
        'update outbound campaign',
        async (client) => {
          const result = await client
            .from('outbound_campaigns')
            .update(stripUndefined({ ...outboundCampaignPayload(data), updated_at: now() }))
            .eq('id', campaignId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundCampaign(result.data) : null };
        },
        () => {
          const index = memory.outboundCampaigns.findIndex((campaign) => campaign.id === campaignId);
          if (index === -1) return null;
          memory.outboundCampaigns[index] = normalizeOutboundCampaign({
            ...memory.outboundCampaigns[index],
            ...outboundCampaignPayload(data),
            updated_at: now(),
          });
          return clone(memory.outboundCampaigns[index]);
        }
      ),
  },

  outboundProspects: {
    list: async (options?: {
      campaignId?: string;
      status?: OutboundProspectStatus;
      email?: string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<OutboundProspect[]> => {
      const limit = options?.limit ?? 250;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';
      const email = options?.email?.toLowerCase();

      return withSupabase(
        'list outbound prospects',
        async (client) => {
          let query = client.from('outbound_prospects').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.campaignId) query = query.eq('campaign_id', options.campaignId);
          if (options?.status) query = query.eq('status', options.status);
          if (email) query = query.eq('email', email);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeOutboundProspect) ?? [] };
        },
        () => {
          let rows = memory.outboundProspects;
          if (options?.campaignId) rows = rows.filter((prospect) => prospect.campaign_id === options.campaignId);
          if (options?.status) rows = rows.filter((prospect) => prospect.status === options.status);
          if (email) rows = rows.filter((prospect) => prospect.email.toLowerCase() === email);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    getById: async (prospectId: string): Promise<OutboundProspect | null> =>
      withSupabase(
        'get outbound prospect',
        async (client) => {
          const result = await client.from('outbound_prospects').select('*').eq('id', prospectId).maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundProspect(result.data) : null };
        },
        () => clone(memory.outboundProspects.find((prospect) => prospect.id === prospectId) || null)
      ),

    create: async (data: Partial<OutboundProspect> & Pick<OutboundProspect, 'email'>): Promise<OutboundProspect> =>
      withSupabase(
        'create outbound prospect',
        async (client) => {
          const result = await client
            .from('outbound_prospects')
            .insert(outboundProspectPayload({ ...data, email: data.email.toLowerCase() }))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutboundProspect(result.data) : null };
        },
        () => {
          const createdAt = now();
          const prospect = normalizeOutboundProspect({
            id: id('outbound_prospect'),
            created_at: createdAt,
            updated_at: createdAt,
            ...outboundProspectPayload({ ...data, email: data.email.toLowerCase() }),
          });
          memory.outboundProspects.push(prospect);
          return clone(prospect);
        }
      ),

    update: async (prospectId: string, data: Partial<OutboundProspect>): Promise<OutboundProspect | null> =>
      withSupabase(
        'update outbound prospect',
        async (client) => {
          const result = await client
            .from('outbound_prospects')
            .update(stripUndefined({
              ...outboundProspectPayload(data.email ? { ...data, email: data.email.toLowerCase() } : data),
              updated_at: now(),
            }))
            .eq('id', prospectId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundProspect(result.data) : null };
        },
        () => {
          const index = memory.outboundProspects.findIndex((prospect) => prospect.id === prospectId);
          if (index === -1) return null;
          memory.outboundProspects[index] = normalizeOutboundProspect({
            ...memory.outboundProspects[index],
            ...outboundProspectPayload(data.email ? { ...data, email: data.email.toLowerCase() } : data),
            updated_at: now(),
          });
          return clone(memory.outboundProspects[index]);
        }
      ),
  },

  outreachVariants: {
    createOrGet: async (data: Partial<OutreachVariant> & Pick<OutreachVariant, 'variant_key' | 'agent_name'>): Promise<OutreachVariant> =>
      withSupabase(
        'create or get outreach variant',
        async (client) => {
          const existing = await client.from('outreach_variants').select('*').eq('variant_key', data.variant_key).maybeSingle();
          if (existing.error) return existing;
          if (existing.data) return { ...existing, data: normalizeOutreachVariant(existing.data) };

          const result = await client
            .from('outreach_variants')
            .insert(outreachVariantPayload({
              ...data,
              active: data.active ?? true,
              risk_level: data.risk_level ?? 'normal',
              metadata: data.metadata ?? {},
            }))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutreachVariant(result.data) : null };
        },
        () => {
          const existing = memory.outreachVariants.find((variant) => variant.variant_key === data.variant_key);
          if (existing) return clone(existing);

          const createdAt = now();
          const variant = normalizeOutreachVariant({
            id: id('outreach_variant'),
            created_at: createdAt,
            updated_at: createdAt,
            ...outreachVariantPayload(data),
            active: data.active ?? true,
            risk_level: data.risk_level ?? 'normal',
            metadata: data.metadata ?? {},
          });
          memory.outreachVariants.push(variant);
          return clone(variant);
        }
      ),
  },

  outboundEmailEvents: {
    recordEvent: async (data: Partial<OutboundEmailEvent> & Pick<OutboundEmailEvent, 'event_fingerprint' | 'event_type'>): Promise<OutboundEmailEvent> =>
      withSupabase(
        'record outbound email event',
        async (client) => {
          const payload = outboundEmailEventPayload({
            ...data,
            received_at: data.received_at ?? now(),
            raw_payload: data.raw_payload ?? {},
          });
          const result = await client
            .from('outbound_email_events')
            .upsert(payload, { onConflict: 'event_fingerprint' })
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutboundEmailEvent(result.data) : null };
        },
        () => {
          const existingIndex = memory.outboundEmailEvents.findIndex((event) => event.event_fingerprint === data.event_fingerprint);
          if (existingIndex !== -1) return clone(memory.outboundEmailEvents[existingIndex]);

          const createdAt = now();
          const event = normalizeOutboundEmailEvent({
            id: id('outbound_email_event'),
            created_at: createdAt,
            ...outboundEmailEventPayload(data),
            received_at: data.received_at ?? createdAt,
            raw_payload: data.raw_payload ?? {},
          });
          memory.outboundEmailEvents.push(event);
          return clone(event);
        }
      ),

    list: async (options?: {
      outboundEmailId?: string;
      providerMessageId?: string;
      eventType?: string;
      variantId?: string;
      since?: Date | string;
      until?: Date | string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<OutboundEmailEvent[]> => {
      const limit = options?.limit ?? 250;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';
      const since = options?.since ? parseDate(options.since).toISOString() : undefined;
      const until = options?.until ? parseDate(options.until).toISOString() : undefined;

      return withSupabase(
        'list outbound email events',
        async (client) => {
          let query = client.from('outbound_email_events').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.outboundEmailId) query = query.eq('outbound_email_id', options.outboundEmailId);
          if (options?.providerMessageId) query = query.eq('provider_message_id', options.providerMessageId);
          if (options?.eventType) query = query.eq('event_type', options.eventType);
          if (options?.variantId) query = query.eq('variant_id', options.variantId);
          if (since) query = query.gte('event_time', since);
          if (until) query = query.lte('event_time', until);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeOutboundEmailEvent) ?? [] };
        },
        () => {
          let rows = memory.outboundEmailEvents;
          if (options?.outboundEmailId) rows = rows.filter((event) => event.outbound_email_id === options.outboundEmailId);
          if (options?.providerMessageId) rows = rows.filter((event) => event.provider_message_id === options.providerMessageId);
          if (options?.eventType) rows = rows.filter((event) => event.event_type === options.eventType);
          if (options?.variantId) rows = rows.filter((event) => event.variant_id === options.variantId);
          if (since) rows = rows.filter((event) => parseDate(event.event_time || event.received_at || event.created_at) >= parseDate(since));
          if (until) rows = rows.filter((event) => parseDate(event.event_time || event.received_at || event.created_at) <= parseDate(until));
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },
  },

  outboundEmails: {
    list: async (options?: {
      campaignId?: string;
      prospectId?: string;
      leadId?: string;
      agentTaskId?: string;
      providerMessageId?: string;
      status?: OutboundEmailStatus;
      sentAfter?: Date | string;
      sentBefore?: Date | string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<OutboundEmail[]> => {
      const limit = options?.limit ?? 250;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';
      const sentAfter = options?.sentAfter ? parseDate(options.sentAfter).toISOString() : undefined;
      const sentBefore = options?.sentBefore ? parseDate(options.sentBefore).toISOString() : undefined;

      return withSupabase(
        'list outbound emails',
        async (client) => {
          let query = client.from('outbound_emails').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.campaignId) query = query.eq('campaign_id', options.campaignId);
          if (options?.prospectId) query = query.eq('prospect_id', options.prospectId);
          if (options?.leadId) query = query.eq('lead_id', options.leadId);
          if (options?.agentTaskId) query = query.eq('agent_task_id', options.agentTaskId);
          if (options?.providerMessageId) query = query.eq('provider_message_id', options.providerMessageId);
          if (options?.status) query = query.eq('status', options.status);
          if (sentAfter) query = query.gte('sent_at', sentAfter);
          if (sentBefore) query = query.lte('sent_at', sentBefore);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeOutboundEmail) ?? [] };
        },
        () => {
          let rows = memory.outboundEmails;
          if (options?.campaignId) rows = rows.filter((email) => email.campaign_id === options.campaignId);
          if (options?.prospectId) rows = rows.filter((email) => email.prospect_id === options.prospectId);
          if (options?.leadId) rows = rows.filter((email) => email.lead_id === options.leadId);
          if (options?.agentTaskId) rows = rows.filter((email) => email.agent_task_id === options.agentTaskId);
          if (options?.providerMessageId) rows = rows.filter((email) => email.provider_message_id === options.providerMessageId);
          if (options?.status) rows = rows.filter((email) => email.status === options.status);
          if (sentAfter) rows = rows.filter((email) => email.sent_at && parseDate(email.sent_at) >= parseDate(sentAfter));
          if (sentBefore) rows = rows.filter((email) => email.sent_at && parseDate(email.sent_at) <= parseDate(sentBefore));
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    getByProviderMessageId: async (providerMessageId: string): Promise<OutboundEmail | null> => {
      const matches = await db.outboundEmails.list({ providerMessageId, limit: 1 });
      return matches[0] || null;
    },

    create: async (data: Partial<OutboundEmail> & Pick<OutboundEmail, 'subject' | 'body'>): Promise<OutboundEmail> =>
      withSupabase(
        'create outbound email',
        async (client) => {
          const result = await client
            .from('outbound_emails')
            .insert(outboundEmailPayload(data))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutboundEmail(result.data) : null };
        },
        () => {
          const createdAt = now();
          const email = normalizeOutboundEmail({
            id: id('outbound_email'),
            created_at: createdAt,
            updated_at: createdAt,
            ...outboundEmailPayload(data),
          });
          memory.outboundEmails.push(email);
          return clone(email);
        }
      ),

    update: async (emailId: string, data: Partial<OutboundEmail>): Promise<OutboundEmail | null> =>
      withSupabase(
        'update outbound email',
        async (client) => {
          const result = await client
            .from('outbound_emails')
            .update(stripUndefined({ ...outboundEmailPayload(data), updated_at: now() }))
            .eq('id', emailId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundEmail(result.data) : null };
        },
        () => {
          const index = memory.outboundEmails.findIndex((email) => email.id === emailId);
          if (index === -1) return null;
          memory.outboundEmails[index] = normalizeOutboundEmail({
            ...memory.outboundEmails[index],
            ...outboundEmailPayload(data),
            updated_at: now(),
          });
          return clone(memory.outboundEmails[index]);
        }
      ),

    applyEventRollup: async (emailId: string, event: Partial<OutboundEmailEvent>): Promise<OutboundEmail | null> =>
      withSupabase(
        'apply outbound email event rollup',
        async (client) => {
          const existing = await client.from('outbound_emails').select('*').eq('id', emailId).maybeSingle();
          if (existing.error || !existing.data) return { ...existing, data: null };
          const rolledUp = applyOutboundEmailEventRollup(normalizeOutboundEmail(existing.data), event);
          const result = await client
            .from('outbound_emails')
            .update(outboundEmailPayload(rolledUp))
            .eq('id', emailId)
            .select('*')
            .maybeSingle();
          return { ...result, data: result.data ? normalizeOutboundEmail(result.data) : null };
        },
        () => {
          const index = memory.outboundEmails.findIndex((email) => email.id === emailId);
          if (index === -1) return null;
          memory.outboundEmails[index] = applyOutboundEmailEventRollup(memory.outboundEmails[index], event);
          return clone(memory.outboundEmails[index]);
        }
      ),
  },

  outreachPerformanceSnapshots: {
    create: async (
      data: Partial<OutreachPerformanceSnapshot> & Pick<OutreachPerformanceSnapshot, 'snapshot_date' | 'segment_key'>
    ): Promise<OutreachPerformanceSnapshot> =>
      withSupabase(
        'create outreach performance snapshot',
        async (client) => {
          const result = await client
            .from('outreach_performance_snapshots')
            .upsert(outreachPerformanceSnapshotPayload(data), { onConflict: 'snapshot_date,segment_key' })
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeOutreachPerformanceSnapshot(result.data) : null };
        },
        () => {
          const snapshot = normalizeOutreachPerformanceSnapshot({
            id: id('outreach_performance_snapshot'),
            created_at: now(),
            ...outreachPerformanceSnapshotPayload(data),
          });
          const existingIndex = memory.outreachPerformanceSnapshots.findIndex((row) => {
            return row.snapshot_date === snapshot.snapshot_date && row.segment_key === snapshot.segment_key;
          });
          if (existingIndex !== -1) {
            memory.outreachPerformanceSnapshots[existingIndex] = normalizeOutreachPerformanceSnapshot({
              ...memory.outreachPerformanceSnapshots[existingIndex],
              ...snapshot,
              id: memory.outreachPerformanceSnapshots[existingIndex].id,
              created_at: memory.outreachPerformanceSnapshots[existingIndex].created_at,
            });
            return clone(memory.outreachPerformanceSnapshots[existingIndex]);
          }
          memory.outreachPerformanceSnapshots.push(snapshot);
          return clone(snapshot);
        }
      ),

    list: async (options?: {
      snapshotDate?: string;
      segmentKey?: string;
      variantId?: string;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<OutreachPerformanceSnapshot[]> => {
      const limit = options?.limit ?? 250;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'snapshot_date';
      const orderDirection = options?.orderDirection || 'desc';

      return withSupabase(
        'list outreach performance snapshots',
        async (client) => {
          let query = client.from('outreach_performance_snapshots').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (options?.snapshotDate) query = query.eq('snapshot_date', options.snapshotDate);
          if (options?.segmentKey) query = query.eq('segment_key', options.segmentKey);
          if (options?.variantId) query = query.eq('variant_id', options.variantId);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeOutreachPerformanceSnapshot) ?? [] };
        },
        () => {
          let rows = memory.outreachPerformanceSnapshots;
          if (options?.snapshotDate) rows = rows.filter((snapshot) => snapshot.snapshot_date === options.snapshotDate);
          if (options?.segmentKey) rows = rows.filter((snapshot) => snapshot.segment_key === options.segmentKey);
          if (options?.variantId) rows = rows.filter((snapshot) => snapshot.variant_id === options.variantId);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },
  },

  suppressionList: {
    list: async (options?: {
      email?: string;
      domain?: string;
      reason?: SuppressionReason;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }): Promise<SuppressionEntry[]> => {
      const limit = options?.limit ?? 500;
      const offset = options?.offset ?? 0;
      const orderBy = options?.orderBy || 'created_at';
      const orderDirection = options?.orderDirection || 'desc';
      const email = options?.email?.toLowerCase();
      const domain = options?.domain?.toLowerCase();

      return withSupabase(
        'list suppression entries',
        async (client) => {
          let query = client.from('suppression_list').select('*').order(orderBy, { ascending: orderDirection === 'asc' });
          if (email) query = query.eq('email', email);
          if (domain) query = query.eq('domain', domain);
          if (options?.reason) query = query.eq('reason', options.reason);
          query = query.range(offset, offset + limit - 1);
          const result = await query;
          return { ...result, data: result.data?.map(normalizeSuppressionEntry) ?? [] };
        },
        () => {
          let rows = memory.suppressionList;
          if (email) rows = rows.filter((entry) => entry.email === email);
          if (domain) rows = rows.filter((entry) => entry.domain === domain);
          if (options?.reason) rows = rows.filter((entry) => entry.reason === options.reason);
          return clone(sortRows(rows, orderBy, orderDirection).slice(offset, offset + limit));
        }
      );
    },

    create: async (data: Partial<SuppressionEntry> & Pick<SuppressionEntry, 'reason'>): Promise<SuppressionEntry> =>
      withSupabase(
        'create suppression entry',
        async (client) => {
          const result = await client
            .from('suppression_list')
            .insert(suppressionEntryPayload(data))
            .select('*')
            .single();
          return { ...result, data: result.data ? normalizeSuppressionEntry(result.data) : null };
        },
        () => {
          const entry = normalizeSuppressionEntry({
            id: id('suppression'),
            created_at: now(),
            ...suppressionEntryPayload(data),
          });
          memory.suppressionList.push(entry);
          return clone(entry);
        }
      ),
  },

  activityLog: {
    logLeadEvent: async (leadId: string, action: string, details: any): Promise<void> => {
      await withSupabase(
        'log lead event',
        async (client) => {
          const result = await client.from('activity_log').insert({
            lead_id: leadId,
            action,
            details,
          });
          return { ...result, data: undefined };
        },
        () => {
          memory.activityLog.push({ id: id('activity'), lead_id: leadId, action, details, created_at: now() });
        }
      );
    },

    list: async (limit = 100): Promise<any[]> =>
      withSupabase(
        'list activity log',
        async (client) => {
          const result = await client.from('activity_log').select('*').order('created_at', { ascending: false }).limit(limit);
          return { ...result, data: result.data ?? [] };
        },
        () => clone(sortRows(memory.activityLog, 'created_at', 'desc').slice(0, limit))
      ),
  },
};
