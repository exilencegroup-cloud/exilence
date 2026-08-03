import { NextResponse } from 'next/server';
import { getSeoDashboard } from '../../../lib/seoIntelligence';
import { addSecurityHeaders } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const dashboard = await getSeoDashboard();
    return json({
      success: true,
      endpoint: '/api/ai-growth/dashboard',
      data: dashboard,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/ai-growth/dashboard',
      error: error instanceof Error ? error.message : 'Failed to load SEO dashboard',
    }, 500);
  }
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
