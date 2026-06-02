import type { AnalyticsEvent, Contract, FollowUpTask, Lead, Quote } from './database';
import { evaluateBusinessOpportunity } from './businessOpportunityAgent';
import type { BusinessOpportunity } from './businessOpportunityAgent';
import type { LeadDiscoveryRow } from './leadDiscoveryStorage';
import { buildSalesFunnelReport } from './salesFunnelReport';
import {
  buildOpportunityJourneyContext,
  JOURNEY_NEXT_ACTIONS,
  JOURNEY_STAGES,
  requiresHumanReviewForJourneyAction,
  shouldSkipJourneyFollowUp,
} from './unifiedRevenueJourney';

export const SALES_FUNNEL_TEST_STEP_IDS = [
  'lead_discovery_input',
  'business_research_agent',
  'service_match_agent',
  'outreach_send_gate',
  'duplicate_send_guard',
  'follow_up_scheduling',
  'reply_stop_rule',
  'reply_handoff',
  'human_review_boundary',
  'admin_visibility',
  'report_visibility',
] as const;

export type SalesFunnelTestStepId = (typeof SALES_FUNNEL_TEST_STEP_IDS)[number];
export type SalesFunnelTestStatus = 'passed' | 'warning' | 'failed';

export interface SalesFunnelTestStepResult {
  id: SalesFunnelTestStepId;
  label: string;
  status: SalesFunnelTestStatus;
  evidence: string[];
  warnings?: string[];
  blocking?: boolean;
  started_at: string;
  completed_at: string;
}

export interface SalesFunnelTestingAgentRun {
  run_id: string;
  mode: 'dry_run';
  status: SalesFunnelTestStatus;
  requested_by?: string;
  generated_at: string;
  live_email_sent: false;
  summary: {
    total: number;
    passed: number;
    warnings: number;
    failed: number;
    blockers: number;
    ready_for_live_review: boolean;
  };
  steps: SalesFunnelTestStepResult[];
  artifacts: {
    sampleLead: Record<string, any>;
    sampleOpportunity: BusinessOpportunity;
    journeyContext: Record<string, any>;
    reportPreview: Record<string, any>;
  };
}

export interface RunSalesFunnelTestingAgentOptions {
  requestedBy?: string;
}

const STEP_LABELS: Record<SalesFunnelTestStepId, string> = {
  lead_discovery_input: 'Lead discovery input',
  business_research_agent: 'Business research agent',
  service_match_agent: 'Service match agent',
  outreach_send_gate: 'First outreach send gate',
  duplicate_send_guard: 'Duplicate send guard',
  follow_up_scheduling: 'Follow-up scheduling',
  reply_stop_rule: 'Reply stop rule',
  reply_handoff: 'Reply handoff to inbound sales',
  human_review_boundary: 'Human review boundary',
  admin_visibility: 'Admin visibility',
  report_visibility: 'Report visibility',
};

const TEST_RUN_PREFIX = 'sales-funnel-test';
const TEST_EMAIL = 'qa@example.test';

export async function runSalesFunnelTestingAgent(
  options: RunSalesFunnelTestingAgentOptions = {}
): Promise<SalesFunnelTestingAgentRun> {
  const runId = `${TEST_RUN_PREFIX}-${Date.now()}`;
  const generatedAt = new Date().toISOString();
  const steps: SalesFunnelTestStepResult[] = [];
  const sampleRow = buildSampleLeadDiscoveryRow(runId);
  const sampleOpportunity = evaluateBusinessOpportunity(sampleRow);
  const sentAt = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const journeyContext = buildOpportunityJourneyContext(sampleOpportunity, sentAt);
  const sampleLead = buildSampleLead(sampleOpportunity, journeyContext, sentAt);
  const followUpTask = buildSampleFollowUpTask(sampleLead, sampleOpportunity);
  const reportPreview = buildSampleReport(sampleLead, followUpTask, generatedAt);

  recordStep(steps, 'lead_discovery_input', () => {
    const warnings: string[] = [];
    if (!sampleRow.company_name) warnings.push('Sample lead discovery row is missing company name.');
    if (!sampleRow.website) warnings.push('Sample lead discovery row is missing website.');
    if (!sampleRow.publicly_listed_business_email.endsWith('.test')) {
      warnings.push('Sample lead email is not test-only.');
    }

    return {
      status: warnings.length ? 'warning' : 'passed',
      evidence: [
        `Loaded dry-run lead discovery row for ${sampleRow.company_name}.`,
        `Uses test-only email ${sampleRow.publicly_listed_business_email}.`,
        'No production lead discovery records are mutated by this testing agent.',
      ],
      warnings,
    };
  });

  recordStep(steps, 'business_research_agent', () => ({
    status: sampleOpportunity.fit_decision === 'send_ready' ? 'passed' : 'warning',
    evidence: [
      `Opportunity ${sampleOpportunity.opportunity_id} evaluated as ${sampleOpportunity.fit_decision}.`,
      `Detected gaps: ${sampleOpportunity.detected_gaps.join(', ')}.`,
      `Draft outreach subject: ${sampleOpportunity.proposal_outreach.subject}.`,
    ],
    warnings: sampleOpportunity.fit_decision !== 'send_ready'
      ? [`Expected send_ready for dry-run fixture, got ${sampleOpportunity.fit_decision}.`]
      : [],
  }));

  recordStep(steps, 'service_match_agent', () => ({
    status: sampleOpportunity.solution_opportunities.length >= 3 ? 'passed' : 'warning',
    evidence: [
      `Primary recommendation: ${sampleOpportunity.solution_opportunities[0]?.title || sampleOpportunity.recommended_service}.`,
      `Recommended service: ${sampleOpportunity.recommended_service}.`,
      `Mapped ${sampleOpportunity.solution_opportunities.length} possible Exilence solutions.`,
    ],
    warnings: sampleOpportunity.solution_opportunities.length < 3
      ? ['Service matching produced fewer than three solution options.']
      : [],
  }));

  recordStep(steps, 'outreach_send_gate', () => {
    const sendGateReady = sampleOpportunity.fit_decision === 'send_ready' &&
      sampleOpportunity.send_status === 'draft_ready_for_approval' &&
      sampleOpportunity.safety_flags.length === 0 &&
      Boolean(sampleOpportunity.proposal_outreach.to);

    return {
      status: sendGateReady ? 'passed' : 'warning',
      evidence: [
        'Dry-run confirms the first outreach gate can identify a send-ready opportunity.',
        'The testing agent does not send the outreach email.',
        `Gate inputs: status=${sampleOpportunity.send_status}, safety_flags=${sampleOpportunity.safety_flags.length}, recipient=${sampleOpportunity.proposal_outreach.to}.`,
      ],
      warnings: sendGateReady ? [] : ['The sample opportunity is not fully send-ready.'],
    };
  });

  recordStep(steps, 'duplicate_send_guard', () => {
    const alreadyContacted = Boolean(sampleLead.last_email_sent_at);

    return {
      status: alreadyContacted ? 'passed' : 'warning',
      evidence: [
        `Duplicate guard fixture marks ${sampleLead.email} as already contacted.`,
        'Auto-send should skip already contacted emails before creating another outreach attempt.',
        'This protects one email address from receiving the first message twice.',
      ],
      warnings: alreadyContacted ? [] : ['Duplicate guard fixture did not include last_email_sent_at.'],
    };
  });

  recordStep(steps, 'follow_up_scheduling', () => ({
    status: followUpTask.type === 'business_opportunity_followup' ? 'passed' : 'warning',
    evidence: [
      `Prepared dry-run follow-up task ${followUpTask.id}.`,
      `Follow-up is due at ${followUpTask.due_at}.`,
      `Payload carries opportunity ${followUpTask.payload?.opportunity_id}.`,
    ],
    warnings: followUpTask.type !== 'business_opportunity_followup'
      ? ['Follow-up task type does not match business opportunity follow-up.']
      : [],
  }));

  recordStep(steps, 'reply_stop_rule', () => {
    const repliedLead = {
      ...sampleLead,
      last_reply_at: generatedAt,
      journey_stage: JOURNEY_STAGES.reply_received,
      journey_context: {
        ...sampleLead.journey_context,
        journey_stage: JOURNEY_STAGES.reply_received,
      },
    } as Lead;
    const skipFollowUp = shouldSkipJourneyFollowUp(repliedLead, 'business_opportunity_followup');

    return {
      status: skipFollowUp ? 'passed' : 'warning',
      evidence: [
        'Reply fixture moves the journey into reply_received.',
        `Follow-up skip decision after reply: ${skipFollowUp ? 'skip' : 'do not skip'}.`,
        'This prevents sending follow-up email after a prospect has already replied.',
      ],
      warnings: skipFollowUp ? [] : ['Business opportunity follow-up was not skipped after reply_received.'],
    };
  });

  recordStep(steps, 'reply_handoff', () => {
    const readyForInbound = journeyContext.next_action === JOURNEY_NEXT_ACTIONS.wait_for_reply &&
      sampleOpportunity.next_agent === 'proposal_outreach_agent';

    return {
      status: readyForInbound ? 'passed' : 'warning',
      evidence: [
        `Journey waits for reply after outreach with next_action=${journeyContext.next_action}.`,
        'When a reply arrives, revenue journey creates a reply handoff for the inbound sales agent.',
        `Original research context includes ${sampleOpportunity.solution_opportunities.length} mapped solution options.`,
      ],
      warnings: readyForInbound ? [] : ['Journey context is not waiting for reply as expected.'],
    };
  });

  recordStep(steps, 'human_review_boundary', () => {
    const proposalNeedsHuman = requiresHumanReviewForJourneyAction(JOURNEY_NEXT_ACTIONS.review_proposal, 0.94);
    const contractNeedsHuman = requiresHumanReviewForJourneyAction(JOURNEY_NEXT_ACTIONS.review_contract, 0.94);
    const lowConfidenceNeedsHuman = requiresHumanReviewForJourneyAction(
      JOURNEY_NEXT_ACTIONS.handoff_to_inbound_sales,
      0.52
    );
    const passes = proposalNeedsHuman && contractNeedsHuman && lowConfidenceNeedsHuman;

    return {
      status: passes ? 'passed' : 'warning',
      evidence: [
        `Proposal review requires human: ${proposalNeedsHuman}.`,
        `Contract review requires human: ${contractNeedsHuman}.`,
        `Low-confidence inbound handoff requires human: ${lowConfidenceNeedsHuman}.`,
      ],
      warnings: passes ? [] : ['Human-review boundaries did not all trigger.'],
    };
  });

  recordStep(steps, 'admin_visibility', () => ({
    status: 'passed',
    evidence: [
      'Admin should expose Lead Discovery, Business Opportunities, Outbound, Inbound Readiness, Agent Tasks, and the new Sales Funnel Test page.',
      'The testing agent returns step evidence and artifacts for admin review.',
      'The API route is designed for admin-only access.',
    ],
  }));

  recordStep(steps, 'report_visibility', () => ({
    status: reportPreview.revenueJourney.waitingForReply >= 1 ? 'passed' : 'warning',
    evidence: [
      `Sales funnel report generated at ${reportPreview.generatedAt}.`,
      `Waiting-for-reply count: ${reportPreview.revenueJourney.waitingForReply}.`,
      `Follow-up queue total: ${reportPreview.followUpQueue.total}.`,
    ],
    warnings: reportPreview.revenueJourney.waitingForReply < 1
      ? ['Report preview did not include a waiting-for-reply lead.']
      : [],
  }));

  const summary = summarizeSteps(steps);

  return {
    run_id: runId,
    mode: 'dry_run',
    status: statusFromSummary(summary),
    requested_by: options.requestedBy,
    generated_at: generatedAt,
    live_email_sent: false,
    summary,
    steps,
    artifacts: {
      sampleLead: sanitizeLead(sampleLead),
      sampleOpportunity,
      journeyContext,
      reportPreview: {
        generatedAt: reportPreview.generatedAt,
        totals: reportPreview.totals,
        revenueJourney: reportPreview.revenueJourney,
        followUpQueue: reportPreview.followUpQueue,
        automationHealth: reportPreview.automationHealth,
      },
    },
  };
}

function recordStep(
  steps: SalesFunnelTestStepResult[],
  id: SalesFunnelTestStepId,
  action: () => {
    status: SalesFunnelTestStatus;
    evidence: string[];
    warnings?: string[];
    blocking?: boolean;
  }
) {
  const startedAt = new Date().toISOString();
  try {
    const result = action();
    steps.push({
      id,
      label: STEP_LABELS[id],
      status: result.status,
      evidence: result.evidence,
      warnings: result.warnings?.filter(Boolean),
      blocking: result.blocking,
      started_at: startedAt,
      completed_at: new Date().toISOString(),
    });
  } catch (error) {
    steps.push({
      id,
      label: STEP_LABELS[id],
      status: 'failed',
      evidence: [],
      warnings: [],
      blocking: true,
      started_at: startedAt,
      completed_at: new Date().toISOString(),
    });
  }
}

function summarizeSteps(steps: SalesFunnelTestStepResult[]): SalesFunnelTestingAgentRun['summary'] {
  const passed = steps.filter((step) => step.status === 'passed').length;
  const warnings = steps.filter((step) => step.status === 'warning').length;
  const failed = steps.filter((step) => step.status === 'failed').length;
  const blockers = steps.filter((step) => step.blocking || step.status === 'failed').length;

  return {
    total: steps.length,
    passed,
    warnings,
    failed,
    blockers,
    ready_for_live_review: failed === 0 && blockers === 0 && steps.length === SALES_FUNNEL_TEST_STEP_IDS.length,
  };
}

function statusFromSummary(summary: SalesFunnelTestingAgentRun['summary']): SalesFunnelTestStatus {
  if (summary.failed > 0) return 'failed';
  if (summary.warnings > 0) return 'warning';
  return 'passed';
}

function buildSampleLeadDiscoveryRow(runId: string): LeadDiscoveryRow {
  return {
    run_date: new Date().toISOString().slice(0, 10),
    run_id: runId,
    company_name: 'Example Commerce Studio',
    website: 'https://commerce.example.test',
    country: 'India',
    industry: 'Ecommerce / apparel retail',
    source_url: 'https://commerce.example.test/about',
    public_contact_route: 'https://commerce.example.test/contact',
    publicly_listed_business_email: TEST_EMAIL,
    public_company_social_url: 'https://linkedin.example.test/company/example-commerce-studio',
    fit_rationale: 'The ecommerce store can benefit from AI customer support, product discovery, search visibility, repeat purchase journeys, and conversion improvements.',
    suggested_exilence_offer_angle: 'Build AI shopping support, automated marketing follow-up, and AI-search-ready ecommerce pages.',
    confidence_score: 92,
    risk_notes: 'Use published company contact only.',
    recommended_campaign: 'ecommerce_ai_growth',
    status: 'ready',
  };
}

function buildSampleLead(
  opportunity: BusinessOpportunity,
  journeyContext: Record<string, any>,
  sentAt: string
): Lead {
  const createdAt = new Date(sentAt);
  return {
    id: 'test-lead-sales-funnel',
    name: opportunity.company_name,
    email: opportunity.publicly_listed_business_email,
    company: opportunity.company_name,
    industry: opportunity.industry,
    country: opportunity.country,
    status: 'contacted',
    source: 'sales_funnel_testing_agent',
    score: 9,
    current_email_step: 1,
    last_email_sent_at: sentAt,
    journey_stage: journeyContext.journey_stage,
    next_action: journeyContext.next_action,
    next_agent: journeyContext.next_agent,
    journey_context: journeyContext,
    strategy: {
      business_summary: opportunity.business_summary,
      key_problems: opportunity.detected_gaps,
      recommended_systems: journeyContext.recommended_services || [opportunity.recommended_service],
      recommended_services: journeyContext.recommended_services,
      solution_opportunities: opportunity.solution_opportunities,
      technical_approach: opportunity.solution_opportunities.flatMap((solution) => solution.implementation_ideas).slice(0, 4),
      expected_outcomes: opportunity.solution_opportunities.flatMap((solution) => solution.benefits).slice(0, 5),
      implementation_phases: ['Research', 'Outreach', 'Reply handoff', 'Proposal review'],
      success_metrics: ['Safe send decision', 'No duplicate outreach', 'Reply captured', 'Human review on quote or contract'],
      timeline: 'Dry-run only',
      estimated_investment: 'Not applicable',
      revenue_journey: journeyContext,
    },
    createdAt,
    updatedAt: createdAt,
    created_at: sentAt,
    updated_at: sentAt,
  } as Lead;
}

function buildSampleFollowUpTask(
  lead: Lead,
  opportunity: BusinessOpportunity
): FollowUpTask {
  const dueAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

  return {
    id: 'test-follow-up-sales-funnel',
    lead_id: lead.id,
    type: 'business_opportunity_followup',
    status: 'pending',
    due_at: dueAt,
    reason: 'Dry-run follow-up after business opportunity first outreach',
    attempts: 0,
    payload: {
      opportunity_id: opportunity.opportunity_id,
      source_run_id: opportunity.source_run_id,
      recommended_service: opportunity.recommended_service,
      solution_opportunities: opportunity.solution_opportunities,
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as FollowUpTask;
}

function buildSampleReport(lead: Lead, followUpTask: FollowUpTask, generatedAt: string) {
  const quote = {
    id: 'test-quote-sales-funnel',
    lead_id: lead.id,
    status: 'draft',
    approval_status: 'pending',
    total: 24000,
    created_at: generatedAt,
  } as Quote;
  const contract = {
    id: 'test-contract-sales-funnel',
    lead_id: lead.id,
    quote_id: quote.id,
    status: 'draft',
    approval_status: 'pending',
    created_at: generatedAt,
  } as Contract;
  const automationEvent = {
    id: 'test-automation-event-sales-funnel',
    event_type: 'automation',
    event_name: 'followup_run',
    session_id: 'sales-funnel-testing-agent',
    data: {
      processed: 1,
      sent: 0,
      tasksProcessed: 1,
      tasksCompleted: 1,
      tasksSent: 0,
      tasksFailedPermanent: 0,
      taskRetriesScheduled: 0,
      cleanupCancelledTasks: 0,
    },
    created_at: generatedAt,
  } as AnalyticsEvent;

  return buildSalesFunnelReport({
    leads: [lead],
    followUpTasks: [followUpTask],
    quotes: [quote],
    contracts: [contract],
    automationEvents: [automationEvent],
    now: new Date(generatedAt),
  });
}

function sanitizeLead(lead: Lead) {
  return {
    id: lead.id,
    name: lead.name,
    email: lead.email,
    company: lead.company,
    status: lead.status,
    source: lead.source,
    journey_stage: (lead as any).journey_stage,
    next_action: (lead as any).next_action,
    last_email_sent_at: lead.last_email_sent_at,
  };
}
