import { NextRequest, NextResponse } from 'next/server';
import { runBusinessOpportunityAutoSend } from '../../../lib/businessOpportunityAutoSender';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const DEFAULT_CRON_SEND_LIMIT = 10;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('sales_channel_sender_cron', SALES_AUTOMATION_PAUSE_REASON));

  try {
    const requestedAt = new Date();
    if (isIstSunday(requestedAt)) {
      return json({
        success: true,
        endpoint: '/api/cron/sales-channel-send',
        requested_at: requestedAt.toISOString(),
        skipped: true,
        reason: 'sunday_pause',
      });
    }

    const options = readOptionsFromUrl(request);
    const sourceRunId = options.sourceRunId || `sales-channel-lead-discovery-${istDateKey(requestedAt)}`;
    const autoSender = await runBusinessOpportunityAutoSend({
      source: 'vercel_cron_sales_channel_send',
      sourceRunId,
      limit: options.limit ?? DEFAULT_CRON_SEND_LIMIT,
      dailyLimit: options.dailyLimit,
      dryRun: options.dryRun,
    });

    return json({
      success: autoSender.success,
      endpoint: '/api/cron/sales-channel-send',
      requested_at: new Date().toISOString(),
      source_run_id: sourceRunId,
      auto_sender: autoSender,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/cron/sales-channel-send',
      error: error instanceof Error ? error.message : 'Sales channel sender cron failed',
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  return {
    sourceRunId: optionalString(search.get('sourceRunId') || search.get('source_run_id')),
    limit: optionalPositiveInteger(search.get('limit')),
    dailyLimit: optionalPositiveInteger(search.get('dailyLimit') || search.get('daily_limit')),
    dryRun: optionalBoolean(search.get('dryRun') || search.get('dry_run')),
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

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function isIstSunday(date: Date): boolean {
  const day = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
  }).format(date);
  return day === 'Sun';
}

function istDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + 330 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
