import { NextRequest, NextResponse } from 'next/server';
import { db, type OutboundEmail, type OutboundEmailEvent } from '../../../lib/database';
import {
  summarizeVariantPerformance,
  type OutreachOutcomeInput,
  type VariantPerformanceSummary,
} from '../../../lib/outreachPerformanceLearning';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const OUTREACH_PERFORMANCE_AGENT = 'outreach_performance_learning_agent';
const DEFAULT_LOOKBACK_DAYS = 14;
const MAX_LOOKBACK_DAYS = 60;

interface PerformanceRequestOptions {
  since?: Date;
  until?: Date;
  limit?: number;
}

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('outreach_performance_learning', SALES_AUTOMATION_PAUSE_REASON));

  return handleOutreachPerformance(request, readOptionsFromUrl(request));
}

export async function POST(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('outreach_performance_learning', SALES_AUTOMATION_PAUSE_REASON));

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return handleOutreachPerformance(request, readOptionsFromBody(body, readOptionsFromUrl(request)));
}

async function handleOutreachPerformance(request: NextRequest, options: PerformanceRequestOptions) {
  let startedTaskId: string | undefined;

  try {
    const window = resolveWindow(options);
    const [events, sentEmails] = await Promise.all([
      db.outboundEmailEvents.list({
        since: window.since,
        until: window.until,
        limit: options.limit ?? 1000,
        orderBy: 'event_time',
        orderDirection: 'asc',
      }),
      db.outboundEmails.list({
        sentAfter: window.since,
        sentBefore: window.until,
        limit: options.limit ?? 1000,
        orderBy: 'sent_at',
        orderDirection: 'asc',
      }),
    ]);

    const outcomes = [
      ...sentEmails.map(mapEmailToOutcome),
      ...events.map(mapEventToOutcome),
    ];
    const summaries = summarizeVariantPerformance(outcomes);
    const snapshotDate = istDateKey(window.until);
    const task = await db.agentTasks.create({
      agent_name: OUTREACH_PERFORMANCE_AGENT,
      entity_type: 'outreach_performance_snapshot',
      entity_id: `outreach-performance-${snapshotDate}`,
      status: 'running',
      input: {
        since: window.since.toISOString(),
        until: window.until.toISOString(),
        events: events.length,
        sent_emails: sentEmails.length,
      },
      output: {
        phase: 'snapshotting',
        snapshot_date: snapshotDate,
        variants: summaries.length,
      },
      confidence: 0.5,
      quality_score: 0.5,
      quality_flags: ['outreach_performance_snapshot_started'],
      manager_decision: 'outreach_performance_snapshot_running',
      requires_human_approval: false,
      started_at: new Date().toISOString(),
    });
    startedTaskId = task.id;
    const snapshots = await Promise.all(
      summaries.map((summary) => db.outreachPerformanceSnapshots.create(toSnapshot(summary, snapshotDate)))
    );

    const completedTask = await db.agentTasks.update(task.id, {
      status: summaries.length > 0 ? 'completed' : 'needs_review',
      output: {
        phase: 'completed',
        snapshot_date: snapshotDate,
        summaries,
        snapshots: snapshots.length,
      },
      confidence: summaries.length > 0 ? 0.9 : 0.5,
      quality_score: summaries.length > 0 ? 0.9 : 0.5,
      quality_flags: summaries.length > 0 ? [] : ['no_outreach_events_or_sent_emails_in_window'],
      manager_decision: summaries.length > 0 ? 'performance_snapshot_recorded' : 'waiting_for_real_outreach_data',
      requires_human_approval: false,
      completed_at: new Date().toISOString(),
    });

    return json({
      success: true,
      endpoint: '/api/automation/outreach-performance',
      requested_at: new Date().toISOString(),
      method: request.method,
      window: {
        since: window.since.toISOString(),
        until: window.until.toISOString(),
      },
      events: events.length,
      sent_emails: sentEmails.length,
      variants: summaries.length,
      summaries,
      snapshots,
      task_id: completedTask?.id || task.id,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Outreach performance learning failed';
    if (startedTaskId) {
      try {
        await db.agentTasks.update(startedTaskId, {
          status: 'failed',
          error: message,
          output: {
            phase: 'failed',
            error: message,
          },
          confidence: 0.2,
          quality_score: 0.2,
          quality_flags: ['outreach_performance_snapshot_failed'],
          manager_decision: 'outreach_performance_snapshot_failed',
          requires_human_approval: true,
          completed_at: new Date().toISOString(),
        });
      } catch (updateError) {
        console.error('Failed to mark outreach performance task failed:', updateError);
      }
    }

    return json({
      success: false,
      endpoint: '/api/automation/outreach-performance',
      error: message,
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest): PerformanceRequestOptions {
  const search = request.nextUrl.searchParams;
  return {
    since: optionalDate(search.get('since')),
    until: optionalDate(search.get('until')),
    limit: optionalPositiveInteger(search.get('limit')),
  };
}

function readOptionsFromBody(body: Record<string, unknown>, fallback: PerformanceRequestOptions): PerformanceRequestOptions {
  return {
    since: optionalDate(body.since) ?? fallback.since,
    until: optionalDate(body.until) ?? fallback.until,
    limit: optionalPositiveInteger(body.limit) ?? fallback.limit,
  };
}

function resolveWindow(options: PerformanceRequestOptions): { since: Date; until: Date } {
  const until = options.until ?? new Date();
  const requestedSince = options.since;
  const maxSince = new Date(until.getTime() - MAX_LOOKBACK_DAYS * 24 * 60 * 60 * 1000);
  const defaultSince = new Date(until.getTime() - DEFAULT_LOOKBACK_DAYS * 24 * 60 * 60 * 1000);
  const since = requestedSince && requestedSince > maxSince ? requestedSince : defaultSince;

  return { since, until };
}

function mapEmailToOutcome(email: OutboundEmail): OutreachOutcomeInput {
  return {
    variantKey: resolveVariantKey(email),
    sent: Boolean(email.sent_at || ['sent', 'opened', 'clicked', 'replied'].includes(email.status)),
    delivered: Boolean(email.delivered_at || ['opened', 'clicked', 'replied'].includes(email.status)),
    opened: Boolean(email.opened_at || ['opened', 'clicked', 'replied'].includes(email.status)),
    clicked: Boolean(email.clicked_at || email.status === 'clicked'),
    replied: Boolean(email.replied_at || email.status === 'replied'),
    failure: email.status === 'failed',
    bounce: Boolean(email.bounced_at || email.status === 'bounced'),
    unsubscribe: Boolean(email.unsubscribed_at),
    complaint: Boolean(email.complained_at),
  };
}

function mapEventToOutcome(event: OutboundEmailEvent): OutreachOutcomeInput {
  const type = String(event.event_type || '').toLowerCase();
  return {
    variantKey: resolveVariantKey(event),
    sent: ['sent', 'send', 'processed'].includes(type),
    delivered: ['delivered', 'delivery'].includes(type),
    opened: ['open', 'opened'].includes(type),
    clicked: ['click', 'clicked'].includes(type),
    replied: ['reply', 'replied', 'inbound_reply'].includes(type),
    positiveReply: ['positive_reply', 'interested', 'meeting_requested'].includes(type),
    questionReply: ['question_reply', 'question'].includes(type),
    notNowReply: ['not_now', 'later'].includes(type),
    notInterestedReply: ['not_interested', 'uninterested'].includes(type),
    wrongPersonReply: ['wrong_person'].includes(type),
    meetingBooked: ['meeting_booked', 'booking_created', 'calendly_booking'].includes(type),
    failure: ['failed', 'failure', 'deferred'].includes(type),
    bounce: ['bounce', 'bounced'].includes(type),
    unsubscribe: ['unsubscribe', 'unsubscribed'].includes(type),
    complaint: ['complaint', 'spam_complaint'].includes(type),
  };
}

function toSnapshot(summary: VariantPerformanceSummary, snapshotDate: string) {
  return {
    snapshot_date: snapshotDate,
    segment_key: summary.variantKey,
    agent_name: OUTREACH_PERFORMANCE_AGENT,
    sent: summary.sent,
    delivered: summary.delivered,
    opened: summary.opened,
    clicked: summary.clicked,
    replied: summary.replied,
    positive_replies: summary.positiveReplies,
    meetings_booked: summary.meetingsBooked,
    failures: summary.failures,
    bounces: summary.bounces,
    unsubscribes: summary.unsubscribes,
    result_score: summary.resultScore,
    recommendation: summary.recommendation,
    metadata: {
      source: 'automation_outreach_performance',
    },
  };
}

function resolveVariantKey(source: OutboundEmail | OutboundEmailEvent): string {
  return String(
    source.variant_id ||
    source.metadata?.variant_key ||
    source.metadata?.variant ||
    source.campaign_id ||
    'unknown'
  );
}

function optionalDate(value: unknown): Date | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function optionalPositiveInteger(value: unknown): number | undefined {
  const raw = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isInteger(raw) && raw > 0 ? raw : undefined;
}

function istDateKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
