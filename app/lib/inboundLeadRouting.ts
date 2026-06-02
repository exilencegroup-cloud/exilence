import { db, type AgentTask, type FollowUpTask, type Lead, type LeadStatus } from './database';
import { scheduleLeadCaptureFollowUp } from './salesFunnelAutomation';
import {
  JOURNEY_NEXT_ACTIONS,
  JOURNEY_STAGES,
  logJourneyEvent,
  updateLeadJourney,
  type RevenueJourneyNextAction,
  type RevenueJourneyStage,
} from './unifiedRevenueJourney';

export type InboundLeadSegment = 'hot' | 'warm' | 'nurture';

export interface InboundLeadRoutingDecision {
  segment: InboundLeadSegment;
  clearRequirements: boolean;
  score: number;
  confidence: number;
  journeyStage: RevenueJourneyStage;
  nextAction: RevenueJourneyNextAction;
  nextAgent?: string;
  followUpDelayHours: number;
  reasons: string[];
}

export interface InboundLeadRoutingOptions {
  source?: string;
  now?: string;
  skipFollowUp?: boolean;
}

export interface InboundLeadRoutingResult {
  lead: Lead | null;
  decision: InboundLeadRoutingDecision;
  followUpTask: FollowUpTask | null;
  agentTask: AgentTask | null;
}

export interface PendingInboundRoutingOptions {
  limit?: number;
  source?: string;
  sources?: string[];
}

export interface PendingInboundRoutingSummary {
  success: boolean;
  reviewed: number;
  processed: number;
  skipped: number;
  failed: number;
  results: Array<{
    leadId: string;
    email: string;
    status: 'processed' | 'skipped' | 'failed';
    reason?: string;
    nextAction?: string;
    journeyStage?: string;
    error?: string;
  }>;
}

const REVENUE_JOURNEY_AGENT = 'revenue_journey_agent';
const INBOUND_SALES_AGENT = 'inbound_sales_agent';
const DEFAULT_INBOUND_SOURCES = ['chatbot', 'contact_form', 'meeting_request', 'ai_consultant', 'inbound'];
const OPEN_TASK_STATUSES = new Set(['pending', 'running', 'needs_review', 'approval_required']);
const STATUS_RANK: Record<string, number> = {
  new: 0,
  cold: 0,
  nurturing: 1,
  contacted: 2,
  hot: 3,
  engaged: 3,
  qualified: 4,
  meeting_booked: 5,
  meeting_complete: 6,
  quote_sent: 7,
  quote_reviewed: 8,
  contract_sent: 9,
  signed: 10,
  customer: 11,
  converted: 11,
  lost: 99,
};
const TERMINAL_STATUSES = new Set<LeadStatus>([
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

const MEETING_INTENT_TERMS = [
  'book a call',
  'book call',
  'strategy call',
  'schedule',
  'meeting',
  'consultation',
  'demo',
  'proposal',
  'quote',
  'ready to start',
];

const URGENCY_TERMS = [
  'asap',
  'urgent',
  'immediately',
  'need now',
  'this week',
  'this month',
  'deadline',
  'launch',
  'priority',
];

const REQUIREMENT_TERMS = [
  'automation',
  'crm',
  'sales',
  'marketing',
  'agent',
  'ai',
  'integration',
  'workflow',
  'lead',
  'email',
  'follow-up',
  'pipeline',
];

export function classifyInboundLeadIntent(lead: Lead): InboundLeadRoutingDecision {
  const score = Number(lead.score || 0);
  const text = inboundLeadText(lead);
  const hasProblem = hasUsefulText(lead.main_problem, 18) || includesAny(text, REQUIREMENT_TERMS);
  const hasServiceContext = hasUsefulText(lead.product_type, 2) ||
    hasUsefulText(lead.product_name, 2) ||
    hasUsefulText(lead.industry, 2);
  const hasTimeline = hasUsefulText(lead.timeline, 2) || includesAny(text, URGENCY_TERMS);
  const hasBudget = hasUsefulText(lead.revenue, 2) || /\$|budget|investment|spend|revenue/i.test(text);
  const explicitMeetingIntent = includesAny(text, MEETING_INTENT_TERMS);
  const clearRequirements = hasProblem && (hasServiceContext || hasTimeline || hasBudget || explicitMeetingIntent);
  const urgent = hasTimeline || includesAny(text, URGENCY_TERMS);
  const reasons = [
    clearRequirements ? 'clear_requirements' : 'requirements_incomplete',
    explicitMeetingIntent ? 'meeting_intent' : undefined,
    urgent ? 'time_sensitive' : undefined,
    hasBudget ? 'commercial_context' : undefined,
    score >= 8 ? 'high_score' : undefined,
  ].filter(Boolean) as string[];

  const confidence = clamp(
    0.5 +
      (clearRequirements ? 0.2 : 0) +
      (explicitMeetingIntent ? 0.12 : 0) +
      (urgent ? 0.08 : 0) +
      (hasBudget ? 0.06 : 0) +
      (score >= 8 ? 0.08 : score >= 5 ? 0.04 : 0),
    0.55,
    0.96
  );

  if ((score >= 8 && clearRequirements) || (explicitMeetingIntent && clearRequirements && score >= 5)) {
    return {
      segment: 'hot',
      clearRequirements,
      score,
      confidence,
      journeyStage: JOURNEY_STAGES.engaged,
      nextAction: JOURNEY_NEXT_ACTIONS.send_meeting_link,
      nextAgent: INBOUND_SALES_AGENT,
      followUpDelayHours: 1,
      reasons,
    };
  }

  if (score >= 5 || clearRequirements) {
    return {
      segment: 'warm',
      clearRequirements,
      score,
      confidence,
      journeyStage: JOURNEY_STAGES.nurturing,
      nextAction: JOURNEY_NEXT_ACTIONS.send_follow_up,
      followUpDelayHours: 12,
      reasons,
    };
  }

  return {
    segment: 'nurture',
    clearRequirements,
    score,
    confidence,
    journeyStage: JOURNEY_STAGES.nurturing,
    nextAction: JOURNEY_NEXT_ACTIONS.nurture,
    followUpDelayHours: 48,
    reasons,
  };
}

export async function routeInboundLead(
  lead: Lead,
  options: InboundLeadRoutingOptions = {}
): Promise<InboundLeadRoutingResult> {
  const decision = classifyInboundLeadIntent(lead);
  const now = options.now || new Date().toISOString();
  let followUpTask: FollowUpTask | null = null;

  if (!options.skipFollowUp && !TERMINAL_STATUSES.has(lead.status)) {
    followUpTask = await scheduleLeadCaptureFollowUp(lead);
    if (followUpTask) {
      followUpTask = await db.followUpTasks.update(followUpTask.id, {
        due_at: dueInHours(decision.followUpDelayHours, now),
        reason: followUpReason(decision),
        payload: {
          ...(followUpTask.payload || {}),
          source: options.source || lead.source || 'inbound_router',
          inbound_intent_segment: decision.segment,
          next_action: decision.nextAction,
          clear_requirements: decision.clearRequirements,
          confidence: decision.confidence,
          reasons: decision.reasons,
        },
      }) || followUpTask;
    }
  }

  const routedLead = await updateLeadJourney(lead.id, {
    journey_stage: decision.journeyStage,
    next_action: decision.nextAction,
    next_agent: decision.nextAgent,
    last_agent: REVENUE_JOURNEY_AGENT,
    human_review_required: false,
    inbound_intent_segment: decision.segment,
    inbound_intent_confidence: decision.confidence,
    inbound_intent_reasons: decision.reasons,
    clear_requirements: decision.clearRequirements,
    follow_up_task_id: followUpTask?.id,
    follow_up_due_at: followUpTask?.due_at,
    routed_at: now,
    source: options.source || lead.source || 'inbound_router',
  });

  await updateLeadStatusForRouting(routedLead || lead, decision);

  const agentTask = await upsertInboundRevenueJourneyTask({
    lead: routedLead || lead,
    decision,
    followUpTask,
    source: options.source,
    now,
  });

  await logJourneyEvent(lead.id, 'inbound_lead_routed', {
    segment: decision.segment,
    clear_requirements: decision.clearRequirements,
    score: decision.score,
    confidence: decision.confidence,
    journey_stage: decision.journeyStage,
    next_action: decision.nextAction,
    next_agent: decision.nextAgent,
    follow_up_task_id: followUpTask?.id,
    agent_task_id: agentTask?.id,
    reasons: decision.reasons,
    source: options.source || lead.source || 'inbound_router',
  });

  const latestLead = await db.leads.getById(lead.id);
  return {
    lead: latestLead || routedLead,
    decision,
    followUpTask,
    agentTask,
  };
}

export async function processPendingInboundRouting(
  options: PendingInboundRoutingOptions = {}
): Promise<PendingInboundRoutingSummary> {
  const limit = Math.max(1, Math.min(options.limit ?? 25, 100));
  const sources = new Set(options.sources || DEFAULT_INBOUND_SOURCES);
  const leads = await db.leads.list({ limit: 1000 });
  const inboundLeads = leads.filter((lead) => sources.has(lead.source || 'chatbot'));
  const results: PendingInboundRoutingSummary['results'] = [];
  let processed = 0;
  let skipped = 0;
  let failed = 0;

  for (const lead of inboundLeads) {
    if (processed >= limit) {
      skipped += 1;
      results.push({
        leadId: lead.id,
        email: lead.email,
        status: 'skipped',
        reason: 'limit_reached',
      });
      continue;
    }

    if (!needsInboundRoutingBackfill(lead)) {
      skipped += 1;
      results.push({
        leadId: lead.id,
        email: lead.email,
        status: 'skipped',
        reason: 'already_routed',
        nextAction: lead.next_action,
        journeyStage: lead.journey_stage,
      });
      continue;
    }

    try {
      const terminalPatch = terminalJourneyPatch(lead);
      if (terminalPatch) {
        const updated = await updateLeadJourney(lead.id, {
          ...terminalPatch,
          last_agent: REVENUE_JOURNEY_AGENT,
          human_review_required: false,
          routed_at: new Date().toISOString(),
          source: options.source || 'inbound_routing_backfill',
        });
        await logJourneyEvent(lead.id, 'inbound_lead_backfilled_terminal', {
          journey_stage: terminalPatch.journey_stage,
          next_action: terminalPatch.next_action,
          source: options.source || 'inbound_routing_backfill',
        });
        processed += 1;
        results.push({
          leadId: lead.id,
          email: lead.email,
          status: 'processed',
          journeyStage: updated?.journey_stage || terminalPatch.journey_stage,
          nextAction: updated?.next_action || terminalPatch.next_action,
        });
        continue;
      }

      const routed = await routeInboundLead(lead, {
        source: options.source || 'inbound_routing_backfill',
      });
      processed += 1;
      results.push({
        leadId: lead.id,
        email: lead.email,
        status: 'processed',
        journeyStage: routed.decision.journeyStage,
        nextAction: routed.decision.nextAction,
      });
    } catch (error) {
      failed += 1;
      results.push({
        leadId: lead.id,
        email: lead.email,
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return {
    success: failed === 0,
    reviewed: inboundLeads.length,
    processed,
    skipped,
    failed,
    results,
  };
}

async function upsertInboundRevenueJourneyTask(input: {
  lead: Lead;
  decision: InboundLeadRoutingDecision;
  followUpTask: FollowUpTask | null;
  source?: string;
  now: string;
}) {
  if (!input.decision.nextAgent) return null;

  const entityId = `${input.lead.id}:inbound-capture`;
  const existingTasks = await db.agentTasks.list({
    leadId: input.lead.id,
    agentName: REVENUE_JOURNEY_AGENT,
    entityType: 'lead',
    entityId,
    limit: 10,
  });
  const existingTask = existingTasks.find((task) => OPEN_TASK_STATUSES.has(task.status));
  const payload = {
    source: input.source || input.lead.source || 'inbound_router',
    lead_id: input.lead.id,
    lead_email: input.lead.email,
    lead_name: input.lead.name,
    company: input.lead.company,
    score: input.decision.score,
    segment: input.decision.segment,
    clear_requirements: input.decision.clearRequirements,
    next_action: input.decision.nextAction,
    next_agent: input.decision.nextAgent,
    follow_up_task_id: input.followUpTask?.id,
    reasons: input.decision.reasons,
  };
  const patch = {
    status: 'pending',
    input: payload,
    output: {
      handoff_status: 'ready_for_inbound_sales',
      next_action: input.decision.nextAction,
      next_agent: INBOUND_SALES_AGENT,
      recommended_sla_hours: input.decision.followUpDelayHours,
      reasons: input.decision.reasons,
    },
    confidence: input.decision.confidence,
    quality_score: input.decision.confidence,
    quality_flags: [],
    manager_decision: 'trigger_next_agent',
    next_agent: INBOUND_SALES_AGENT,
    requires_human_approval: false,
  };

  if (existingTask) {
    return await db.agentTasks.update(existingTask.id, patch) || existingTask;
  }

  return db.agentTasks.create({
    lead_id: input.lead.id,
    agent_name: REVENUE_JOURNEY_AGENT,
    entity_type: 'lead',
    entity_id: entityId,
    ...patch,
    started_at: input.now,
  });
}

async function updateLeadStatusForRouting(lead: Lead, decision: InboundLeadRoutingDecision) {
  if (TERMINAL_STATUSES.has(lead.status)) return;

  const targetStatus: LeadStatus = decision.segment === 'hot' ? 'engaged' : 'nurturing';
  const currentRank = STATUS_RANK[lead.status] ?? 0;
  const targetRank = STATUS_RANK[targetStatus] ?? 0;
  if (currentRank >= targetRank) return;

  await db.leads.update(lead.id, { status: targetStatus });
}

function inboundLeadText(lead: Lead) {
  const conversationText = Array.isArray(lead.conversation)
    ? lead.conversation.map((message) => message.content).join(' ')
    : '';
  return [
    lead.main_problem,
    lead.message,
    lead.product_type,
    lead.product_name,
    lead.timeline,
    lead.revenue,
    lead.industry,
    conversationText,
  ].filter(Boolean).join(' ').toLowerCase();
}

function followUpReason(decision: InboundLeadRoutingDecision) {
  if (decision.segment === 'hot') {
    return 'High-intent inbound lead should receive meeting-link follow-up quickly';
  }
  if (decision.segment === 'warm') {
    return 'Inbound lead has useful context and needs a structured qualification follow-up';
  }
  return 'Inbound lead needs nurture because requirements are incomplete or low intent';
}

function needsInboundRoutingBackfill(lead: Lead) {
  if (!lead.journey_stage || !lead.next_action) return true;
  if (terminalJourneyPatch(lead)) return false;

  const hasFollowUpTask = Boolean(
    lead.journey_context?.follow_up_task_id ||
    lead.strategy?.journey_context?.follow_up_task_id ||
    lead.strategy?.revenue_journey?.follow_up_task_id
  );
  const hasInboundHandoff = Boolean(
    lead.journey_context?.inbound_handoff_task_id ||
    lead.strategy?.journey_context?.inbound_handoff_task_id ||
    lead.strategy?.revenue_journey?.inbound_handoff_task_id ||
    lead.journey_context?.inbound_intent_segment === 'hot'
  );

  if (lead.next_action === JOURNEY_NEXT_ACTIONS.send_meeting_link) return !hasFollowUpTask || !hasInboundHandoff;
  if (lead.next_action === JOURNEY_NEXT_ACTIONS.send_follow_up || lead.next_action === JOURNEY_NEXT_ACTIONS.nurture) {
    return !hasFollowUpTask;
  }

  return false;
}

function terminalJourneyPatch(lead: Lead) {
  if (lead.status === 'customer' || lead.status === 'converted') {
    return {
      journey_stage: JOURNEY_STAGES.customer,
      next_action: JOURNEY_NEXT_ACTIONS.none,
    };
  }
  if (lead.status === 'signed') {
    return {
      journey_stage: JOURNEY_STAGES.signed,
      next_action: JOURNEY_NEXT_ACTIONS.onboard_customer,
    };
  }
  if (lead.status === 'lost') {
    return {
      journey_stage: JOURNEY_STAGES.lost,
      next_action: JOURNEY_NEXT_ACTIONS.none,
    };
  }
  return null;
}

function dueInHours(hours: number, now: string) {
  return new Date(new Date(now).getTime() + hours * 60 * 60 * 1000).toISOString();
}

function hasUsefulText(value: unknown, minLength: number) {
  return typeof value === 'string' && value.trim().length >= minLength;
}

function includesAny(text: string, terms: string[]) {
  return terms.some((term) => text.includes(term));
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(value * 100) / 100));
}
