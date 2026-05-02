import { NextRequest, NextResponse } from 'next/server';
import { caseStudyDB } from '@/app/lib/ai-growth/database';
import { logWorkflowEvent } from '@/app/lib/ai-growth/database';

/**
 * GET /api/ai-growth/scheduler
 * Returns scheduled publishing queue
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';
    const limit = parseInt(searchParams.get('limit') || '20');

    // Fetch case studies by status
    const caseStudies = await caseStudyDB.getByStatus(status as any, limit);
    
    // Calculate scheduled times based on configuration
    const scheduledItems = caseStudies.map((cs: any, index: number) => {
      const scheduledFor = calculateScheduledTime(index);
      return {
        ...cs,
        scheduled_for: scheduledFor,
        priority_score: cs.ai_signals?.opportunity_score || 0,
      };
    });

    return NextResponse.json({
      success: true,
      data: scheduledItems,
      meta: {
        total: scheduledItems.length,
        next_slot: calculateScheduledTime(0),
        publish_window: '09:00-17:00 UTC',
      },
    });
  } catch (error) {
    console.error('Scheduler GET Error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch schedule' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/ai-growth/scheduler
 * Processes auto-publishing queue
 * Body: { action: 'process-queue' | 'reschedule', threshold?: number }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, threshold = 7.5 } = body;

    if (action === 'process-queue') {
      const results = await processPublishingQueue(threshold);
      
      // Log the scheduler execution
      await logWorkflowEvent({
        workflow_type: 'scheduler',
        status: results.failed.length === 0 ? 'success' : 'failed',
        metadata: {
          processed: results.published.length + results.queued.length + results.failed.length,
          published: results.published.length,
          queued: results.queued.length,
          failed: results.failed.length,
          threshold,
        },
      });

      return NextResponse.json({
        success: true,
        data: results,
      });
    }

    if (action === 'reschedule') {
      const updated = await reschedulePendingItems();
      return NextResponse.json({
        success: true,
        data: { rescheduled: updated.length },
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Scheduler POST Error:', error);
    
    // Log the error
    await logWorkflowEvent({
      workflow_type: 'scheduler',
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : 'Unknown error',
    });

    return NextResponse.json(
      { success: false, message: 'Scheduler failed' },
      { status: 500 }
    );
  }
}

// Helper: Calculate scheduled publish time
function calculateScheduledTime(queuePosition: number): string {
  const now = new Date();
  const publishHour = 9; // 9 AM UTC
  const publishWindow = 8; // 8 hour window
  
  // Start from tomorrow at 9 AM if today has passed
  let scheduledDate = new Date(now);
  if (now.getUTCHours() >= publishHour + publishWindow) {
    scheduledDate.setUTCDate(scheduledDate.getUTCDate() + 1);
  }
  
  // Set to publish hour + position offset (every 30 minutes)
  scheduledDate.setUTCHours(publishHour + Math.floor(queuePosition / 2));
  scheduledDate.setUTCMinutes((queuePosition % 2) * 30);
  scheduledDate.setUTCSeconds(0);
  scheduledDate.setUTCMilliseconds(0);
  
  return scheduledDate.toISOString();
}

// Helper: Process publishing queue
async function processPublishingQueue(threshold: number) {
  const results = {
    published: [] as string[],
    queued: [] as string[],
    failed: [] as { id: string; error: string }[],
  };

  // Fetch validated case studies ready for publishing
  const validatedStudies = await caseStudyDB.getByStatus('validated', 50);
  
  for (const study of validatedStudies) {
    try {
      const score = study.ai_signals?.opportunityScore || 0;
      const combinedScore = score;
      
      // Check if meets threshold
      if (combinedScore >= threshold) {
        // Auto-publish
        const publishRes = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || ''}/api/ai-growth/publish`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: study.slug }),
        });
        
        if (publishRes.ok) {
          results.published.push(study.slug);
        } else {
          results.failed.push({ id: study.slug, error: 'Publish API failed' });
        }
      } else {
        // Keep in queue
        results.queued.push(study.slug);
      }
    } catch (error) {
      results.failed.push({
        id: study.slug,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return results;
}

// Helper: Reschedule pending items
async function reschedulePendingItems() {
  const pending = await caseStudyDB.getByStatus('pending', 100);
  const rescheduled: string[] = [];

  for (let i = 0; i < pending.length; i++) {
    const scheduledFor = calculateScheduledTime(i);
    // In production, this would update a scheduled_for field in the database
    rescheduled.push(pending[i].slug);
  }

  return rescheduled;
}
