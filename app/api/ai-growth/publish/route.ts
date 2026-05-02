/**
 * AI GROWTH ENGINE - PUBLISH API
 * 
 * POST /api/ai-growth/publish - Publish a case study
 */

import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';
import { generateEnhancedDesignHints } from '@/app/lib/ai-growth/design-hints';
import type { CaseStudy } from '@/app/lib/ai-growth/types';

/**
 * POST handler - Publish case study
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Case study ID is required' },
        { status: 400 }
      );
    }

    // Check if case study exists and is in draft status
    const result = await aiGrowthDB.caseStudies.getById(id);

    if (result.error) {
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

    if (result.data.status !== 'draft') {
      return NextResponse.json(
        { success: false, error: `Cannot publish case study with status: ${result.data.status}` },
        { status: 400 }
      );
    }

    // Generate design hints for frontend (convert database format to frontend format)
    const caseStudy = result.data as unknown as CaseStudy;
    const designHints = generateEnhancedDesignHints(caseStudy);

    // Publish
    const publishResult = await aiGrowthDB.caseStudies.publish(id);

    if (publishResult.error) {
      return NextResponse.json(
        { success: false, error: 'Failed to publish case study' },
        { status: 500 }
      );
    }

    // Log workflow
    await aiGrowthDB.workflows.log({
      workflowName: 'case-study-publish',
      status: 'success',
      startedAt: new Date().toISOString(),
      inputData: { id },
      outputData: { publishedAt: new Date().toISOString() },
    });

    return NextResponse.json({
      success: true,
      message: 'Case study published successfully',
      data: {
        id: publishResult.data?.id,
        slug: publishResult.data?.slug,
        publishedAt: publishResult.data?.published_at,
        designHints,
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
