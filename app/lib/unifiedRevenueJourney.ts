import { db, type AgentTask, type FollowUpTask, type Lead } from './database';
import type { BusinessOpportunity } from './businessOpportunityAgent';
import { createHash } from 'node:crypto';

export const JOURNEY_STAGES = {
  discovered: 'discovered',
  researched: 'researched',
  outreach_ready: 'outreach_ready',
  outreach_sent: 'outreach_sent',
  follow_up_scheduled: 'follow_up_scheduled',
  reply_received: 'reply_received',
  engaged: 'engaged',
  meeting_link_sent: 'meeting_link_sent',
  meeting_booked: 'meeting_booked',
  proposal_draft_ready: 'proposal_draft_ready',
  proposal_pending_review: 'proposal_pending_review',
  proposal_sent: 'proposal_sent',
  contract_pending_review: 'contract_pending_review',
  contract_sent: 'contract_sent',
  signed: 'signed',
  customer: 'customer',
  nurturing: 'nurturing',
  lost: 'lost',
} as const;

export const JOURNEY_NEXT_ACTIONS = {
  research_company: 'research_company',
  prepare_outreach: 'prepare_outreach',
  send_outreach: 'send_outreach',
  wait_for_reply: 'wait_for_reply',
  send_follow_up: 'send_follow_up',
  classify_reply: 'classify_reply',
  handoff_to_inbound_sales: 'handoff_to_inbound_sales',
  send_meeting_link: 'send_meeting_link',
  prepare_proposal: 'prepare_proposal',
  review_proposal: 'review_proposal',
  send_proposal: 'send_proposal',
  prepare_contract: 'prepare_contract',
  review_contract: 'review_contract',
  send_contract: 'send_contract',
  onboard_customer: 'onboard_customer',
  nurture: 'nurture',
  close_lost: 'close_lost',
  none: 'none',
} as const;

export type RevenueJourneyStage = (typeof JOURNEY_STAGES)[keyof typeof JOURNEY_STAGES] | string;
export type RevenueJourneyNextAction = (typeof JOURNEY_NEXT_ACTIONS)[keyof typeof JOURNEY_NEXT_ACTIONS] | string;

export interface RevenueJourneyContext {
  journey_stage: RevenueJourneyStage;
  next_action: RevenueJourneyNextAction;
  opportunity_id?: string;
  source_run_id?: string;
  company_name?: string;
  company_research_summary?: string;
  recommended_service?: string;
  recommended_solution?: string;
  recommended_services?: string[];
  detected_gaps?: string[];
  solution_opportunities?: BusinessOpportunity['solution_opportunities'];
  public_contact_route?: string;
  public_company_social_url?: string;
  website?: string;
  outreach_subject?: string;
  outreach_cta?: string;
  outreach_sent_at?: string;
  follow_up_task_id?: string;
  follow_up_due_at?: string;
  reply_received_at?: string;
  reply_classification?: string;
  reply_snippet?: string;
  manual_review_required?: boolean;
  review_reason?: string;
  next_agent?: string;
  last_agent?: string;
  human_review_required?: boolean;
  inbound_handoff_task_id?: string;
  source_agent_task_id?: string;
  outbound_email_id?: string;
  updated_at?: string;
  [key: string]: any;
}

const REVENUE_JOURNEY_AGENT = 'revenue_journey_agent';
const INBOUND_SALES_AGENT = 'inbound_sales_agent';
const BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE = 'business_opportunity_followup';
const HUMAN_REVIEW_CONFIDENCE_THRESHOLD = 0.7;
const OPEN_HANDOFF_TASK_STATUSES = new Set(['pending', 'running', 'needs_review', 'approval_required']);

const TERMINAL_LEAD_STATUSES = new Set([
  'engaged',
  'meeting_booked',
  'meeting_complete',
  'quote_sent',
  'quote_reviewed',
  'contract_sent',
  'signed',
  'customer',
  'converted',
  'lost',
]);
const JOURNEY_FOLLOW_UP_STOP_STAGES = new Set<string>([
  JOURNEY_STAGES.reply_received,
  JOURNEY_STAGES.engaged,
  JOURNEY_STAGES.meeting_link_sent,
  JOURNEY_STAGES.meeting_booked,
  JOURNEY_STAGES.proposal_pending_review,
  JOURNEY_STAGES.contract_pending_review,
  JOURNEY_STAGES.signed,
  JOURNEY_STAGES.customer,
  JOURNEY_STAGES.lost,
]);

const HUMAN_REVIEW_ACTIONS = new Set([
  JOURNEY_NEXT_ACTIONS.review_proposal,
  JOURNEY_NEXT_ACTIONS.review_contract,
  JOURNEY_STAGES.proposal_pending_review,
  JOURNEY_STAGES.contract_pending_review,
  'manual_review',
  'needs_review',
  'needs_manager_review',
]);

export function buildOpportunityJourneyContext(
  opportunity: BusinessOpportunity,
  sentAt?: string
): RevenueJourneyContext {
  const solutionOpportunities = Array.isArray(opportunity.solution_opportunities)
    ? opportunity.solution_opportunities
    : [];
  const recommendedServices = uniqueStrings([
    opportunity.recommended_service,
    ...solutionOpportunities.map((solution) => solution.service),
  ]);

  return stripUndefined({
    journey_stage: sentAt ? JOURNEY_STAGES.outreach_sent : JOURNEY_STAGES.outreach_ready,
    next_action: sentAt ? JOURNEY_NEXT_ACTIONS.wait_for_reply : JOURNEY_NEXT_ACTIONS.send_outreach,
    opportunity_id: opportunity.opportunity_id,
    source_run_id: opportunity.source_run_id,
    company_name: opportunity.company_name,
    company_research_summary: opportunity.business_summary,
    recommended_service: opportunity.recommended_service,
    recommended_solution: opportunity.recommended_solution,
    recommended_services: recommendedServices,
    detected_gaps: opportunity.detected_gaps,
    solution_opportunities: solutionOpportunities,
    public_contact_route: opportunity.public_contact_route,
    public_company_social_url: opportunity.public_company_social_url,
    website: opportunity.website,
    outreach_subject: opportunity.proposal_outreach.subject,
    outreach_cta: opportunity.proposal_outreach.cta,
    outreach_sent_at: sentAt,
  });
}

export function mergeJourneyContext(
  current: Lead | RevenueJourneyContext | null | undefined,
  patch: Partial<RevenueJourneyContext>
): RevenueJourneyContext {
  const existing = isLead(current) ? extractJourneyContext(current) : current || {};

  return stripUndefined({
    ...existing,
    ...patch,
    updated_at: patch.updated_at || new Date().toISOString(),
  }) as RevenueJourneyContext;
}

export async function updateLeadJourney(
  leadId: string,
  patch: Partial<RevenueJourneyContext>
): Promise<Lead | null> {
  const lead = await db.leads.getById(leadId);
  const journeyContext = mergeJourneyContext(lead, patch);

  return db.leads.update(leadId, {
    journey_stage: journeyContext.journey_stage,
    next_action: journeyContext.next_action,
    next_agent: journeyContext.next_agent,
    last_agent: journeyContext.last_agent,
    human_review_required: journeyContext.human_review_required ?? journeyContext.manual_review_required,
    review_reason: journeyContext.review_reason,
    journey_context: journeyContext,
    strategy: {
      ...(lead?.strategy || {}),
      journey_stage: journeyContext.journey_stage,
      next_action: journeyContext.next_action,
      next_agent: journeyContext.next_agent,
      last_agent: journeyContext.last_agent,
      human_review_required: journeyContext.human_review_required ?? journeyContext.manual_review_required,
      review_reason: journeyContext.review_reason,
      journey_context: journeyContext,
      revenue_journey: journeyContext,
    },
  });
}

export async function logJourneyEvent(
  leadId: string,
  eventName: string,
  data: Record<string, any>
): Promise<void> {
  await db.activityLog.logLeadEvent(leadId, eventName, stripUndefined(data));
}

export async function markJourneyOutreachSent(input: {
  lead: Lead;
  opportunity: BusinessOpportunity;
  sentAt: string;
  taskId?: string;
  outboundEmailId?: string;
}): Promise<Lead | null> {
  const context = {
    ...buildOpportunityJourneyContext(input.opportunity, input.sentAt),
    source_agent_task_id: input.taskId,
    outbound_email_id: input.outboundEmailId,
  };
  const updatedLead = await updateLeadJourney(input.lead.id, context);

  await logJourneyEvent(input.lead.id, 'journey_outreach_sent', {
    ...context,
    task_id: input.taskId,
    outbound_email_id: input.outboundEmailId,
  });

  return updatedLead;
}

export async function markJourneyFollowUpScheduled(input: {
  lead: Lead;
  opportunity: BusinessOpportunity;
  followUpTask?: FollowUpTask | null;
}): Promise<Lead | null> {
  const context = mergeJourneyContext(input.lead, {
    ...buildOpportunityJourneyContext(input.opportunity, input.lead.last_email_sent_at),
    journey_stage: JOURNEY_STAGES.follow_up_scheduled,
    next_action: JOURNEY_NEXT_ACTIONS.send_follow_up,
    follow_up_task_id: input.followUpTask?.id,
    follow_up_due_at: input.followUpTask?.due_at,
  });
  const updatedLead = await updateLeadJourney(input.lead.id, context);

  await logJourneyEvent(input.lead.id, 'journey_follow_up_scheduled', {
    ...context,
    task_id: input.followUpTask?.id,
    task_type: input.followUpTask?.type,
  });

  return updatedLead;
}

export async function markJourneyReplyReceived(input: {
  lead: Lead;
  classification: string;
  receivedAt: string;
  snippet?: string;
  manualReviewRequired?: boolean;
  reviewReason?: string;
}): Promise<Lead | null> {
  const nextAction = input.manualReviewRequired
    ? 'needs_manager_review'
    : JOURNEY_NEXT_ACTIONS.handoff_to_inbound_sales;
  const context = mergeJourneyContext(input.lead, {
    journey_stage: JOURNEY_STAGES.reply_received,
    next_action: nextAction,
    reply_received_at: input.receivedAt,
    reply_classification: input.classification,
    reply_snippet: input.snippet,
    manual_review_required: input.manualReviewRequired,
    human_review_required: Boolean(input.manualReviewRequired),
    review_reason: input.reviewReason,
  });
  await db.leads.update(input.lead.id, {
    last_reply_at: input.receivedAt,
  });
  const updatedLead = await updateLeadJourney(input.lead.id, {
    ...context,
    human_review_required: Boolean(input.manualReviewRequired),
    review_reason: input.reviewReason,
  });

  await logJourneyEvent(input.lead.id, 'journey_reply_received', {
    ...context,
    classification: input.classification,
    snippet: input.snippet,
    manual_review_required: input.manualReviewRequired,
    review_reason: input.reviewReason,
  });

  return updatedLead;
}

export async function createInboundHandoffTask(input: {
  lead: Lead;
  classification: string;
  replyText: string;
  analysis?: Record<string, any> | null;
  responseComposer?: Record<string, any> | null;
  manualReviewRequired?: boolean;
  reviewReason?: string;
}): Promise<AgentTask> {
  const forcedHumanReview = Boolean(input.manualReviewRequired);
  const confidence = resolveConfidence(input.analysis);
  const needsHumanReview = forcedHumanReview || Boolean(
    input.lead.human_review_required ||
    input.lead.journey_context?.human_review_required ||
    input.lead.journey_context?.manual_review_required ||
    input.lead.strategy?.human_review_required ||
    input.lead.strategy?.journey_context?.human_review_required ||
    input.lead.strategy?.journey_context?.manual_review_required ||
    input.lead.strategy?.revenue_journey?.human_review_required ||
    input.lead.strategy?.revenue_journey?.manual_review_required
  ) || requiresHumanReviewForJourneyAction(
    JOURNEY_NEXT_ACTIONS.handoff_to_inbound_sales,
    confidence
  );
  const replyFingerprint = buildReplyFingerprint(input);
  const entityId = `${input.lead.id}:reply:${replyFingerprint}`;
  const existingTasks = await db.agentTasks.list({
    leadId: input.lead.id,
    agentName: REVENUE_JOURNEY_AGENT,
    entityType: 'reply',
    entityId,
    limit: 1,
  });
  const existingTask = existingTasks[0];

  const journeyContext = mergeJourneyContext(input.lead, {
    journey_stage: JOURNEY_STAGES.reply_received,
    next_action: needsHumanReview ? 'needs_manager_review' : JOURNEY_NEXT_ACTIONS.handoff_to_inbound_sales,
    reply_classification: input.classification,
    reply_fingerprint: replyFingerprint,
    human_review_required: needsHumanReview || undefined,
    manual_review_required: needsHumanReview || undefined,
    review_reason: needsHumanReview ? input.reviewReason : undefined,
  });
  const originalResearchContext = buildOriginalResearchContext(input.lead, journeyContext);
  const responseComposerOutput = input.responseComposer
    ? { response_composer: input.responseComposer }
    : {};
  const reviewUpgradePatch = {
    output: {
      handoff_status: 'needs_manager_review',
      next_agent: INBOUND_SALES_AGENT,
      original_research_context: originalResearchContext,
      ...responseComposerOutput,
    },
    manager_decision: 'needs_manager_review',
    next_agent: undefined,
    requires_human_approval: true,
    quality_flags: ['Reply handoff needs manager review'],
  };

  if (needsHumanReview) {
    const openReplyHandoffs = await db.agentTasks.list({
      leadId: input.lead.id,
      agentName: REVENUE_JOURNEY_AGENT,
      entityType: 'reply',
      limit: 50,
    });
    await Promise.all(
      openReplyHandoffs
        .filter((task) => task.id !== existingTask?.id)
        .filter((task) => OPEN_HANDOFF_TASK_STATUSES.has(task.status))
        .filter((task) => task.manager_decision === 'trigger_next_agent' || task.next_agent === INBOUND_SALES_AGENT)
        .map((task) => {
          const existingQualityFlags = Array.isArray(task.quality_flags) ? task.quality_flags : [];
          return db.agentTasks.update(task.id, {
            status: 'needs_review',
            output: {
              ...(task.output || {}),
              ...reviewUpgradePatch.output,
            },
            manager_decision: reviewUpgradePatch.manager_decision,
            next_agent: reviewUpgradePatch.next_agent,
            requires_human_approval: reviewUpgradePatch.requires_human_approval,
            quality_flags: Array.from(new Set([...existingQualityFlags, ...reviewUpgradePatch.quality_flags])),
          });
        })
    );
  }

  if (existingTask) {
    const existingNeedsHumanReview = Boolean(
      existingTask.requires_human_approval ||
      existingTask.manager_decision === 'needs_manager_review' ||
      existingTask.status === 'needs_review'
    );
    const shouldKeepHumanReview = needsHumanReview || existingNeedsHumanReview;
    const existingQualityFlags = Array.isArray(existingTask.quality_flags) ? existingTask.quality_flags : [];
    const updatedTask = await db.agentTasks.update(existingTask.id, {
      status: shouldKeepHumanReview ? 'needs_review' : existingTask.status,
      input: {
        ...(existingTask.input || {}),
        analysis: input.analysis || existingTask.input?.analysis,
        response_composer: input.responseComposer || existingTask.input?.response_composer,
        original_research_context: originalResearchContext,
        revenue_journey: {
          ...(existingTask.input?.revenue_journey || {}),
          ...journeyContext,
          inbound_handoff_task_id: existingTask.id,
        },
      },
      output: {
        ...(existingTask.output || {}),
        ...(shouldKeepHumanReview ? reviewUpgradePatch.output : {
          handoff_status: 'ready_for_inbound_sales',
          next_agent: INBOUND_SALES_AGENT,
          original_research_context: originalResearchContext,
          ...responseComposerOutput,
        }),
      },
      manager_decision: shouldKeepHumanReview ? reviewUpgradePatch.manager_decision : existingTask.manager_decision,
      next_agent: shouldKeepHumanReview ? reviewUpgradePatch.next_agent : (existingTask.next_agent || INBOUND_SALES_AGENT),
      requires_human_approval: shouldKeepHumanReview ? reviewUpgradePatch.requires_human_approval : existingTask.requires_human_approval,
      quality_flags: shouldKeepHumanReview
        ? Array.from(new Set([...existingQualityFlags, ...reviewUpgradePatch.quality_flags]))
        : existingQualityFlags,
    });
    await updateLeadJourney(input.lead.id, {
      ...journeyContext,
      inbound_handoff_task_id: existingTask.id,
    });
    return updatedTask || existingTask;
  }

  const task = await db.agentTasks.create({
    lead_id: input.lead.id,
    agent_name: REVENUE_JOURNEY_AGENT,
    entity_type: 'reply',
    entity_id: entityId,
    status: needsHumanReview ? 'needs_review' : 'pending',
    input: {
      source: 'unified_revenue_journey',
      lead_id: input.lead.id,
      lead_email: input.lead.email,
      lead_name: input.lead.name,
      company: input.lead.company || journeyContext.company_name,
      classification: input.classification,
      reply_text: input.replyText,
      reply_fingerprint: replyFingerprint,
      analysis: input.analysis || undefined,
      response_composer: input.responseComposer || undefined,
      original_research_context: originalResearchContext,
      revenue_journey: journeyContext,
    },
    output: {
      handoff_status: needsHumanReview ? 'needs_manager_review' : 'ready_for_inbound_sales',
      next_agent: INBOUND_SALES_AGENT,
      original_research_context: originalResearchContext,
      ...responseComposerOutput,
    },
    confidence,
    quality_score: confidence,
    quality_flags: needsHumanReview ? ['Reply handoff needs manager review'] : [],
    manager_decision: needsHumanReview ? 'needs_manager_review' : 'trigger_next_agent',
    next_agent: needsHumanReview ? undefined : INBOUND_SALES_AGENT,
    requires_human_approval: needsHumanReview,
  });

  await updateLeadJourney(input.lead.id, {
    ...journeyContext,
    inbound_handoff_task_id: task.id,
  });

  await logJourneyEvent(input.lead.id, 'journey_inbound_handoff_created', {
    task_id: task.id,
    classification: input.classification,
    manager_decision: task.manager_decision,
    next_agent: task.next_agent,
    original_research_context: originalResearchContext,
    response_composer: input.responseComposer || undefined,
  });

  return task;
}

export function shouldSkipJourneyFollowUp(lead: Lead, taskType: string): boolean {
  if (taskType !== BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE) return false;
  if (lead.last_reply_at) return true;
  if (TERMINAL_LEAD_STATUSES.has(lead.status)) return true;

  const journeyStage = String(
    lead.journey_stage ||
    lead.journey_context?.journey_stage ||
    lead.strategy?.journey_stage ||
    lead.strategy?.journey_context?.journey_stage ||
    lead.strategy?.revenue_journey?.journey_stage ||
    ''
  );

  return JOURNEY_FOLLOW_UP_STOP_STAGES.has(journeyStage);
}

export function requiresHumanReviewForJourneyAction(action: string, confidence?: number): boolean {
  if (confidence !== undefined && confidence < HUMAN_REVIEW_CONFIDENCE_THRESHOLD) return true;
  return HUMAN_REVIEW_ACTIONS.has(action);
}

function extractJourneyContext(lead: Lead): Partial<RevenueJourneyContext> {
  return stripUndefined({
    ...(lead.strategy?.revenue_journey || {}),
    ...(lead.strategy?.journey_context || {}),
    ...(lead.journey_context || {}),
    journey_stage: lead.journey_stage ||
      lead.strategy?.journey_stage ||
      lead.journey_context?.journey_stage ||
      lead.strategy?.journey_context?.journey_stage ||
      lead.strategy?.revenue_journey?.journey_stage,
    next_action: lead.next_action ||
      lead.strategy?.next_action ||
      lead.journey_context?.next_action ||
      lead.strategy?.journey_context?.next_action ||
      lead.strategy?.revenue_journey?.next_action,
  });
}

function buildOriginalResearchContext(lead: Lead, journeyContext: RevenueJourneyContext) {
  return stripUndefined({
    company_research_summary: journeyContext.company_research_summary,
    recommended_service: journeyContext.recommended_service,
    recommended_solution: journeyContext.recommended_solution,
    recommended_services: journeyContext.recommended_services,
    detected_gaps: journeyContext.detected_gaps,
    solution_opportunities: journeyContext.solution_opportunities,
    opportunity_id: journeyContext.opportunity_id,
    source_run_id: journeyContext.source_run_id,
    website: journeyContext.website || lead.website,
    public_contact_route: journeyContext.public_contact_route,
    public_company_social_url: journeyContext.public_company_social_url,
  });
}

function buildReplyFingerprint(input: {
  lead: Lead;
  classification: string;
  replyText: string;
}) {
  const normalizedReply = input.replyText.trim().replace(/\s+/g, ' ').toLowerCase();
  return createHash('sha256')
    .update(`${input.lead.id}\n${input.classification}\n${normalizedReply}`)
    .digest('hex')
    .slice(0, 20);
}

function resolveConfidence(analysis?: Record<string, any> | null) {
  const raw = analysis?.confidence ?? analysis?.confidence_score ?? analysis?.score;
  const value = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(value)) return undefined;
  return value > 1 ? Math.round(value) / 100 : value;
}

function isLead(value: Lead | RevenueJourneyContext | null | undefined): value is Lead {
  return Boolean(value && typeof value === 'object' && 'id' in value && 'email' in value);
}

function uniqueStrings(values: Array<string | undefined>) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const normalized = value?.trim();
    if (!normalized) continue;
    const key = normalized.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }

  return result;
}

function stripUndefined<T extends Record<string, any>>(input: T): T {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined)) as T;
}
