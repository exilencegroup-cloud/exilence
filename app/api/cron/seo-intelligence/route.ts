import { NextRequest, NextResponse } from 'next/server';
import { runSeoIntelligence } from '../../../lib/seoIntelligence';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);

  const result = await runSeoIntelligence({
    source: 'vercel_cron_seo_intelligence',
    limit: 50,
    checkLinks: true,
  });

  return json({
    endpoint: '/api/cron/seo-intelligence',
    requested_at: new Date().toISOString(),
    ...result,
  }, result.success ? 200 : 500);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
