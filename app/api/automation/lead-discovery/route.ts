import { NextRequest, NextResponse } from 'next/server';
import { createBusinessOpportunityTasks } from '../../../lib/businessOpportunityAgent';
import { runBusinessOpportunityAutoSend } from '../../../lib/businessOpportunityAutoSender';
import { db, type AgentTask } from '../../../lib/database';
import {
  buildLeadDiscoveryQualityFlags,
  normalizeLeadDiscoveryRows,
  summarizeLeadDiscoveryRows,
} from '../../../lib/leadDiscoveryStorage';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { runScheduledLeadDiscoveryImport } from '../../../lib/scheduledLeadDiscovery';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

interface LeadDiscoveryRequestOptions {
  auto_send?: boolean;
  limit?: number;
  dailyLimit?: number;
  dryRun?: boolean;
}

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('lead_discovery_automation', SALES_AUTOMATION_PAUSE_REASON));

  return handleLeadDiscovery(request, readOptionsFromUrl(request));
}

export async function POST(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('lead_discovery_automation', SALES_AUTOMATION_PAUSE_REASON));

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  if (Array.isArray(body.rows)) {
    return handleSubmittedLeadDiscovery(request, body, readOptionsFromBody(body, readOptionsFromUrl(request)));
  }

  return handleLeadDiscovery(request, readOptionsFromBody(body, readOptionsFromUrl(request)));
}

async function handleSubmittedLeadDiscovery(
  request: NextRequest,
  body: Record<string, unknown>,
  options: LeadDiscoveryRequestOptions
) {
  const generatedAt = optionalString(body.run_date) || optionalString(body.runDate) || new Date().toISOString();
  const runId = optionalString(body.run_id) || optionalString(body.runId) || `submitted-lead-discovery-${Date.now()}`;

  try {
    const rows = normalizeLeadDiscoveryRows({
      rows: Array.isArray(body.rows) ? body.rows : [],
      runId,
      runDate: generatedAt,
    });
    const summary = summarizeLeadDiscoveryRows(rows);
    const qualityFlags = buildLeadDiscoveryQualityFlags(rows);
    const qualityScore = summary.totalRows
      ? Math.max(0.2, Math.min(1, summary.averageConfidence / 100))
      : 0.2;
    const task = await upsertLeadDiscoveryTask({
      agent_name: 'lead_discovery_agent',
      entity_type: 'lead_discovery',
      entity_id: runId,
      status: rows.length > 0 ? 'completed' : 'needs_review',
      input: {
        source: optionalString(body.source) || 'submitted_lead_discovery_rows',
        submitted_rows: Array.isArray(body.rows) ? body.rows.length : 0,
      },
      output: {
        run_id: runId,
        run_date: generatedAt,
        summary,
        rows,
      },
      confidence: qualityScore,
      quality_score: qualityScore,
      quality_flags: qualityFlags,
      manager_decision: qualityFlags.length > 0 ? 'stored_with_quality_warnings' : 'ready_for_campaign_review',
      requires_human_approval: false,
      completed_at: new Date().toISOString(),
    });
    const opportunities = rows.length > 0
      ? await createBusinessOpportunityTasks(rows, {
          runId,
          sourceTaskId: task.id,
        })
      : null;
    const shouldAutoSend = options.auto_send !== false;
    const autoSender = shouldAutoSend && rows.length > 0
      ? await runBusinessOpportunityAutoSend({
          source: 'submitted_lead_discovery_auto_send',
          sourceRunId: runId,
          limit: options.limit,
          dailyLimit: options.dailyLimit,
          dryRun: options.dryRun,
        })
      : null;

    return json({
      success: rows.length > 0 && (!autoSender || autoSender.success),
      endpoint: '/api/automation/lead-discovery',
      requested_at: new Date().toISOString(),
      method: request.method,
      auto_send: shouldAutoSend,
      lead_discovery: {
        success: rows.length > 0,
        run_id: runId,
        generated_at: generatedAt,
        source: 'submitted_lead_discovery_rows',
        source_type: 'rows_json',
        stored: rows.length,
        task_id: task.id,
        status: task.status,
        summary,
        opportunities,
        error: rows.length > 0 ? undefined : 'Submitted lead discovery rows were empty or invalid',
      },
      auto_sender: autoSender,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/automation/lead-discovery',
      error: error instanceof Error ? error.message : 'Submitted lead discovery storage failed',
    }, 500);
  }
}

async function handleLeadDiscovery(request: NextRequest, options: LeadDiscoveryRequestOptions) {
  try {
    const leadDiscovery = await runScheduledLeadDiscoveryImport({
      source: 'vercel_cron_sales_channel',
    });
    const shouldAutoSend = options.auto_send !== false;
    const autoSender = shouldAutoSend && leadDiscovery.stored > 0
      ? await runBusinessOpportunityAutoSend({
          source: 'lead_discovery_auto_send',
          sourceRunId: leadDiscovery.run_id,
          limit: options.limit,
          dailyLimit: options.dailyLimit,
          dryRun: options.dryRun,
        })
      : null;

    return json({
      success: leadDiscovery.success && (!autoSender || autoSender.success),
      endpoint: '/api/automation/lead-discovery',
      requested_at: new Date().toISOString(),
      method: request.method,
      auto_send: shouldAutoSend,
      lead_discovery: leadDiscovery,
      auto_sender: autoSender,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/automation/lead-discovery',
      error: error instanceof Error ? error.message : 'Scheduled lead discovery failed',
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest): LeadDiscoveryRequestOptions {
  const search = request.nextUrl.searchParams;
  return {
    auto_send: optionalBoolean(search.get('auto_send') || search.get('autoSend')),
    limit: optionalPositiveInteger(search.get('limit')),
    dailyLimit: optionalPositiveInteger(search.get('dailyLimit') || search.get('daily_limit')),
    dryRun: optionalBoolean(search.get('dryRun') || search.get('dry_run')),
  };
}

function readOptionsFromBody(body: Record<string, unknown>, fallback: LeadDiscoveryRequestOptions): LeadDiscoveryRequestOptions {
  return {
    auto_send: optionalBoolean(body.auto_send) ??
      optionalBoolean(body.autoSend) ??
      optionalBoolean(body.auto_send_opportunities) ??
      optionalBoolean(body.autoSendOpportunities) ??
      fallback.auto_send,
    limit: optionalPositiveInteger(body.auto_send_limit) ?? optionalPositiveInteger(body.limit) ?? fallback.limit,
    dailyLimit: optionalPositiveInteger(body.dailyLimit) ?? optionalPositiveInteger(body.daily_limit) ?? fallback.dailyLimit,
    dryRun: optionalBoolean(body.dryRun) ?? optionalBoolean(body.dry_run) ?? fallback.dryRun,
  };
}

async function upsertLeadDiscoveryTask(taskPayload: Parameters<typeof db.agentTasks.create>[0]): Promise<AgentTask> {
  const existing = await db.agentTasks.list({
    agentName: taskPayload.agent_name,
    entityType: taskPayload.entity_type,
    entityId: taskPayload.entity_id,
    limit: 1,
  });

  if (existing[0]?.id) {
    const updated = await db.agentTasks.update(existing[0].id, taskPayload);
    return updated || existing[0];
  }

  return db.agentTasks.create(taskPayload);
}

function optionalPositiveInteger(value: unknown): number | undefined {
  const raw = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isInteger(raw) && raw > 0 ? raw : undefined;
}

function optionalBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return undefined;
  if (['true', '1', 'yes'].includes(value.toLowerCase())) return true;
  if (['false', '0', 'no'].includes(value.toLowerCase())) return false;
  return undefined;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
