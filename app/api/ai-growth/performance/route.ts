import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { case_study_id, clicks, impressions, ctr, position, conversions } = body;

    if (!case_study_id) {
      return NextResponse.json(
        { error: 'case_study_id is required' },
        { status: 400 }
      );
    }

    // Build metrics object with only provided values
    const metrics: { clicks?: number; impressions?: number; ctr?: number; position?: number; conversions?: number } = {};
    if (clicks !== undefined) metrics.clicks = clicks;
    if (impressions !== undefined) metrics.impressions = impressions;
    if (ctr !== undefined) metrics.ctr = ctr;
    if (position !== undefined) metrics.position = position;
    if (conversions !== undefined) metrics.conversions = conversions;

    const { data, error } = await aiGrowthDB.caseStudies.updatePerformance(case_study_id, metrics);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to update performance', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        case_study_id,
        updated_metrics: metrics,
        updated_at: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Performance update error:', error);
    return NextResponse.json(
      { error: 'Failed to update performance', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
