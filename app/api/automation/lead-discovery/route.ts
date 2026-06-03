import { NextRequest, NextResponse } from 'next/server';
import { runBusinessOpportunityAutoSend } from '../../../lib/businessOpportunityAutoSender';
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

  return handleLeadDiscovery(request, readOptionsFromUrl(request));
}

export async function POST(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return handleLeadDiscovery(request, readOptionsFromBody(body, readOptionsFromUrl(request)));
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
    auto_send: optionalBoolean(body.auto_send) ?? optionalBoolean(body.autoSend) ?? fallback.auto_send,
    limit: optionalPositiveInteger(body.limit) ?? fallback.limit,
    dailyLimit: optionalPositiveInteger(body.dailyLimit) ?? optionalPositiveInteger(body.daily_limit) ?? fallback.dailyLimit,
    dryRun: optionalBoolean(body.dryRun) ?? optionalBoolean(body.dry_run) ?? fallback.dryRun,
  };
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

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
