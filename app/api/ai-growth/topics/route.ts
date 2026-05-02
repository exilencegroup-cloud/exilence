import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';

// GET - List topics
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');
    const orderBy = searchParams.get('orderBy') || 'opportunity_score';

    // Build query options
    const options: { status?: 'pending' | 'approved' | 'rejected' | 'used'; limit?: number; orderBy?: string } = {};
    
    if (status) {
      options.status = status as 'pending' | 'approved' | 'rejected' | 'used';
    }
    options.limit = limit;
    options.orderBy = orderBy;

    const { data: topics, error } = await aiGrowthDB.topics.getAll(options);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch topics', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: topics,
      count: topics?.length || 0
    });

  } catch (error) {
    console.error('Topics GET error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch topics', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST - Create new topic or batch create
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Check if batch creation
    if (body.topics && Array.isArray(body.topics)) {
      const results = [];
      const errors = [];

      for (const topicData of body.topics) {
        const { data, error } = await aiGrowthDB.topics.create(topicData);
        if (error) {
          errors.push({ topic: topicData.name, error: error.message });
        } else {
          results.push(data);
        }
      }

      return NextResponse.json({
        success: errors.length === 0,
        data: {
          created: results.length,
          failed: errors.length,
          topics: results,
          errors: errors.length > 0 ? errors : undefined
        }
      });
    }

    // Single topic creation
    const { name, category, opportunity_score, search_volume, difficulty, ai_suggested_keywords } = body;

    if (!name) {
      return NextResponse.json(
        { error: 'Topic name is required' },
        { status: 400 }
      );
    }

    const difficultyValue = difficulty || 50;
    const difficultyLevel: 'low' | 'medium' | 'high' = difficultyValue > 60 ? 'high' : difficultyValue > 30 ? 'medium' : 'low';
    
    const topicData = {
      topic: name,
      intent: 'informational' as const,
      category: category || 'uncategorized',
      opportunityScore: opportunity_score || 0,
      keywords: ai_suggested_keywords || [],
      difficulty: difficultyLevel,
      status: 'pending' as const
    };

    const { data: topic, error } = await aiGrowthDB.topics.create(topicData);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to create topic', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: topic
    }, { status: 201 });

  } catch (error) {
    console.error('Topics POST error:', error);
    return NextResponse.json(
      { error: 'Failed to create topic', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
