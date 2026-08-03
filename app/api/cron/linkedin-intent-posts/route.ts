import { NextRequest, NextResponse } from 'next/server';
import { runLinkedInIntentPostDiscovery } from '../../../lib/linkedinIntentPostDiscovery';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

const DAILY_LINKEDIN_INTENT_POST_LIMIT = 10;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('linkedin_intent_post_cron', SALES_AUTOMATION_PAUSE_REASON));

  try {
    const result = await runLinkedInIntentPostDiscovery({
      limit: DAILY_LINKEDIN_INTENT_POST_LIMIT,
    });

    return json({
      success: result.success,
      endpoint: '/api/cron/linkedin-intent-posts',
      requested_at: new Date().toISOString(),
      result,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/cron/linkedin-intent-posts',
      error: error instanceof Error ? error.message : 'LinkedIn intent post cron failed',
    }, 500);
  }
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
