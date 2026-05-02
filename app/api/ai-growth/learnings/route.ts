import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';
import { LearningData } from '@/app/lib/ai-growth/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { category, insight, confidence, generated_from, context, case_study_id } = body;

    if (!insight) {
      return NextResponse.json(
        { error: 'insight is required' },
        { status: 400 }
      );
    }

    const learningData: Omit<LearningData, 'id'> = {
      analysisPeriod: 'single',
      analysisDate: new Date().toISOString(),
      topPerformers: [],
      underperformers: [],
      insights: [insight],
      recommendations: [],
      applied: false
    };

    const { data, error } = await aiGrowthDB.learning.create(learningData);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to save learning', details: error.message },
        { status: 500 }
      );
    }

    // If associated with a case study, update it (skip for now - type mismatch)
    // if (case_study_id) {
    //   await aiGrowthDB.caseStudies.update(case_study_id, {
    //     ai_signals: {
    //       contentQuality: confidence || 0.7,
    //       entityOptimization: true,
    //       conversionFocus: true
    //     }
    //   });
    // }

    return NextResponse.json({
      success: true,
      data: {
        id: data?.id,
        analysisPeriod: learningData.analysisPeriod,
        insights: learningData.insights,
        created_at: new Date().toISOString()
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Learning save error:', error);
    return NextResponse.json(
      { error: 'Failed to save learning', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET - Retrieve learnings
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const applied = searchParams.get('applied');
    const limit = parseInt(searchParams.get('limit') || '50');

    const { data: learnings, error } = await aiGrowthDB.learning.getUnapplied();

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch learnings', details: error.message },
        { status: 500 }
      );
    }

    // Filter if needed
    let filtered = learnings || [];
    if (applied !== null) {
      const appliedBool = applied === 'true';
      filtered = filtered.filter((l: LearningData) => l.applied === appliedBool);
    }

    return NextResponse.json({
      success: true,
      data: filtered,
      count: filtered.length
    });

  } catch (error) {
    console.error('Learnings fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch learnings', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
