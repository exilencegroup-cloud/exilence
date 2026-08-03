import { NextRequest, NextResponse } from 'next/server';
import { runScheduledLeadDiscoveryImport } from '../../../lib/scheduledLeadDiscovery';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('sales_channel_cron', SALES_AUTOMATION_PAUSE_REASON));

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

    const leadDiscovery = await runScheduledLeadDiscoveryImport({
      source: 'vercel_cron_sales_channel',
    });

    return json({
      success: leadDiscovery.success,
      endpoint: '/api/cron/sales-channel',
      requested_at: new Date().toISOString(),
      lead_discovery: leadDiscovery,
      auto_sender: {
        skipped: true,
        reason: 'sender_runs_in_follow_up_crons',
      },
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/cron/sales-channel',
      error: error instanceof Error ? error.message : 'Sales channel cron failed',
    }, 500);
  }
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
