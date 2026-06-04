import { NextRequest, NextResponse } from 'next/server';
import { runBusinessOpportunityAutoSend } from '../../../lib/businessOpportunityAutoSender';
import { runScheduledLeadDiscoveryImport } from '../../../lib/scheduledLeadDiscovery';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);

  try {
    const requestedAt = new Date();
    if (isIstSunday(requestedAt)) {
      return json({
        success: true,
        endpoint: '/api/cron/sales-channel',
        requested_at: requestedAt.toISOString(),
        skipped: true,
        reason: 'sunday_pause',
      });
    }

    const options = readOptionsFromUrl(request);
    const leadDiscovery = await runScheduledLeadDiscoveryImport({
      source: 'vercel_cron_sales_channel',
    });
    const autoSender = leadDiscovery.stored > 0
      ? await runBusinessOpportunityAutoSend({
          source: 'vercel_cron_sales_channel',
          sourceRunId: leadDiscovery.run_id,
          limit: options.limit,
          dailyLimit: options.dailyLimit,
          dryRun: options.dryRun,
        })
      : null;

    return json({
      success: leadDiscovery.success && (!autoSender || autoSender.success),
      endpoint: '/api/cron/sales-channel',
      requested_at: new Date().toISOString(),
      lead_discovery: leadDiscovery,
      auto_sender: autoSender,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/cron/sales-channel',
      error: error instanceof Error ? error.message : 'Sales channel cron failed',
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  return {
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

function isIstSunday(date: Date): boolean {
  const day = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
  }).format(date);
  return day === 'Sun';
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
