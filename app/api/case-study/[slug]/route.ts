/**
 * CASE STUDY PUBLIC API
 * 
 * GET /api/case-study/:slug - Retrieve published case study
 */

import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';

/**
 * GET handler - Fetch case study by slug
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Slug is required' },
        { status: 400 }
      );
    }

    // Fetch from database
    const result = await aiGrowthDB.caseStudies.getBySlug(slug);

    if (result.error) {
      console.error('Database error:', result.error);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch case study' },
        { status: 500 }
      );
    }

    if (!result.data) {
      return NextResponse.json(
        { success: false, error: 'Case study not found' },
        { status: 404 }
      );
    }

    // Check if published
    if (result.data.status !== 'published') {
      return NextResponse.json(
        { success: false, error: 'Case study not available' },
        { status: 403 }
      );
    }

    // Transform to response format
    const caseStudy = result.data;
    
    return NextResponse.json({
      success: true,
      data: {
        id: caseStudy.id,
        slug: caseStudy.slug,
        seoMeta: caseStudy.seo_meta,
        aiSignals: caseStudy.ai_signals,
        content: caseStudy.content,
        internalLinks: caseStudy.internal_links,
        charts: caseStudy.charts,
        beforeAfter: caseStudy.before_after,
        publishedAt: caseStudy.published_at,
        performance: caseStudy.performance,
      },
    });

  } catch (error) {
    console.error('API error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
