import { NextRequest, NextResponse } from 'next/server';
import { runBusinessOpportunityAutoSend } from '../../../../lib/businessOpportunityAutoSender';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

interface AutoSendRequestOptions {
  runId?: string;
  sourceRunId?: string;
  limit?: number;
  dailyLimit?: number;
  dryRun?: boolean;
}

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('business_opportunity_auto_send', SALES_AUTOMATION_PAUSE_REASON));

  return handleAutoSend(request, readOptionsFromUrl(request));
}

export async function POST(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('business_opportunity_auto_send', SALES_AUTOMATION_PAUSE_REASON));

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return handleAutoSend(request, readOptionsFromBody(body, readOptionsFromUrl(request)));
}

async function handleAutoSend(request: NextRequest, options: AutoSendRequestOptions) {
  try {
    const result = await runBusinessOpportunityAutoSend({
      runId: options.runId,
      source: 'automation_business_opportunities_send',
      sourceRunId: options.sourceRunId,
      limit: options.limit,
      dailyLimit: options.dailyLimit,
      dryRun: options.dryRun,
    });

    return json({
      success: result.success,
      endpoint: '/api/automation/business-opportunities/send',
      requested_at: new Date().toISOString(),
      method: request.method,
      result,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/automation/business-opportunities/send',
      error: error instanceof Error ? error.message : 'Business opportunity auto-send failed',
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest): AutoSendRequestOptions {
  const search = request.nextUrl.searchParams;
  return {
    runId: optionalString(search.get('runId') || search.get('run_id')),
    sourceRunId: optionalString(search.get('sourceRunId') || search.get('source_run_id')),
    limit: optionalPositiveInteger(search.get('limit')),
    dailyLimit: optionalPositiveInteger(search.get('dailyLimit') || search.get('daily_limit')),
    dryRun: optionalBoolean(search.get('dryRun') || search.get('dry_run')),
  };
}

function readOptionsFromBody(body: Record<string, unknown>, fallback: AutoSendRequestOptions): AutoSendRequestOptions {
  return {
    runId: optionalString(body.runId) || optionalString(body.run_id) || fallback.runId,
    sourceRunId: optionalString(body.sourceRunId) || optionalString(body.source_run_id) || fallback.sourceRunId,
    limit: optionalPositiveInteger(body.limit) ?? fallback.limit,
    dailyLimit: optionalPositiveInteger(body.dailyLimit) ?? optionalPositiveInteger(body.daily_limit) ?? fallback.dailyLimit,
    dryRun: optionalBoolean(body.dryRun) ?? optionalBoolean(body.dry_run) ?? fallback.dryRun,
  };
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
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
