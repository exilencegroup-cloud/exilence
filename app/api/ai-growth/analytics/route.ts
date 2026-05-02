import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const days = parseInt(searchParams.get('days') || '7');
    const status = searchParams.get('status');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Build query
    let query = supabase
      .from('ai_case_studies')
      .select('*')
      .gte('created_at', startDate.toISOString());

    if (status) {
      query = query.eq('status', status);
    }

    const { data: caseStudies, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch analytics', details: error.message },
        { status: 500 }
      );
    }

    // Aggregate metrics
    const totalClicks = caseStudies?.reduce((sum, cs) => sum + (cs.performance?.clicks || 0), 0) || 0;
    const totalImpressions = caseStudies?.reduce((sum, cs) => sum + (cs.performance?.impressions || 0), 0) || 0;
    const avgCtr = caseStudies?.length > 0
      ? caseStudies.reduce((sum, cs) => sum + (cs.performance?.ctr || 0), 0) / caseStudies.length
      : 0;
    const avgPosition = caseStudies?.length > 0
      ? caseStudies.reduce((sum, cs) => sum + (cs.performance?.position || 0), 0) / caseStudies.length
      : 0;

    // Get generation stats
    const generationCount = caseStudies?.filter(cs => cs.status === 'draft').length || 0;
    const publishedCount = caseStudies?.filter(cs => cs.status === 'published').length || 0;
    const validatedCount = caseStudies?.filter(cs => cs.validation_passed).length || 0;

    return NextResponse.json({
      success: true,
      data: {
        period: `${days} days`,
        summary: {
          total_generated: caseStudies?.length || 0,
          published: publishedCount,
          drafts: generationCount,
          validated: validatedCount,
          validation_rate: caseStudies?.length > 0 ? (validatedCount / caseStudies.length) * 100 : 0
        },
        performance: {
          total_clicks: totalClicks,
          total_impressions: totalImpressions,
          average_ctr: avgCtr.toFixed(2),
          average_position: avgPosition.toFixed(1)
        },
        case_studies: caseStudies?.map(cs => ({
          id: cs.id,
          slug: cs.slug,
          status: cs.status,
          validation_passed: cs.validation_passed,
          performance: cs.performance,
          created_at: cs.created_at
        }))
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
