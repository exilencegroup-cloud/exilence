/**
 * Get scheduler status and next run times
 */

import { NextRequest, NextResponse } from 'next/server';
import { Scheduler } from '@/app/lib/automation/scheduler';

export async function GET(request: NextRequest) {
  try {
    const scheduler = Scheduler.getInstance();
    const status = scheduler.getStatus();
    
    return NextResponse.json({
      success: true,
      schedulerStatus: status,
      currentTime: new Date().toISOString(),
      nextRuns: status.nextRuns,
      activeSchedules: status.activeSchedules,
      isRunning: status.isRunning
    });
  } catch (error) {
    console.error('Scheduler status error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
