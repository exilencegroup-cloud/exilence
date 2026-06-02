import type { AnalyticsEvent, Contract, FollowUpTask, Lead, Quote } from './database';

type HealthStatus = 'healthy' | 'attention' | 'idle';
type QueueHealth = 'healthy' | 'attention' | 'critical';
type OutreachDataStatus = 'active' | 'insufficient_data';

interface OutreachPerformanceRow {
  [key: string]: any;
}

interface OutreachVariantPerformance {
  variantKey: string;
  sent: number;
  opened: number;
  replied: number;
  positiveReplies: number;
  meetingsBooked: number;
  resultScore: number;
}

export interface SalesFunnelReport {
  generatedAt: string;
  totals: {
    totalLeads: number;
    activeLeads: number;
    hotLeads: number;
    customers: number;
    lost: number;
    conversionRate: number;
  };
  funnelStages: Record<string, number>;
  revenueJourney: {
    byStage: Record<string, number>;
    needsReview: number;
    waitingForReply: number;
    inboundHandoffs: number;
  };
  followUpQueue: {
    total: number;
    pending: number;
    due: number;
    dueSoon: number;
    completed: number;
    failed: number;
    cancelled: number;
  };
  approvals: {
    pendingQuoteApprovals: number;
    pendingContractApprovals: number;
    pendingKickoffApprovals: number;
    stuckQuoteApprovals: number;
    stuckContractApprovals: number;
    stuckKickoffApprovals: number;
    stalledContracts: number;
    approvalQueueHealth: QueueHealth;
  };
  onboarding: {
    pendingContractApprovals: number;
    pendingKickoffApprovals: number;
    signedContracts: number;
    started: number;
    kickoffEmailsSent: number;
    kickoffPlansSent: number;
    kickoffEmailsPending: number;
    handoffRepliesReceived: number;
    handoffPartial: number;
    handoffComplete: number;
    stalledHandoffs: number;
  };
  automationHealth: {
    status: HealthStatus;
    recentRuns: number;
    processedLeads: number;
    emailsSent: number;
    pendingFollowUps: number;
    dueFollowUps: number;
    failedFollowUps: number;
    failedAutomationRuns: number;
    deadTasks: number;
    stalePendingTasks: number;
    retryingTasks: number;
  };
  delivery: {
    ownerAssigned: number;
    implementationChecklistsReady: number;
    kickoffSchedulingQueued: number;
    kickoffScheduled: number;
    deliveryFailed: number;
    byStatus: Array<{
      status: string;
      count: number;
    }>;
  };
  conversion: {
    bySource: Array<{
      source: string;
      totalLeads: number;
      customers: number;
      hotLeads: number;
      conversionRate: number;
    }>;
    byStage: Array<{
      stage: string;
      count: number;
      share: number;
    }>;
  };
  outreachPerformance: {
    dataStatus: OutreachDataStatus;
    eventCount: number;
    snapshotCount: number;
    resultScore: number;
    scorePer100Delivered: number;
    qualifiedReplies: number;
    positiveReplies: number;
    noOpen: number;
    noReply: number;
    variantAttributionCoverage: number;
    topVariants: OutreachVariantPerformance[];
    worstVariants: OutreachVariantPerformance[];
    recommendations: string[];
  };
  exceptions: Array<{
    type: string;
    label: string;
    count: number;
    severity: 'info' | 'warning' | 'critical';
  }>;
  recentAutomationRuns: Array<{
    id: string;
    created_at?: string;
    processed: number;
    sent: number;
    tasksProcessed: number;
    tasksCompleted: number;
    tasksSent: number;
    tasksFailedPermanent: number;
    taskRetriesScheduled: number;
    cleanupCancelledTasks: number;
  }>;
}

const ACTIVE_STATUSES = new Set(['new', 'contacted', 'qualified', 'nurturing', 'engaged', 'meeting_booked']);
const CUSTOMER_STATUSES = new Set(['converted', 'signed', 'customer']);
const QUOTE_APPROVAL_STUCK_HOURS = 48;
const CONTRACT_APPROVAL_STUCK_HOURS = 48;
const KICKOFF_APPROVAL_STUCK_HOURS = 48;
const STALLED_CONTRACT_HOURS = 72;
const STALE_PENDING_TASK_HOURS = 72;

function parseDate(value?: string | Date) {
  if (value instanceof Date) return value;
  if (!value) return new Date(0);
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

function countBy<T>(rows: T[], getKey: (row: T) => string | undefined) {
  return rows.reduce<Record<string, number>>((counts, row) => {
    const key = getKey(row) || 'unknown';
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}

function buildRevenueJourneySummary(leads: Lead[]) {
  function getJourneyValue(lead: Lead, key: string) {
    const leadAny = lead as any;
    return (
      leadAny[key] ||
      leadAny.journey_context?.[key] ||
      leadAny.strategy?.journey_context?.[key] ||
      leadAny.strategy?.revenue_journey?.[key]
    );
  }

  const byStage = leads.reduce<Record<string, number>>((acc, lead) => {
    const stage = String(getJourneyValue(lead, 'journey_stage') || 'unknown');
    acc[stage] = (acc[stage] || 0) + 1;
    return acc;
  }, {});

  return {
    byStage,
    needsReview: leads.filter((lead) => {
      return Boolean(
        getJourneyValue(lead, 'human_review_required') ||
          getJourneyValue(lead, 'manual_review_required')
      );
    }).length,
    waitingForReply: leads.filter((lead) => {
      const action = String(getJourneyValue(lead, 'next_action') || '');
      const stage = String(getJourneyValue(lead, 'journey_stage') || '');
      const hasReply = Boolean(getJourneyValue(lead, 'last_reply_at'));
      const awaitingReplyStages = new Set(['outreach_sent', 'follow_up_scheduled']);
      const awaitingReplyActions = new Set(['wait_for_reply', 'outreach_sent', 'follow_up_scheduled']);
      return awaitingReplyActions.has(action) || (awaitingReplyStages.has(stage) && !hasReply);
    }).length,
    inboundHandoffs: leads.filter((lead) => {
      const action = String(getJourneyValue(lead, 'next_action') || '');
      const agent = String(getJourneyValue(lead, 'next_agent') || '');
      return (
        agent === 'inbound_sales_agent' ||
        action === 'handoff_to_inbound_sales' ||
        Boolean(getJourneyValue(lead, 'inbound_handoff_task_id'))
      );
    }).length,
  };
}

function percent(part: number, whole: number) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

function hoursSince(value?: string | Date, now = new Date()) {
  const date = parseDate(value);
  if (date.getTime() === 0) return 0;
  return (now.getTime() - date.getTime()) / (1000 * 60 * 60);
}

function isStuck(hours: number, threshold: number) {
  return hours >= threshold;
}

function numericValue(value: unknown) {
  const numberValue = Number(value || 0);
  return Number.isFinite(numberValue) ? numberValue : 0;
}

function getRowData(row: OutreachPerformanceRow) {
  return row.data || row.metadata || row.raw_payload || {};
}

function getRowValue(row: OutreachPerformanceRow, keys: string[]) {
  const data = getRowData(row);
  for (const key of keys) {
    if (row[key] !== undefined && row[key] !== null) return row[key];
    if (data[key] !== undefined && data[key] !== null) return data[key];
  }
  return undefined;
}

function getVariantKey(row: OutreachPerformanceRow) {
  return String(
    getRowValue(row, [
      'variant_key',
      'variantKey',
      'variant_id',
      'variantId',
      'campaign',
      'segment_key',
      'segmentKey',
    ]) || 'unknown'
  );
}

function emptyVariant(variantKey: string): OutreachVariantPerformance {
  return {
    variantKey,
    sent: 0,
    opened: 0,
    replied: 0,
    positiveReplies: 0,
    meetingsBooked: 0,
    resultScore: 0,
  };
}

function buildRecommendations(summary: {
  dataStatus: OutreachDataStatus;
  resultScore: number;
  noOpen: number;
  noReply: number;
  topVariants: OutreachVariantPerformance[];
  worstVariants: OutreachVariantPerformance[];
}) {
  const recommendations: string[] = [];

  if (summary.dataStatus === 'insufficient_data') {
    recommendations.push('Event capture is insufficient; confirm outreach events or performance snapshots are being recorded before tuning campaigns.');
  }

  if (summary.noOpen > 0) {
    recommendations.push('Refresh subject and opener for no-open cohorts before increasing send volume.');
  }

  if (summary.noReply > 0) {
    recommendations.push('Use lighter CTA follow-ups for opened or delivered prospects with no reply.');
  }

  const topVariant = summary.topVariants[0];
  if (topVariant && topVariant.resultScore > 0) {
    recommendations.push(`Prioritize variant ${topVariant.variantKey} while monitoring reply quality.`);
  }

  const worstVariant = summary.worstVariants[0];
  if (worstVariant && worstVariant.resultScore < 0) {
    recommendations.push(`Pause or rewrite variant ${worstVariant.variantKey} until engagement recovers.`);
  }

  if (recommendations.length === 0) {
    recommendations.push('Keep collecting outreach events before changing variant policy.');
  }

  return recommendations;
}

function buildOutreachPerformanceReport(input: {
  snapshots?: OutreachPerformanceRow[];
  events?: OutreachPerformanceRow[];
}) {
  const snapshots = input.snapshots || [];
  const events = input.events || [];
  const variants = new Map<string, OutreachVariantPerformance>();

  function getVariant(row: OutreachPerformanceRow) {
    const variantKey = getVariantKey(row);
    const existing = variants.get(variantKey) || emptyVariant(variantKey);
    variants.set(variantKey, existing);
    return existing;
  }

  let resultScore = 0;
  let qualifiedReplies = 0;
  let positiveReplies = 0;
  let noOpen = 0;
  let noReply = 0;
  let delivered = 0;
  let attributedRows = 0;

  for (const snapshot of snapshots) {
    if (getVariantKey(snapshot) !== 'unknown') attributedRows += 1;
  }

  for (const event of events) {
    if (getVariantKey(event) !== 'unknown') attributedRows += 1;
  }

  for (const snapshot of snapshots) {
    const variant = getVariant(snapshot);
    const sent = numericValue(getRowValue(snapshot, ['sent']));
    const opened = numericValue(getRowValue(snapshot, ['opened', 'opens']));
    const replied = numericValue(getRowValue(snapshot, ['replied', 'replies']));
    const positive = numericValue(getRowValue(snapshot, ['positive_replies', 'positiveReplies']));
    const questions = numericValue(getRowValue(snapshot, ['question_replies', 'questionReplies']));
    const meetings = numericValue(getRowValue(snapshot, ['meetings_booked', 'meetingsBooked']));
    const score = numericValue(getRowValue(snapshot, ['result_score', 'resultScore']));

    variant.sent += sent;
    variant.opened += opened;
    variant.replied += replied;
    variant.positiveReplies += positive;
    variant.meetingsBooked += meetings;
    variant.resultScore += score;

    resultScore += score;
    delivered += sent;
    qualifiedReplies += positive + questions + meetings;
    positiveReplies += positive;
    noOpen += Math.max(0, sent - opened);
    noReply += Math.max(0, sent - replied);
  }

  const messageStates = new Map<string, { sent: boolean; opened: boolean; replied: boolean }>();

  for (const event of events) {
    const variant = getVariant(event);
    const rawEventType = String(getRowValue(event, ['event_type', 'eventType']) || '').toLowerCase();
    const eventName = String(getRowValue(event, ['event_name', 'eventName']) || '').toLowerCase();
    const eventType = rawEventType === 'automation' && eventName ? eventName : rawEventType || eventName;
    const messageId = String(
      getRowValue(event, [
        'outbound_email_id',
        'outboundEmailId',
        'provider_message_id',
        'providerMessageId',
        'email_log_id',
        'emailLogId',
        'id',
      ]) || ''
    );
    const state = messageStates.get(messageId) || { sent: false, opened: false, replied: false };
    const isNoOpenLifecycle = eventType.includes('no_open') || eventType.includes('no-open');
    const isNoReplyLifecycle = eventType.includes('no_reply') || eventType.includes('no-reply');

    if (eventType.includes('sent') || eventType.includes('delivered')) {
      variant.sent += 1;
      state.sent = true;
      delivered += 1;
      resultScore += 1;
      variant.resultScore += 1;
    }
    if (isNoOpenLifecycle) {
      resultScore -= 3;
      variant.resultScore -= 3;
    } else if (eventType.includes('open')) {
      variant.opened += 1;
      state.opened = true;
      resultScore += 2;
      variant.resultScore += 2;
    }
    if (eventType.includes('click')) {
      resultScore += 3;
      variant.resultScore += 3;
    }
    if (isNoReplyLifecycle) {
      resultScore -= 4;
      variant.resultScore -= 4;
    } else if (eventType.includes('reply')) {
      variant.replied += 1;
      state.replied = true;
      resultScore += 5;
      variant.resultScore += 5;
      qualifiedReplies += 1;
      if (eventType.includes('positive') || eventType.includes('qualified')) {
        variant.positiveReplies += 1;
        positiveReplies += 1;
        resultScore += 3;
        variant.resultScore += 3;
      }
    }
    if (eventType.includes('meeting')) {
      variant.meetingsBooked += 1;
      qualifiedReplies += 1;
      resultScore += 10;
      variant.resultScore += 10;
    }
    if (eventType.includes('bounce') || eventType.includes('failure') || eventType.includes('failed')) {
      resultScore -= 8;
      variant.resultScore -= 8;
    }
    if (eventType.includes('unsubscribe') || eventType.includes('complaint')) {
      resultScore -= 10;
      variant.resultScore -= 10;
    }

    if (messageId) messageStates.set(messageId, state);
  }

  if (events.length > 0) {
    for (const state of messageStates.values()) {
      if (state.sent && !state.opened) noOpen += 1;
      if (state.sent && !state.replied) noReply += 1;
    }
  }

  const variantList = Array.from(variants.values()).filter((variant) => variant.variantKey !== 'unknown' || variant.sent > 0);
  const topVariants = [...variantList]
    .sort((left, right) => right.resultScore - left.resultScore)
    .slice(0, 3);
  const worstVariants = [...variantList]
    .sort((left, right) => left.resultScore - right.resultScore)
    .slice(0, 3);
  const dataStatus: OutreachDataStatus = events.length === 0 && snapshots.length === 0 ? 'insufficient_data' : 'active';
  const rowCount = events.length + snapshots.length;

  return {
    dataStatus,
    eventCount: events.length,
    snapshotCount: snapshots.length,
    resultScore,
    scorePer100Delivered: delivered > 0 ? Math.round((resultScore / delivered) * 1000) / 10 : 0,
    qualifiedReplies,
    positiveReplies,
    noOpen,
    noReply,
    variantAttributionCoverage: rowCount > 0 ? percent(attributedRows, rowCount) : 0,
    topVariants,
    worstVariants,
    recommendations: buildRecommendations({ dataStatus, resultScore, noOpen, noReply, topVariants, worstVariants }),
  };
}

export function buildSalesFunnelReport(input: {
  leads: Lead[];
  followUpTasks: FollowUpTask[];
  quotes?: Quote[];
  contracts?: Contract[];
  automationEvents: AnalyticsEvent[];
  outboundEmailEvents?: OutreachPerformanceRow[];
  outreachPerformanceSnapshots?: OutreachPerformanceRow[];
  now?: Date;
}): SalesFunnelReport {
  const now = input.now || new Date();
  const soon = new Date(now.getTime() + 48 * 60 * 60 * 1000);
  const leads = input.leads;
  const quotes = input.quotes || [];
  const contracts = input.contracts || [];
  const automationEvents = input.automationEvents.filter(isAutomationEvent);
  const outreachEvents = [
    ...(input.outboundEmailEvents || []),
    ...input.automationEvents.filter((event) => {
      const eventName = String(event.event_name || '').toLowerCase();
      return eventName.includes('outreach') || eventName.includes('outbound_email');
    }),
  ];
  const outreachPerformance = buildOutreachPerformanceReport({
    snapshots: input.outreachPerformanceSnapshots || [],
    events: outreachEvents,
  });
  const funnelStages = countBy(leads, (lead) => lead.status);
  const revenueJourney = buildRevenueJourneySummary(leads);
  const followUpStatuses = countBy(input.followUpTasks, (task) => task.status);
  const pendingTasks = input.followUpTasks.filter((task) => task.status === 'pending');
  const dueTasks = pendingTasks.filter((task) => parseDate(task.due_at) <= now);
  const dueSoonTasks = pendingTasks.filter((task) => {
    const dueAt = parseDate(task.due_at);
    return dueAt > now && dueAt <= soon;
  });
  const stalePendingTasks = pendingTasks.filter((task) => hoursSince(task.due_at, now) >= STALE_PENDING_TASK_HOURS);

  const pendingQuoteApprovals = quotes.filter((quote) => quote.approval_status === 'pending');
  const pendingContractApprovals = contracts.filter((contract) => contract.approval_status === 'pending');
  const signedContracts = contracts.filter((contract) => contract.status === 'signed');
  const pendingKickoffApprovals = signedContracts.filter((contract) => contract.kickoff_plan_status === 'pending_approval');

  const stuckQuoteApprovals = pendingQuoteApprovals.filter((quote) =>
    isStuck(hoursSince(quote.quote_revision_requested_at || quote.created_at, now), QUOTE_APPROVAL_STUCK_HOURS)
  );
  const stuckContractApprovals = pendingContractApprovals.filter((contract) =>
    isStuck(
      hoursSince(contract.contract_revision_requested_at || contract.approval_requested_at || contract.created_at, now),
      CONTRACT_APPROVAL_STUCK_HOURS
    )
  );
  const stuckKickoffApprovals = pendingKickoffApprovals.filter((contract) =>
    isStuck(
      hoursSince(contract.kickoff_plan_revision_requested_at || contract.kickoff_plan_requested_at || contract.signed_at, now),
      KICKOFF_APPROVAL_STUCK_HOURS
    )
  );
  const stalledContracts = contracts.filter((contract) => {
    if (['signed', 'declined', 'cancelled', 'expired'].includes(contract.status)) return false;
    const anchor =
      contract.contract_revision_requested_at ||
      contract.approval_requested_at ||
      contract.approved_at ||
      contract.created_at;
    return isStuck(hoursSince(anchor, now), STALLED_CONTRACT_HOURS);
  });

  const onboardingStarted = signedContracts.filter((contract) => contract.onboarding_started_at);
  const kickoffEmailsSent = signedContracts.filter((contract) =>
    contract.onboarding_email_sent_at || contract.onboarding_email_status === 'sent'
  );
  const kickoffPlansSent = signedContracts.filter((contract) => contract.kickoff_plan_status === 'sent');
  const kickoffEmailsPending = signedContracts.filter((contract) =>
    !contract.onboarding_email_sent_at && contract.onboarding_email_status !== 'sent'
  );
  const handoffRepliesReceived = signedContracts.filter((contract) => contract.onboarding_reply_received_at);
  const handoffPartial = signedContracts.filter((contract) => contract.onboarding_handoff_status === 'details_received');
  const handoffComplete = signedContracts.filter((contract) => contract.onboarding_handoff_status === 'complete');
  const ownerAssigned = signedContracts.filter((contract) => contract.implementation_owner_assigned_at);
  const implementationChecklistsReady = signedContracts.filter(
    (contract) => Array.isArray(contract.implementation_checklist) && contract.implementation_checklist.length > 0
  );
  const kickoffSchedulingQueued = signedContracts.filter((contract) => contract.kickoff_meeting_status === 'pending_schedule');
  const kickoffScheduled = signedContracts.filter((contract) => contract.kickoff_meeting_status === 'scheduled');
  const deliveryFailed = signedContracts.filter((contract) => contract.delivery_status === 'kickoff_delivery_failed');
  const deliveryStatusCounts = countBy(signedContracts, (contract) => contract.delivery_status || 'not_started');
  const stalledHandoffs = signedContracts.filter((contract) => {
    if (!(contract.onboarding_email_sent_at || contract.onboarding_email_status === 'sent')) {
      const signedAt = parseDate(contract.signed_at || contract.onboarding_started_at);
      return signedAt.getTime() > 0 && now.getTime() - signedAt.getTime() > 24 * 60 * 60 * 1000;
    }

    if (contract.onboarding_handoff_status === 'complete') return false;

    const anchor = parseDate(
      contract.onboarding_reply_received_at ||
      contract.onboarding_email_sent_at ||
      contract.onboarding_started_at ||
      contract.signed_at
    );
    return anchor.getTime() > 0 && now.getTime() - anchor.getTime() > 72 * 60 * 60 * 1000;
  });

  const recentAutomationRuns = automationEvents
    .filter((event) => event.event_name === 'followup_run')
    .sort((a, b) => parseDate(b.created_at).getTime() - parseDate(a.created_at).getTime())
    .slice(0, 10)
    .map((event) => ({
      id: event.id,
      created_at: event.created_at,
      processed: Number(event.data?.processed || 0),
      sent: Number(event.data?.sent || 0),
      tasksProcessed: Number(event.data?.tasksProcessed || 0),
      tasksCompleted: Number(event.data?.tasksCompleted || 0),
      tasksSent: Number(event.data?.tasksSent || 0),
      tasksFailedPermanent: Number(event.data?.tasksFailedPermanent || 0),
      taskRetriesScheduled: Number(event.data?.taskRetriesScheduled || 0),
      cleanupCancelledTasks: Number(event.data?.cleanupCancelledTasks || 0),
    }));

  const failedAutomationRuns = recentAutomationRuns.filter((run) => run.tasksFailedPermanent > 0).length;
  const deadTasks = automationEvents.filter((event) => event.event_name === 'automation_task_dead').length;
  const retryingTasks = automationEvents.filter((event) => event.event_name === 'automation_task_retry_scheduled').length;

  const customers = leads.filter((lead) => CUSTOMER_STATUSES.has(lead.status)).length;
  const failedFollowUps = followUpStatuses.failed || 0;
  const pendingFollowUps = followUpStatuses.pending || 0;
  const dueFollowUps = dueTasks.length;
  const recentRuns = recentAutomationRuns.length;

  const approvalQueueHealth: QueueHealth =
    stuckQuoteApprovals.length > 0 ||
    stuckContractApprovals.length > 0 ||
    stuckKickoffApprovals.length > 0 ||
    stalledContracts.length > 0
      ? 'critical'
      : pendingQuoteApprovals.length > 0 ||
          pendingContractApprovals.length > 0 ||
          pendingKickoffApprovals.length > 0
        ? 'attention'
        : 'healthy';

  const sourceGroups = new Map<string, Lead[]>();
  for (const lead of leads) {
    const source = lead.source || 'unknown';
    sourceGroups.set(source, [...(sourceGroups.get(source) || []), lead]);
  }

  const bySource = Array.from(sourceGroups.entries())
    .map(([source, sourceLeads]) => {
      const sourceCustomers = sourceLeads.filter((lead) => CUSTOMER_STATUSES.has(lead.status)).length;
      return {
        source,
        totalLeads: sourceLeads.length,
        customers: sourceCustomers,
        hotLeads: sourceLeads.filter((lead) => (lead.score || 0) >= 8).length,
        conversionRate: percent(sourceCustomers, sourceLeads.length),
      };
    })
    .sort((left, right) => right.totalLeads - left.totalLeads);

  const byStage = Object.entries(funnelStages)
    .map(([stage, count]) => ({
      stage,
      count,
      share: percent(count, leads.length),
    }))
    .sort((left, right) => right.count - left.count);

  const exceptions = [
    {
      type: 'stuck_approvals',
      label: 'Stuck approvals',
      count: stuckQuoteApprovals.length + stuckContractApprovals.length + stuckKickoffApprovals.length,
      severity:
        stuckQuoteApprovals.length + stuckContractApprovals.length + stuckKickoffApprovals.length > 0
          ? 'critical'
          : 'info',
    },
    {
      type: 'stalled_contracts',
      label: 'Stalled contracts',
      count: stalledContracts.length,
      severity: stalledContracts.length > 0 ? 'warning' : 'info',
    },
    {
      type: 'failed_followups',
      label: 'Failed follow-ups',
      count: failedFollowUps,
      severity: failedFollowUps > 0 ? 'critical' : 'info',
    },
    {
      type: 'dead_tasks',
      label: 'Dead automation tasks',
      count: deadTasks,
      severity: deadTasks > 0 ? 'critical' : 'info',
    },
    {
      type: 'stale_pending_tasks',
      label: 'Stale pending tasks',
      count: stalePendingTasks.length,
      severity: stalePendingTasks.length > 0 ? 'warning' : 'info',
    },
    {
      type: 'delivery_failures',
      label: 'Delivery handoff failures',
      count: deliveryFailed.length,
      severity: deliveryFailed.length > 0 ? 'critical' : 'info',
    },
    {
      type: 'delivery_missing_owner',
      label: 'Missing delivery owner',
      count: kickoffPlansSent.filter((contract) => !contract.implementation_owner_assigned_at).length,
      severity: kickoffPlansSent.some((contract) => !contract.implementation_owner_assigned_at) ? 'warning' : 'info',
    },
    {
      type: 'onboarding_handoff_incomplete',
      label: 'Onboarding handoff incomplete',
      count: signedContracts.length - handoffComplete.length,
      severity:
        stalledHandoffs.length > 0
          ? 'critical'
          : signedContracts.length - handoffComplete.length > 0
            ? 'warning'
            : 'info',
    },
  ] as SalesFunnelReport['exceptions'];

  return {
    generatedAt: now.toISOString(),
    totals: {
      totalLeads: leads.length,
      activeLeads: leads.filter((lead) => ACTIVE_STATUSES.has(lead.status)).length,
      hotLeads: leads.filter((lead) => (lead.score || 0) >= 8).length,
      customers,
      lost: funnelStages.lost || 0,
      conversionRate: percent(customers, leads.length),
    },
    funnelStages,
    revenueJourney,
    followUpQueue: {
      total: input.followUpTasks.length,
      pending: pendingFollowUps,
      due: dueFollowUps,
      dueSoon: dueSoonTasks.length,
      completed: followUpStatuses.completed || 0,
      failed: failedFollowUps,
      cancelled: followUpStatuses.cancelled || 0,
    },
    approvals: {
      pendingQuoteApprovals: pendingQuoteApprovals.length,
      pendingContractApprovals: pendingContractApprovals.length,
      pendingKickoffApprovals: pendingKickoffApprovals.length,
      stuckQuoteApprovals: stuckQuoteApprovals.length,
      stuckContractApprovals: stuckContractApprovals.length,
      stuckKickoffApprovals: stuckKickoffApprovals.length,
      stalledContracts: stalledContracts.length,
      approvalQueueHealth,
    },
    onboarding: {
      pendingContractApprovals: pendingContractApprovals.length,
      pendingKickoffApprovals: pendingKickoffApprovals.length,
      signedContracts: signedContracts.length,
      started: onboardingStarted.length,
      kickoffEmailsSent: kickoffEmailsSent.length,
      kickoffPlansSent: kickoffPlansSent.length,
      kickoffEmailsPending: kickoffEmailsPending.length,
      handoffRepliesReceived: handoffRepliesReceived.length,
      handoffPartial: handoffPartial.length,
      handoffComplete: handoffComplete.length,
      stalledHandoffs: stalledHandoffs.length,
    },
    automationHealth: {
      status:
        failedFollowUps > 0 ||
        dueFollowUps > 0 ||
        failedAutomationRuns > 0 ||
        deadTasks > 0 ||
        stalePendingTasks.length > 0
          ? 'attention'
          : recentRuns > 0
            ? 'healthy'
            : 'idle',
      recentRuns,
      processedLeads: recentAutomationRuns.reduce((sum, run) => sum + run.processed, 0),
      emailsSent: recentAutomationRuns.reduce((sum, run) => sum + run.sent + run.tasksSent, 0),
      pendingFollowUps,
      dueFollowUps,
      failedFollowUps,
      failedAutomationRuns,
      deadTasks,
      stalePendingTasks: stalePendingTasks.length,
      retryingTasks,
    },
    delivery: {
      ownerAssigned: ownerAssigned.length,
      implementationChecklistsReady: implementationChecklistsReady.length,
      kickoffSchedulingQueued: kickoffSchedulingQueued.length,
      kickoffScheduled: kickoffScheduled.length,
      deliveryFailed: deliveryFailed.length,
      byStatus: Object.entries(deliveryStatusCounts)
        .map(([status, count]) => ({ status, count }))
        .sort((left, right) => right.count - left.count),
    },
    conversion: {
      bySource,
      byStage,
    },
    outreachPerformance,
    exceptions,
    recentAutomationRuns,
  };
}

function isAutomationEvent(event: AnalyticsEvent) {
  return event.event_type === 'automation' || event.data?.logical_event_type === 'automation';
}
