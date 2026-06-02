import { db, type AgentTask, type Contract, type Lead } from './database';
import type { DeliveryOwner } from './onboardingDeliveryOps';
import type { SalesFunnelReport } from './salesFunnelReport';

export const AGENT_NAMES = {
  manager: 'manager_agent',
  inboundChat: 'inbound_chat_agent',
  leadQualification: 'lead_qualification_agent',
  meetingPrep: 'meeting_prep_agent',
  meetingIntelligence: 'meeting_intelligence_agent',
  proposal: 'proposal_agent',
  contract: 'contract_agent',
  onboarding: 'onboarding_agent',
  replyIntelligence: 'reply_intelligence_agent',
  revenueJourney: 'revenue_journey_agent',
  reliability: 'reliability_agent',
  inboundReadinessTest: 'inbound_readiness_test_agent',
} as const;

export type SalesAgentName = typeof AGENT_NAMES[keyof typeof AGENT_NAMES];

export type ManagerDecision =
  | 'trigger_next_agent'
  | 'wait_for_human_approval'
  | 'needs_manager_review'
  | 'complete_no_next_agent';

export interface ManagerAgentStepInput {
  agentName: SalesAgentName;
  entityType: AgentTask['entity_type'];
  entityId: string;
  leadId?: string;
  input?: Record<string, any>;
  output?: Record<string, any>;
  confidence?: number;
  requiresHumanApproval?: boolean;
}

export interface ManagerAgentStepResult {
  currentTask: AgentTask;
  nextTask?: AgentTask;
  managerDecision: ManagerDecision;
  qualityFlags: string[];
}

export type SalesFunnelAuditType =
  | 'stalled_approvals'
  | 'stalled_contracts'
  | 'failed_automations';

export interface SalesFunnelAuditTaskSpec {
  agentName: SalesAgentName;
  entityType: AgentTask['entity_type'];
  entityId: string;
  status: AgentTask['status'];
  input: Record<string, any>;
  output: {
    auditType: SalesFunnelAuditType;
    generatedAt: string;
    severity: 'warning' | 'critical';
    summary: string;
    counts: Record<string, number | string>;
    recommendedActions: string[];
    sourceExceptions: SalesFunnelReport['exceptions'];
  };
  confidence: number;
  qualityFlags: string[];
  managerDecision: ManagerDecision;
  requiresHumanApproval: boolean;
}

export interface SalesFunnelAuditQueueResult {
  created: number;
  existing: number;
  tasks: AgentTask[];
  specs: SalesFunnelAuditTaskSpec[];
}

const NEXT_AGENT: Partial<Record<SalesAgentName, SalesAgentName>> = {
  [AGENT_NAMES.inboundChat]: AGENT_NAMES.leadQualification,
  [AGENT_NAMES.meetingIntelligence]: AGENT_NAMES.proposal,
};

const WAITING_FOR_EXTERNAL_EVENT = new Set<SalesAgentName>([
  AGENT_NAMES.leadQualification,
  AGENT_NAMES.meetingPrep,
  AGENT_NAMES.contract,
  AGENT_NAMES.onboarding,
  AGENT_NAMES.replyIntelligence,
  AGENT_NAMES.reliability,
]);

const MIN_CONFIDENCE = 0.7;
const OPEN_AUDIT_TASK_STATUSES = new Set(['pending', 'running', 'needs_review', 'approval_required', 'failed']);

export async function runManagerAgentStep(input: ManagerAgentStepInput): Promise<ManagerAgentStepResult> {
  const qualityFlags = evaluateAgentQuality(input);
  const qualityPassed = qualityFlags.length === 0;
  const nextAgent = qualityPassed ? NEXT_AGENT[input.agentName] : undefined;
  const managerDecision = decideManagerAction({
    qualityPassed,
    nextAgent,
    requiresHumanApproval: Boolean(input.requiresHumanApproval),
    agentName: input.agentName,
  });
  const status = taskStatusForDecision(managerDecision);
  const timestamp = new Date().toISOString();

  const currentTask = await db.agentTasks.create({
    lead_id: input.leadId,
    agent_name: input.agentName,
    entity_type: input.entityType,
    entity_id: input.entityId,
    status,
    input: input.input,
    output: input.output,
    confidence: input.confidence,
    quality_score: calculateQualityScore(input.confidence, qualityFlags),
    quality_flags: qualityFlags,
    manager_decision: managerDecision,
    next_agent: managerDecision === 'trigger_next_agent' ? nextAgent : undefined,
    requires_human_approval: Boolean(input.requiresHumanApproval),
    started_at: timestamp,
    completed_at: status === 'completed' || status === 'approval_required' || status === 'needs_review' ? timestamp : undefined,
  });

  let nextTask: AgentTask | undefined;
  if (managerDecision === 'trigger_next_agent' && nextAgent) {
    nextTask = await db.agentTasks.create({
      lead_id: input.leadId,
      agent_name: nextAgent,
      entity_type: input.entityType,
      entity_id: input.entityId,
      status: 'pending',
      input: {
        triggeredBy: input.agentName,
        previousTaskId: currentTask.id,
        previousOutput: input.output,
      },
      created_by_agent_task_id: currentTask.id,
    });
  }

  if (input.leadId) {
    await db.activityLog.logLeadEvent(input.leadId, 'manager_agent_decision', {
      agent_name: input.agentName,
      entity_type: input.entityType,
      entity_id: input.entityId,
      task_id: currentTask.id,
      status,
      manager_decision: managerDecision,
      quality_flags: qualityFlags,
      next_agent: nextTask?.agent_name,
    });
  }

  return {
    currentTask,
    nextTask,
    managerDecision,
    qualityFlags,
  };
}

export async function recordOnboardingChecklistGeneration(input: {
  contract: Contract;
  lead: Lead;
  owner: DeliveryOwner;
  checklist: NonNullable<Contract['implementation_checklist']>;
  source?: string;
  confidence?: number;
}) {
  return runManagerAgentStep({
    agentName: AGENT_NAMES.onboarding,
    entityType: 'onboarding',
    entityId: input.contract.id,
    leadId: input.lead.id,
    input: {
      source: input.source || 'onboarding_checklist_generation',
      contractId: input.contract.id,
      quoteId: input.contract.quote_id,
      onboardingHandoffStatus: input.contract.onboarding_handoff_status,
      onboardingSummary: input.contract.onboarding_handoff_summary,
      owner: input.owner,
    },
    output: {
      contractId: input.contract.id,
      quoteId: input.contract.quote_id,
      implementationChecklist: input.checklist,
      checklistItemCount: input.checklist.length,
      owner: input.owner,
    },
    confidence: input.confidence ?? 0.94,
  });
}

export function buildSalesFunnelAuditTaskSpecs(report: SalesFunnelReport): SalesFunnelAuditTaskSpec[] {
  const specs: SalesFunnelAuditTaskSpec[] = [];
  const stuckApprovalCount =
    report.approvals.stuckQuoteApprovals +
    report.approvals.stuckContractApprovals +
    report.approvals.stuckKickoffApprovals;

  if (stuckApprovalCount > 0) {
    specs.push(buildAuditSpec({
      auditType: 'stalled_approvals',
      agentName: AGENT_NAMES.reliability,
      entityType: 'automation',
      entityId: 'audit:stalled-approvals',
      generatedAt: report.generatedAt,
      summary: `${stuckApprovalCount} approval queue item(s) are past SLA.`,
      counts: {
        pendingQuoteApprovals: report.approvals.pendingQuoteApprovals,
        pendingContractApprovals: report.approvals.pendingContractApprovals,
        pendingKickoffApprovals: report.approvals.pendingKickoffApprovals,
        stuckQuoteApprovals: report.approvals.stuckQuoteApprovals,
        stuckContractApprovals: report.approvals.stuckContractApprovals,
        stuckKickoffApprovals: report.approvals.stuckKickoffApprovals,
        approvalQueueHealth: report.approvals.approvalQueueHealth,
      },
      recommendedActions: [
        'Review pending quote, contract, and kickoff approvals from oldest to newest.',
        'Confirm whether revision-requested approvals need a human response or can be closed.',
        'Escalate any customer-facing contract or kickoff approval blocking delivery.',
      ],
      sourceExceptions: selectExceptions(report, ['stuck_approvals']),
      severity: 'critical',
    }));
  }

  if (report.approvals.stalledContracts > 0) {
    specs.push(buildAuditSpec({
      auditType: 'stalled_contracts',
      agentName: AGENT_NAMES.contract,
      entityType: 'contract',
      entityId: 'audit:stalled-contracts',
      generatedAt: report.generatedAt,
      summary: `${report.approvals.stalledContracts} contract(s) are waiting beyond the contract SLA.`,
      counts: {
        stalledContracts: report.approvals.stalledContracts,
        stuckContractApprovals: report.approvals.stuckContractApprovals,
        pendingContractApprovals: report.approvals.pendingContractApprovals,
      },
      recommendedActions: [
        'Check whether each stalled contract is waiting on approval, signature delivery, or customer signature.',
        'Trigger a signing follow-up only when the agreement has already been sent.',
        'Move cancelled, declined, or expired contracts out of active review if their status is stale.',
      ],
      sourceExceptions: selectExceptions(report, ['stalled_contracts']),
      severity: 'warning',
    }));
  }

  const failedAutomationSignals =
    report.automationHealth.failedAutomationRuns +
    report.automationHealth.deadTasks +
    report.automationHealth.failedFollowUps;

  if (failedAutomationSignals > 0) {
    specs.push(buildAuditSpec({
      auditType: 'failed_automations',
      agentName: AGENT_NAMES.reliability,
      entityType: 'automation',
      entityId: 'audit:failed-automations',
      generatedAt: report.generatedAt,
      summary: `${failedAutomationSignals} failed automation signal(s) need triage.`,
      counts: {
        failedAutomationRuns: report.automationHealth.failedAutomationRuns,
        deadTasks: report.automationHealth.deadTasks,
        failedFollowUps: report.automationHealth.failedFollowUps,
        retryingTasks: report.automationHealth.retryingTasks,
        stalePendingTasks: report.automationHealth.stalePendingTasks,
        recentRuns: report.automationHealth.recentRuns,
      },
      recommendedActions: [
        'Inspect the latest follow-up run payloads and dead task events before retrying.',
        'Separate provider failures from missing lead, quote, or contract references.',
        'Leave stale pending tasks for cleanup unless a customer-facing SLA is at risk.',
      ],
      sourceExceptions: selectExceptions(report, ['failed_followups', 'dead_tasks', 'stale_pending_tasks']),
      severity: 'critical',
    }));
  }

  return specs;
}

export async function queueSalesFunnelAuditTasks(
  report: SalesFunnelReport,
  options: { source?: string } = {}
): Promise<SalesFunnelAuditQueueResult> {
  const specs = buildSalesFunnelAuditTaskSpecs(report);
  if (specs.length === 0) {
    return {
      created: 0,
      existing: 0,
      tasks: [],
      specs,
    };
  }

  const existingTasks = await db.agentTasks.list({ limit: 5000 });
  const openTasksByKey = new Map(
    existingTasks
      .filter((task) => OPEN_AUDIT_TASK_STATUSES.has(task.status))
      .map((task) => [auditTaskKey(task.agent_name, task.entity_type, task.entity_id), task])
  );
  const tasks: AgentTask[] = [];
  let created = 0;
  let existing = 0;

  for (const spec of specs) {
    const key = auditTaskKey(spec.agentName, spec.entityType, spec.entityId);
    const openTask = openTasksByKey.get(key);
    if (openTask) {
      existing += 1;
      tasks.push(openTask);
      continue;
    }

    const task = await db.agentTasks.create({
      agent_name: spec.agentName,
      entity_type: spec.entityType,
      entity_id: spec.entityId,
      status: spec.status,
      input: {
        ...spec.input,
        source: options.source || spec.input.source,
      },
      output: spec.output,
      confidence: spec.confidence,
      quality_score: calculateQualityScore(spec.confidence, spec.qualityFlags),
      quality_flags: spec.qualityFlags,
      manager_decision: spec.managerDecision,
      requires_human_approval: spec.requiresHumanApproval,
      started_at: report.generatedAt,
      completed_at: report.generatedAt,
    });
    created += 1;
    tasks.push(task);
    openTasksByKey.set(key, task);
  }

  return {
    created,
    existing,
    tasks,
    specs,
  };
}

export function evaluateAgentQuality(input: ManagerAgentStepInput): string[] {
  const flags: string[] = [];
  const confidence = input.confidence ?? 0;
  const output = input.output || {};

  if (confidence < MIN_CONFIDENCE) {
    flags.push(`Low confidence: ${Math.round(confidence * 100)}%`);
  }

  if (input.agentName === AGENT_NAMES.inboundChat) {
    requireAny(output, ['email', 'contact.email'], 'Missing contact email', flags);
    requireAny(output, ['main_problem', 'problem', 'pain'], 'Missing business pain/problem', flags);
    requireAny(output, ['score', 'intentScore'], 'Missing lead score', flags);
  }

  if (input.agentName === AGENT_NAMES.leadQualification) {
    requireAny(output, ['qualification', 'status', 'score'], 'Missing qualification decision', flags);
  }

  if (input.agentName === AGENT_NAMES.meetingPrep) {
    const questions = Array.isArray(output.discoveryQuestions) ? output.discoveryQuestions : [];
    const checklist = Array.isArray(output.qualificationChecklist) ? output.qualificationChecklist : [];
    if (questions.length < 5) flags.push('Meeting prep needs at least five discovery questions');
    if (!checklist.includes('budget')) flags.push('Meeting prep missing budget qualification check');
  }

  if (input.agentName === AGENT_NAMES.meetingIntelligence) {
    requireAny(output, ['qualification'], 'Missing meeting qualification', flags);
    if (output.qualification === 'qualified') {
      requireAny(output, ['budgetMentioned', 'budget'], 'Qualified meeting missing budget signal', flags);
      requireAny(output, ['timelineMentioned', 'timeline'], 'Qualified meeting missing timeline signal', flags);
      const stakeholders = Array.isArray(output.stakeholders) ? output.stakeholders : [];
      if (!stakeholders.length) flags.push('Qualified meeting missing stakeholder signal');
    }
  }

  if (input.agentName === AGENT_NAMES.proposal) {
    requireAny(output, ['quoteId', 'id'], 'Missing proposal/quote id', flags);
    const items = Array.isArray(output.items) ? output.items : [];
    if (!items.length) flags.push('Proposal missing line items');
    if (!Number(output.total || output.amount || 0)) flags.push('Proposal missing total amount');
  }

  if (input.agentName === AGENT_NAMES.contract) {
    requireAny(output, ['contractId', 'id'], 'Missing contract id', flags);
    requireAny(output, ['documentUrl', 'document_url', 'signingUrl', 'signing_url'], 'Missing contract document/signing link', flags);
  }

  if (input.agentName === AGENT_NAMES.onboarding) {
    const checklist = Array.isArray(output.implementationChecklist) ? output.implementationChecklist : output.implementation_checklist;
    if (!Array.isArray(checklist) || !checklist.length) flags.push('Onboarding missing implementation checklist');
  }

  return flags;
}

function decideManagerAction(input: {
  qualityPassed: boolean;
  nextAgent?: SalesAgentName;
  requiresHumanApproval: boolean;
  agentName: SalesAgentName;
}): ManagerDecision {
  if (!input.qualityPassed) return 'needs_manager_review';
  if (input.requiresHumanApproval) return 'wait_for_human_approval';
  if (input.nextAgent) return 'trigger_next_agent';
  if (WAITING_FOR_EXTERNAL_EVENT.has(input.agentName)) return 'complete_no_next_agent';
  return 'complete_no_next_agent';
}

function taskStatusForDecision(decision: ManagerDecision): AgentTask['status'] {
  if (decision === 'needs_manager_review') return 'needs_review';
  if (decision === 'wait_for_human_approval') return 'approval_required';
  return 'completed';
}

function calculateQualityScore(confidence: number | undefined, flags: string[]) {
  const confidenceScore = Math.round((confidence ?? 0) * 100) / 100;
  const penalty = flags.length * 0.15;
  return Math.max(0, Math.round((confidenceScore - penalty) * 100) / 100);
}

function buildAuditSpec(input: {
  auditType: SalesFunnelAuditType;
  agentName: SalesAgentName;
  entityType: AgentTask['entity_type'];
  entityId: string;
  generatedAt: string;
  summary: string;
  counts: Record<string, number | string>;
  recommendedActions: string[];
  sourceExceptions: SalesFunnelReport['exceptions'];
  severity: 'warning' | 'critical';
}): SalesFunnelAuditTaskSpec {
  return {
    agentName: input.agentName,
    entityType: input.entityType,
    entityId: input.entityId,
    status: 'needs_review',
    input: {
      source: 'sales_funnel_report',
      generatedAt: input.generatedAt,
      auditType: input.auditType,
    },
    output: {
      auditType: input.auditType,
      generatedAt: input.generatedAt,
      severity: input.severity,
      summary: input.summary,
      counts: input.counts,
      recommendedActions: input.recommendedActions,
      sourceExceptions: input.sourceExceptions,
    },
    confidence: 0.96,
    qualityFlags: [input.summary],
    managerDecision: 'needs_manager_review',
    requiresHumanApproval: true,
  };
}

function selectExceptions(report: SalesFunnelReport, types: string[]) {
  return report.exceptions.filter((exception) => types.includes(exception.type));
}

function auditTaskKey(agentName: string, entityType: string, entityId: string) {
  return `${agentName}:${entityType}:${entityId}`;
}

function requireAny(output: Record<string, any>, paths: string[], message: string, flags: string[]) {
  const hasValue = paths.some((path) => {
    const value = getPath(output, path);
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && String(value).trim() !== '';
  });

  if (!hasValue) flags.push(message);
}

function getPath(input: Record<string, any>, path: string) {
  return path.split('.').reduce<any>((value, key) => value?.[key], input);
}
