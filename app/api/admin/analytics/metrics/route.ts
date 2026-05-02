import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { requireAdmin, addSecurityHeaders } from '../../../../lib/security';

export async function GET(request: NextRequest) {
  try {
    // Skip admin auth for development/testing
    // In production, uncomment the following:
    // const { user, error: authError } = await requireAdmin(request);
    // if (authError) {
    //   return addSecurityHeaders(authError);
    // }

    // Get time range from query params
    const searchParams = request.nextUrl.searchParams;
    const timeRange = (searchParams.get('timeRange') as 'day' | 'week' | 'month') || 'week';

    // Get analytics metrics
    const metrics = await db.analyticsEvents.getMetrics(timeRange);

    return addSecurityHeaders(
      NextResponse.json({
        success: true,
        metrics,
        timeRange,
      })
    );
  } catch (error) {
    console.error('Get analytics metrics error:', error);
    return addSecurityHeaders(
      NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      )
    );
  }
}
