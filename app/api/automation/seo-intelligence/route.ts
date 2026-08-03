import { NextRequest, NextResponse } from 'next/server';
import { runSeoIntelligence } from '../../../lib/seoIntelligence';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);

  return handleSeoIntelligence(request, {
    source: request.nextUrl.searchParams.get('source') || 'manual_get',
    limit: optionalPositiveInteger(request.nextUrl.searchParams.get('limit')),
    checkLinks: request.nextUrl.searchParams.get('checkLinks') !== 'false',
  });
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

  return handleSeoIntelligence(request, {
    source: typeof body.source === 'string' ? body.source : 'manual_post',
    limit: optionalPositiveInteger(body.limit),
    checkLinks: body.checkLinks !== false,
  });
}

async function handleSeoIntelligence(request: NextRequest, options: { source: string; limit?: number; checkLinks?: boolean }) {
  const result = await runSeoIntelligence(options);
  return json({
    endpoint: '/api/automation/seo-intelligence',
    requested_at: new Date().toISOString(),
    method: request.method,
    ...result,
  }, result.success ? 200 : 500);
}

function optionalPositiveInteger(value: unknown): number | undefined {
  const parsed = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isInteger(parsed) || parsed <= 0) return undefined;
  return Math.min(parsed, 100);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
