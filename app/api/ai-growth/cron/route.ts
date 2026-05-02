import { NextRequest, NextResponse } from 'next/server';
import { logWorkflowEvent } from '@/app/lib/ai-growth/database';

/**
 * POST /api/ai-growth/cron
 * Cron job webhook for scheduled automation
 * Triggered by Vercel Cron or external schedulers
 * 
 * Headers required:
 * - Authorization: Bearer {INTERNAL_API_KEY}
 * 
 * Body: { job: 'content-generation' | 'validation' | 'publishing' | 'performance' | 'topic-research' }
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authorization
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.INTERNAL_API_KEY;
    
    if (!authHeader || !authHeader.startsWith('Bearer ') || authHeader.split(' ')[1] !== expectedToken) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { job } = body;

    if (!job) {
      return NextResponse.json(
        { success: false, message: 'Job type required' },
        { status: 400 }
      );
    }

    const startTime = Date.now();
    let result: any;

    switch (job) {
      case 'content-generation':
        result = await runContentGeneration();
        break;
      
      case 'validation':
        result = await runValidationQueue();
        break;
      
      case 'publishing':
        result = await runPublishingQueue();
        break;
      
      case 'performance':
        result = await runPerformanceTracking();
        break;
      
      case 'topic-research':
        result = await runTopicResearch();
        break;
      
      default:
        return NextResponse.json(
          { success: false, message: `Unknown job type: ${job}` },
          { status: 400 }
        );
    }

    const duration = Date.now() - startTime;

    // Log the cron execution
    await logWorkflowEvent({
      workflow_type: `cron-${job}`,
      status: result.success ? 'success' : 'failed',
      details: {
        job,
        duration,
        result: result.data || result.message,
      },
    });

    return NextResponse.json({
      success: result.success,
      data: result.data,
      message: result.message,
      meta: {
        job,
        duration,
        timestamp: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error('Cron job error:', error);
    
    await logWorkflowEvent({
      workflow_type: 'cron-error',
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      { success: false, message: 'Cron job failed' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/ai-growth/cron
 * Health check endpoint for cron status
 */
export async function GET() {
  return NextResponse.json({
    success: true,
    data: {
      status: 'healthy',
      availableJobs: [
        'content-generation',
        'validation',
        'publishing',
        'performance',
        'topic-research',
      ],
      timestamp: new Date().toISOString(),
    },
  });
}

// Job implementations
async function runContentGeneration() {
  try {
    // Get pending topics
    const topicsRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/topics?status=pending&limit=1`);
    const topicsData = await topicsRes.json();
    
    if (!topicsData.success || !topicsData.data?.length) {
      return { success: true, message: 'No pending topics to generate' };
    }

    const topic = topicsData.data[0];
    
    // Trigger generation
    const genRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/generate`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
      },
      body: JSON.stringify({
        topic: topic.topic,
        intent: topic.intent,
        targetAudience: topic.targetAudience || 'Business owners',
        geoTarget: topic.geoTarget || ['USA', 'UK'],
      }),
    });

    const genData = await genRes.json();
    
    if (!genRes.ok) {
      return { success: false, message: genData.message || 'Generation failed' };
    }

    // Mark topic as completed
    await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/topics`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
      },
      body: JSON.stringify({ id: topic.id, status: 'completed' }),
    });

    return { 
      success: true, 
      message: 'Content generated successfully',
      data: { slug: genData.data.slug },
    };
  } catch (error) {
    return { 
      success: false, 
      message: error instanceof Error ? error.message : 'Generation failed',
    };
  }
}

async function runValidationQueue() {
  try {
    // Get draft case studies
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/case-studies?status=draft&limit=10`, {
      headers: { 'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}` },
    });
    const data = await res.json();
    
    if (!data.success || !data.data?.length) {
      return { success: true, message: 'No drafts to validate' };
    }

    const validated: string[] = [];
    const failed: string[] = [];

    for (const cs of data.data) {
      try {
        const valRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/validate`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
          },
          body: JSON.stringify({ slug: cs.slug }),
        });
        
        if (valRes.ok) validated.push(cs.slug);
        else failed.push(cs.slug);
      } catch {
        failed.push(cs.slug);
      }
    }

    return {
      success: true,
      message: `Validated ${validated.length} case studies, ${failed.length} failed`,
      data: { validated, failed },
    };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Validation failed' };
  }
}

async function runPublishingQueue() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/scheduler`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
      },
      body: JSON.stringify({ action: 'process-queue', threshold: 7.5 }),
    });

    const data = await res.json();
    return { success: data.success, message: data.message, data: data.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Publishing failed' };
  }
}

async function runPerformanceTracking() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/performance`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
      },
      body: JSON.stringify({ 
        updateAll: true,
        fetchFromAnalytics: true,
      }),
    });

    const data = await res.json();
    return { success: data.success, message: data.message, data: data.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Performance tracking failed' };
  }
}

async function runTopicResearch() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/api/ai-growth/topics/research`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`,
      },
      body: JSON.stringify({ batchSize: 10 }),
    });

    const data = await res.json();
    return { success: data.success, message: data.message, data: data.data };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Topic research failed' };
  }
}
