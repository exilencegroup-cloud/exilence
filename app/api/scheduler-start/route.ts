/**
 * Start the scheduler for automatic case study generation
 */

import { NextRequest, NextResponse } from 'next/server';
import { Scheduler } from '@/app/lib/automation/scheduler';

export async function POST(request: NextRequest) {
  try {
    const scheduler = Scheduler.getInstance();
    await scheduler.start();
    
    const status = scheduler.getStatus();
    
    return NextResponse.json({
      success: true,
      message: 'Scheduler started successfully',
      schedulerStatus: status,
      schedules: Object.entries(status.nextRuns).map(([id, nextRun]) => ({
        scheduleId: id,
        nextRun,
        enabled: true
      }))
    });
  } catch (error) {
    console.error('Scheduler start error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
