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
      endpoint: '/api/ai-growth/analytics',
      data: {
        latest_run: dashboard.latest_run,
        pages: dashboard.pages,
        issues: dashboard.issues,
        recommendations: dashboard.recommendations,
        stats: dashboard.stats,
      },
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/ai-growth/analytics',
      error: error instanceof Error ? error.message : 'Failed to load SEO analytics',
    }, 500);
  }
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
