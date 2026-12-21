import { db, type AgentTask, type SuppressionEntry } from './database';
import type { BusinessOpportunity } from './businessOpportunityAgent';
import { evaluateBusinessOpportunitySendQuality } from './businessOpportunityQualityGate';
import { approveAndSendBusinessOpportunity, buildBusinessOpportunityQualityInput } from './businessOpportunitySender';

export const BUSINESS_OPPORTUNITY_AUTO_SENDER = 'business_opportunity_auto_sender';
export const OUTBOUND_REAL_SENDS_ENV = 'OUTBOUND_REAL_SENDS_ENABLED';
const AUTO_SEND_LIVE_SEND_ENV = 'BUSINESS_OPPORTUNITY_LIVE_SENDS';
const BUSINESS_OPPORTUNITY_ENTITY = 'business_opportunity';
const BUSINESS_OPPORTUNITY_AGENT = 'business_opportunity_agent';
const AUTO_SEND_RUN_ENTITY = 'business_opportunity_auto_send_run';
const DEFAULT_DAILY_SEND_LIMIT = 50;
const DEFAULT_BATCH_SEND_LIMIT = 10;
const MAX_BATCH_SEND_LIMIT = 50;
const IST_OFFSET_MINUTES = 5 * 60 + 30;
const DEFAULT_STALE_DELIVERY_ATTEMPT_MINUTES = 60;

const PERSONAL_EMAIL_DOMAINS = new Set([
  'aol.com',
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'icloud.com',
  'live.com',
  'me.com',
  'msn.com',
  'outlook.com',
  'proton.me',
  'protonmail.com',
  'rediffmail.com',
  'yahoo.com',
  'ymail.com',
]);
const BUSINESS_INQUIRY_EMAIL_LOCAL_PARTS = new Set([
  'admin',
  'bookings',
  'business',
  'contact',
  'customerservice',
  'enquiries',
  'hello',
  'info',
  'inquiries',
  'inquiry',
  'office',
  'partnerships',
  'sales',
  'service',
  'support',
  'team',
]);
const BLOCKED_OUTBOUND_EMAIL_LOCAL_PARTS = new Set([
  'career',
  'careers',
  'cv',
  'hr',
  'hiring',
  'job',
  'jobs',
  'press',
  'privacy',
  'recruiting',
  'recruitment',
  'resume',
  'resumes',
  'talent',
]);

const CONTACTED_OUTBOUND_STATUSES = new Set([
  'sent',
  'delivered',
  'opened',
  'clicked',
  'replied',
]);

export interface BusinessOpportunityAutoSendOptions {
  runId?: string;
  source?: string;
  sourceRunId?: string;
  limit?: number;
  dailyLimit?: number;
  dryRun?: boolean;
}

export interface BusinessOpportunityAutoSendItem {
  task_id: string;
  opportunity_id: string;
  company_name: string;
  email: string;
  decision: 'sent' | 'skipped' | 'failed';
  reason?: string;
  sent_at?: string;
  message_id?: string;
  lead_id?: string;
}

export interface BusinessOpportunityAutoSendResult {
  success: boolean;
  run_id: string;
  generated_at: string;
  source: string;
  live_send_enabled: boolean;
  outbound_real_sends_enabled: boolean;
  dry_run: boolean;
  source_run_id?: string;
  daily_limit: number;
  batch_limit: number;
  sent_today_before: number;
  remaining_capacity_before: number;
  candidates: number;
  candidate_diagnostics: BusinessOpportunityCandidateDiagnostics;
  sent: number;
  skipped: number;
  failed: number;
  results: BusinessOpportunityAutoSendItem[];
  run_task_id?: string;
}

export interface BusinessOpportunityCandidateDiagnostics {
  total_opportunities: number;
  eligible: number;
  blocked: number;
  by_reason: Record<string, number>;
  provider_audit_required: number;
  stale_delivery_attempts: number;
  already_contacted_from_outbound_record: number;
}

export async function runBusinessOpportunityAutoSend(
  options: BusinessOpportunityAutoSendOptions = {}
): Promise<BusinessOpportunityAutoSendResult> {
  const generatedAt = new Date().toISOString();
  const runId = options.runId || `${BUSINESS_OPPORTUNITY_AUTO_SENDER}-${Date.now()}`;
  const source = options.source || BUSINESS_OPPORTUNITY_AUTO_SENDER;
  const dailyLimit = resolveLimit(
    options.dailyLimit,
    process.env.BUSINESS_OPPORTUNITY_DAILY_SEND_LIMIT || process.env.OUTBOUND_DAILY_SEND_LIMIT,
    DEFAULT_DAILY_SEND_LIMIT,
    MAX_BATCH_SEND_LIMIT
  );
  const batchLimit = resolveLimit(
    options.limit,
    process.env.BUSINESS_OPPORTUNITY_BATCH_SEND_LIMIT,
    DEFAULT_BATCH_SEND_LIMIT,
    MAX_BATCH_SEND_LIMIT
  );
  const liveSendEnabled = process.env[AUTO_SEND_LIVE_SEND_ENV] === 'true';
  const outboundRealSendsEnabled = process.env[OUTBOUND_REAL_SENDS_ENV] === 'true';
  const dryRun = options.dryRun === true;
  const runTask = await db.agentTasks.create({
    agent_name: BUSINESS_OPPORTUNITY_AUTO_SENDER,
    entity_type: AUTO_SEND_RUN_ENTITY,
    entity_id: runId,
    status: 'running',
    input: {
      source,
      source_run_id: options.sourceRunId,
      daily_limit: dailyLimit,
      batch_limit: batchLimit,
      dry_run: dryRun,
    },
    output: {
      ...buildAutoSendSummary({
        runId,
        generatedAt,
        source,
        liveSendEnabled,
        outboundRealSendsEnabled,
        dryRun,
        sourceRunId: options.sourceRunId,
        dailyLimit,
        batchLimit,
        sentTodayBefore: 0,
        remainingCapacityBefore: 0,
        candidates: 0,
        candidateDiagnostics: emptyCandidateDiagnostics(),
        results: [],
      }),
      phase: 'started',
    },
    confidence: 0.5,
    quality_score: 0.5,
    quality_flags: ['auto_sender_started'],
    manager_decision: 'auto_sender_running',
    requires_human_approval: false,
    started_at: generatedAt,
  });

  let sentTodayBefore = 0;
  let remainingCapacityBefore = 0;
  let candidateDiagnostics = emptyCandidateDiagnostics();
  let candidateCount = 0;
  const results: BusinessOpportunityAutoSendItem[] = [];

  try {
    sentTodayBefore = await countSentToday();
    remainingCapacityBefore = Math.max(0, dailyLimit - sentTodayBefore);
    const tasks = await db.agentTasks.list({
      agentName: BUSINESS_OPPORTUNITY_AGENT,
      entityType: BUSINESS_OPPORTUNITY_ENTITY,
      limit: 1000,
      orderBy: 'created_at',
      orderDirection: 'asc',
    });
    const suppressionEntries = await db.suppressionList.list({ limit: 5000 });
    const outboundEmailsByTaskId = await listOutboundEmailsByTaskId();
    const inspectedCandidates = filterCandidateTasks(tasks, options.sourceRunId)
      .map((task) => inspectTask(task, suppressionEntries, {
        now: new Date(generatedAt),
        outboundEmailsByTaskId,
      }));
    candidateDiagnostics = summarizeCandidateDiagnostics(inspectedCandidates);
    const candidates = inspectedCandidates.filter((candidate) => candidate.eligible);
    candidateCount = candidates.length;
    const batch = candidates.slice(0, batchLimit);

    await recordAutoSendProgress({
      taskId: runTask.id,
      phase: 'candidate_inspection_completed',
      summary: buildAutoSendSummary({
        runId,
        generatedAt,
        source,
        liveSendEnabled,
        outboundRealSendsEnabled,
        dryRun,
        sourceRunId: options.sourceRunId,
        dailyLimit,
        batchLimit,
        sentTodayBefore,
        remainingCapacityBefore,
        candidates: candidateCount,
        candidateDiagnostics,
        results,
      }),
    });

    if (!liveSendEnabled) {
      results.push(...batch.map((candidate) => skipped(candidate, 'live_send_disabled')));
      await recordAutoSendProgress({
        taskId: runTask.id,
        phase: 'send_skipped_live_send_disabled',
        summary: buildAutoSendSummary({
          runId,
          generatedAt,
          source,
          liveSendEnabled,
          outboundRealSendsEnabled,
          dryRun,
          sourceRunId: options.sourceRunId,
          dailyLimit,
          batchLimit,
          sentTodayBefore,
          remainingCapacityBefore,
          candidates: candidateCount,
          candidateDiagnostics,
          results,
        }),
      });
    } else if (!outboundRealSendsEnabled) {
      results.push(...batch.map((candidate) => skipped(candidate, 'outbound_real_sends_disabled')));
      await recordAutoSendProgress({
        taskId: runTask.id,
        phase: 'send_skipped_outbound_real_sends_disabled',
        summary: buildAutoSendSummary({
          runId,
          generatedAt,
          source,
          liveSendEnabled,
          outboundRealSendsEnabled,
          dryRun,
          sourceRunId: options.sourceRunId,
          dailyLimit,
          batchLimit,
          sentTodayBefore,
          remainingCapacityBefore,
          candidates: candidateCount,
          candidateDiagnostics,
          results,
        }),
      });
    } else if (dryRun) {
      results.push(...batch.map((candidate) => skipped(candidate, 'dry_run')));
      await recordAutoSendProgress({
        taskId: runTask.id,
        phase: 'send_skipped_dry_run',
        summary: buildAutoSendSummary({
          runId,
          generatedAt,
          source,
          liveSendEnabled,
          outboundRealSendsEnabled,
          dryRun,
          sourceRunId: options.sourceRunId,
          dailyLimit,
          batchLimit,
          sentTodayBefore,
          remainingCapacityBefore,
          candidates: candidateCount,
          candidateDiagnostics,
          results,
        }),
      });
    } else if (remainingCapacityBefore <= 0) {
      results.push(...batch.map((candidate) => skipped(candidate, 'daily_limit_reached')));
      await recordAutoSendProgress({
        taskId: runTask.id,
        phase: 'send_skipped_daily_limit_reached',
        summary: buildAutoSendSummary({
          runId,
          generatedAt,
          source,
          liveSendEnabled,
          outboundRealSendsEnabled,
          dryRun,
          sourceRunId: options.sourceRunId,
          dailyLimit,
          batchLimit,
          sentTodayBefore,
          remainingCapacityBefore,
          candidates: candidateCount,
          candidateDiagnostics,
          results,
        }),
      });
    } else {
      const sendable = batch.slice(0, remainingCapacityBefore);
      const overLimit = batch.slice(remainingCapacityBefore);

      for (const candidate of sendable) {
        const alreadyContacted = await hasExistingSentLead(candidate.email);
        if (alreadyContacted) {
          results.push(skipped(candidate, 'already_contacted'));
          await recordAutoSendProgress({
            taskId: runTask.id,
            phase: 'sending',
            summary: buildAutoSendSummary({
              runId,
              generatedAt,
              source,
              liveSendEnabled,
              outboundRealSendsEnabled,
              dryRun,
              sourceRunId: options.sourceRunId,
              dailyLimit,
              batchLimit,
              sentTodayBefore,
              remainingCapacityBefore,
              candidates: candidateCount,
              candidateDiagnostics,
              results,
            }),
          });
          continue;
        }

        try {
          const result = await approveAndSendBusinessOpportunity({
            taskId: candidate.task.id,
            approvedBy: BUSINESS_OPPORTUNITY_AUTO_SENDER,
            approverEmail: process.env.OUTBOUND_REPLY_TO || process.env.EMAIL_REPLY_TO,
            adminNotes: `Auto-sent by ${source}.`,
          });

          results.push({
            task_id: candidate.task.id,
            opportunity_id: candidate.opportunity.opportunity_id,
            company_name: candidate.opportunity.company_name,
            email: candidate.email,
            decision: 'sent',
            sent_at: result.sentAt,
            message_id: result.messageId,
            lead_id: result.lead.id,
          });
        } catch (error) {
          results.push({
            task_id: candidate.task.id,
            opportunity_id: candidate.opportunity.opportunity_id,
            company_name: candidate.opportunity.company_name,
            email: candidate.email,
            decision: 'failed',
            reason: error instanceof Error ? error.message : 'send_failed',
          });
        }

        await recordAutoSendProgress({
          taskId: runTask.id,
          phase: 'sending',
          summary: buildAutoSendSummary({
            runId,
            generatedAt,
            source,
            liveSendEnabled,
            outboundRealSendsEnabled,
            dryRun,
            sourceRunId: options.sourceRunId,
            dailyLimit,
            batchLimit,
            sentTodayBefore,
            remainingCapacityBefore,
            candidates: candidateCount,
            candidateDiagnostics,
            results,
          }),
        });
      }

      results.push(...overLimit.map((candidate) => skipped(candidate, 'daily_limit_reached')));
      if (overLimit.length > 0) {
        await recordAutoSendProgress({
          taskId: runTask.id,
          phase: 'daily_limit_overflow_recorded',
          summary: buildAutoSendSummary({
            runId,
            generatedAt,
            source,
            liveSendEnabled,
            outboundRealSendsEnabled,
            dryRun,
            sourceRunId: options.sourceRunId,
            dailyLimit,
            batchLimit,
            sentTodayBefore,
            remainingCapacityBefore,
            candidates: candidateCount,
            candidateDiagnostics,
            results,
          }),
        });
      }
    }

    const summary = buildAutoSendSummary({
      runId,
      generatedAt,
      source,
      liveSendEnabled,
      outboundRealSendsEnabled,
      dryRun,
      sourceRunId: options.sourceRunId,
      dailyLimit,
      batchLimit,
      sentTodayBefore,
      remainingCapacityBefore,
      candidates: candidateCount,
      candidateDiagnostics,
      results,
    });
    const qualityFlags = summarizeQualityFlags(summary);

    await db.agentTasks.update(runTask.id, {
      status: summary.success ? 'completed' : 'needs_review',
      output: {
        ...summary,
        phase: 'completed',
        run_task_id: runTask.id,
      },
      confidence: qualityFlags.length > 0 ? 0.6 : 1,
      quality_score: qualityFlags.length > 0 ? 0.6 : 1,
      quality_flags: qualityFlags,
      manager_decision: summarizeManagerDecision(summary),
      requires_human_approval: false,
      completed_at: new Date().toISOString(),
    });

    return {
      ...summary,
      run_task_id: runTask.id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'auto_sender_run_failed';
    const failedSummary = {
      ...buildAutoSendSummary({
        runId,
        generatedAt,
        source,
        liveSendEnabled,
        outboundRealSendsEnabled,
        dryRun,
        sourceRunId: options.sourceRunId,
        dailyLimit,
        batchLimit,
        sentTodayBefore,
        remainingCapacityBefore,
        candidates: candidateCount,
        candidateDiagnostics,
        results,
      }),
      success: false,
      error: message,
      phase: 'failed',
      run_task_id: runTask.id,
    };

    try {
      await db.agentTasks.update(runTask.id, {
        status: 'failed',
        error: message,
        output: failedSummary,
        confidence: 0.2,
        quality_score: 0.2,
        quality_flags: ['auto_sender_run_failed_before_completion'],
        manager_decision: 'auto_sender_run_failed',
        requires_human_approval: true,
        completed_at: new Date().toISOString(),
      });
    } catch (updateError) {
      console.error('Auto-sender failed to update failed run task:', updateError);
    }

    throw error;
  }
}

function emptyCandidateDiagnostics(): BusinessOpportunityCandidateDiagnostics {
  return {
    total_opportunities: 0,
    eligible: 0,
    blocked: 0,
    by_reason: {},
    provider_audit_required: 0,
    stale_delivery_attempts: 0,
    already_contacted_from_outbound_record: 0,
  };
}

function buildAutoSendSummary(input: {
  runId: string;
  generatedAt: string;
  source: string;
  liveSendEnabled: boolean;
  outboundRealSendsEnabled: boolean;
  dryRun: boolean;
  sourceRunId?: string;
  dailyLimit: number;
  batchLimit: number;
  sentTodayBefore: number;
  remainingCapacityBefore: number;
  candidates: number;
  candidateDiagnostics: BusinessOpportunityCandidateDiagnostics;
  results: BusinessOpportunityAutoSendItem[];
}): BusinessOpportunityAutoSendResult {
  return {
    success: input.results.every((item) => item.decision !== 'failed') && !hasProductivityBlocker({
      liveSendEnabled: input.liveSendEnabled,
      outboundRealSendsEnabled: input.outboundRealSendsEnabled,
      dryRun: input.dryRun,
      candidateDiagnostics: input.candidateDiagnostics,
    }),
    run_id: input.runId,
    generated_at: input.generatedAt,
    source: input.source,
    live_send_enabled: input.liveSendEnabled,
    outbound_real_sends_enabled: input.outboundRealSendsEnabled,
    dry_run: input.dryRun,
    source_run_id: input.sourceRunId,
    daily_limit: input.dailyLimit,
    batch_limit: input.batchLimit,
    sent_today_before: input.sentTodayBefore,
    remaining_capacity_before: input.remainingCapacityBefore,
    candidates: input.candidates,
    candidate_diagnostics: input.candidateDiagnostics,
    sent: input.results.filter((item) => item.decision === 'sent').length,
    skipped: input.results.filter((item) => item.decision === 'skipped').length,
    failed: input.results.filter((item) => item.decision === 'failed').length,
    results: input.results,
  };
}

async function recordAutoSendProgress(input: {
  taskId: string;
  phase: string;
  summary: BusinessOpportunityAutoSendResult;
}) {
  await db.agentTasks.update(input.taskId, {
    status: 'running',
    output: {
      ...input.summary,
      phase: input.phase,
      run_task_id: input.taskId,
    },
    manager_decision: 'auto_sender_running',
    requires_human_approval: false,
  });
}

function filterCandidateTasks(tasks: AgentTask[], sourceRunId?: string) {
  return tasks.filter((task) => {
    const opportunity = task.output?.opportunity as BusinessOpportunity | undefined;
    if (!opportunity) return false;
    if (sourceRunId && opportunity.source_run_id !== sourceRunId && task.input?.source_run_id !== sourceRunId) return false;
    return true;
  });
}

function inspectTask(
  task: AgentTask,
  suppressionEntries: SuppressionEntry[],
  context?: {
    now?: Date;
    outboundEmailsByTaskId?: Map<string, any[]>;
  }
) {
  const opportunity = task.output?.opportunity as BusinessOpportunity;
  const email = normalizeEmail(opportunity.proposal_outreach?.to || opportunity.publicly_listed_business_email);
  const domain = getEmailDomain(email);
  const outboundRecords = context?.outboundEmailsByTaskId?.get(task.id) || [];
  const contactedOutboundRecord = outboundRecords.find((record) =>
    CONTACTED_OUTBOUND_STATUSES.has(String(record.status || '').toLowerCase()) ||
    Boolean(record.sent_at)
  );
  const failedOutboundRecord = outboundRecords.find((record) =>
    ['failed', 'bounced', 'blocked'].includes(String(record.status || '').toLowerCase())
  );
  const base = {
    task,
    opportunity,
    email,
    eligible: false,
    reason: '',
    deliveryAttemptAgeMinutes: undefined as number | undefined,
  };

  if (task.output?.sent_outreach || opportunity.send_status === 'sent') {
    return { ...base, reason: 'already_sent' };
  }

  if (contactedOutboundRecord) {
    return { ...base, reason: 'already_sent_outbound_record' };
  }

  if (failedOutboundRecord) {
    return { ...base, reason: 'failed_outbound_record_needs_review' };
  }

  if (task.output?.outreach_delivery_attempt?.started_at && !task.output?.sent_outreach) {
    const ageMinutes = getDeliveryAttemptAgeMinutes(
      task.output.outreach_delivery_attempt.started_at,
      context?.now || new Date()
    );
    const isStale = typeof ageMinutes === 'number' && ageMinutes >= DEFAULT_STALE_DELIVERY_ATTEMPT_MINUTES;
    return {
      ...base,
      reason: isStale ? 'stale_delivery_attempt_needs_provider_audit' : 'delivery_attempt_needs_review',
      deliveryAttemptAgeMinutes: ageMinutes,
    };
  }

  if (opportunity.fit_decision !== 'send_ready' ||
      !['draft_ready_for_approval', 'approved_for_outreach'].includes(opportunity.send_status)) {
    return { ...base, reason: 'not_send_ready' };
  }

  if (opportunity.campaign_preset_id && opportunity.campaign_preset_id !== 'recruitment_staffing') {
    return { ...base, reason: 'campaign_profile_not_active' };
  }
  const targetProfile = opportunity.target_profile;
  if (!targetProfile || targetProfile.company_size !== '10–100 employees' ||
      !targetProfile.target_markets?.length || !/recruitment|staffing/i.test(targetProfile.industry)) {
    return { ...base, reason: 'target_profile_missing' };
  }

  if (!email || !isValidEmail(email)) {
    return { ...base, reason: 'invalid_email' };
  }

  if (!domain || PERSONAL_EMAIL_DOMAINS.has(domain)) {
    return { ...base, reason: 'personal_email_domain' };
  }

  if (!isBusinessInquiryMailbox(email)) {
    return { ...base, reason: 'non_business_inquiry_mailbox' };
  }

  if (opportunity.safety_flags.length > 0) {
    return { ...base, reason: 'safety_flags' };
  }

  const quality = evaluateBusinessOpportunitySendQuality(buildBusinessOpportunityQualityInput(opportunity));
  if (!quality.send_ready) {
    return { ...base, reason: 'outreach_quality_gate_failed', quality };
  }

  if (isSuppressed(email, domain, suppressionEntries)) {
    return { ...base, reason: 'suppressed' };
  }

  return {
    ...base,
    eligible: true,
  };
}

async function listOutboundEmailsByTaskId() {
  const records = await db.outboundEmails.list({ limit: 5000 });
  return records.reduce((map, record) => {
    if (!record.agent_task_id) return map;
    const existing = map.get(record.agent_task_id) || [];
    existing.push(record);
    map.set(record.agent_task_id, existing);
    return map;
  }, new Map<string, typeof records>());
}

function summarizeCandidateDiagnostics(candidates: Array<ReturnType<typeof inspectTask>>): BusinessOpportunityCandidateDiagnostics {
  const byReason: Record<string, number> = {};

  for (const candidate of candidates) {
    const reason = candidate.eligible ? 'eligible' : candidate.reason || 'unknown';
    byReason[reason] = (byReason[reason] || 0) + 1;
  }

  const staleDeliveryAttempts = byReason.stale_delivery_attempt_needs_provider_audit || 0;

  return {
    total_opportunities: candidates.length,
    eligible: candidates.filter((candidate) => candidate.eligible).length,
    blocked: candidates.filter((candidate) => !candidate.eligible).length,
    by_reason: byReason,
    provider_audit_required: staleDeliveryAttempts + (byReason.failed_outbound_record_needs_review || 0),
    stale_delivery_attempts: staleDeliveryAttempts,
    already_contacted_from_outbound_record: byReason.already_sent_outbound_record || 0,
  };
}

function skipped(
  candidate: ReturnType<typeof inspectTask>,
  reason: string
): BusinessOpportunityAutoSendItem {
  return {
    task_id: candidate.task.id,
    opportunity_id: candidate.opportunity.opportunity_id,
    company_name: candidate.opportunity.company_name,
    email: candidate.email,
    decision: 'skipped',
    reason,
  };
}

async function countSentToday() {
  const { start, end } = getIstDayWindow();
  const sent = await db.outboundEmails.list({
    sentAfter: start.toISOString(),
    sentBefore: end.toISOString(),
    limit: 1000,
  });
  return sent.length;
}

export function getIstDayWindow(now = new Date()) {
  const shifted = new Date(now.getTime() + IST_OFFSET_MINUTES * 60 * 1000);
  const start = new Date(Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    0,
    0,
    0,
    0
  ));
  const utcStart = new Date(start.getTime() - IST_OFFSET_MINUTES * 60 * 1000);
  const utcEnd = new Date(utcStart.getTime() + 24 * 60 * 60 * 1000);

  return { start: utcStart, end: utcEnd };
}

async function hasExistingSentLead(email: string) {
  const lead = await db.leads.getByEmail(email);
  return Boolean(lead?.last_email_sent_at);
}

function isSuppressed(email: string, domain: string, entries: SuppressionEntry[]) {
  return entries.some((entry) => {
    const entryEmail = normalizeEmail(entry.email);
    const entryDomain = normalizeDomain(entry.domain);
    return (entryEmail && entryEmail === email) || (entryDomain && entryDomain === domain);
  });
}

function resolveLimit(optionValue: unknown, envValue: unknown, fallback: number, max: number) {
  const value = Number(optionValue ?? envValue ?? fallback);
  if (!Number.isFinite(value)) return fallback;
  return Math.max(1, Math.min(Math.floor(value), max));
}

function normalizeEmail(value?: string | null) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function normalizeDomain(value?: string | null) {
  if (typeof value !== 'string') return '';
  return value.trim().toLowerCase().replace(/^@/, '');
}

function getEmailDomain(email: string) {
  return normalizeDomain(email.split('@')[1]);
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isBusinessInquiryMailbox(email: string) {
  const localPart = email.split('@')[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
  if (!localPart || BLOCKED_OUTBOUND_EMAIL_LOCAL_PARTS.has(localPart)) return false;
  return BUSINESS_INQUIRY_EMAIL_LOCAL_PARTS.has(localPart) || localPart.length >= 4;
}

function getDeliveryAttemptAgeMinutes(startedAt: unknown, nowDate: Date) {
  if (typeof startedAt !== 'string' || !startedAt.trim()) return undefined;
  const started = new Date(startedAt);
  if (Number.isNaN(started.getTime())) return undefined;
  return Math.max(0, Math.floor((nowDate.getTime() - started.getTime()) / (60 * 1000)));
}

function summarizeQualityFlags(summary: BusinessOpportunityAutoSendResult) {
  const flags = [];
  if (summary.failed > 0) flags.push('one_or_more_auto_sends_failed');
  if (!summary.live_send_enabled) flags.push('business_opportunity_live_sends_disabled');
  if (!summary.outbound_real_sends_enabled) flags.push('outbound_real_sends_disabled');
  if (summary.dry_run) flags.push('auto_sender_dry_run_no_emails_sent');
  if (summary.candidate_diagnostics.total_opportunities === 0) flags.push('no_business_opportunity_candidates');
  if (
    summary.candidate_diagnostics.total_opportunities > 0 &&
    summary.candidate_diagnostics.eligible === 0
  ) {
    flags.push('no_send_ready_candidates');
  }
  if (summary.candidate_diagnostics.provider_audit_required > 0) {
    flags.push('stale_delivery_attempts_require_provider_audit_before_retry');
  }
  if (summary.candidate_diagnostics.by_reason.not_send_ready > 0) {
    flags.push('some_opportunities_are_blocked_by_safety_or_readiness_rules');
  }
  if (summary.candidate_diagnostics.by_reason.outreach_quality_gate_failed > 0) {
    flags.push('some_opportunities_failed_outreach_quality_gate');
  }
  return flags;
}

function summarizeManagerDecision(summary: BusinessOpportunityAutoSendResult) {
  if (!summary.live_send_enabled) return 'live_send_disabled';
  if (!summary.outbound_real_sends_enabled) return 'outbound_real_sends_disabled';
  if (summary.dry_run) return 'dry_run_no_emails_sent';
  if (summary.remaining_capacity_before <= 0) return 'daily_limit_reached';
  if (summary.failed > 0) return 'auto_send_needs_review';
  if (summary.sent > 0) return `auto_sent_${summary.sent}`;
  if (summary.candidate_diagnostics.provider_audit_required > 0) {
    return 'stale_delivery_attempts_require_provider_audit';
  }
  if (hasProductivityBlocker({
    liveSendEnabled: summary.live_send_enabled,
    outboundRealSendsEnabled: summary.outbound_real_sends_enabled,
    dryRun: summary.dry_run,
    candidateDiagnostics: summary.candidate_diagnostics,
  })) {
    return 'auto_sender_blocked_without_productive_candidates';
  }
  return 'no_send_ready_opportunities';
}

function hasProductivityBlocker(input: {
  liveSendEnabled: boolean;
  outboundRealSendsEnabled: boolean;
  dryRun: boolean;
  candidateDiagnostics: BusinessOpportunityCandidateDiagnostics;
}) {
  return (
    !input.liveSendEnabled ||
    !input.outboundRealSendsEnabled ||
    input.dryRun ||
    input.candidateDiagnostics.total_opportunities === 0 ||
    input.candidateDiagnostics.eligible === 0
  );
}
