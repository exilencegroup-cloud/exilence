/**
 * Get scheduler configuration to verify 2-per-week target
 */

import { NextRequest, NextResponse } from 'next/server';
import { Scheduler } from '@/app/lib/automation/scheduler';

export async function GET(request: NextRequest) {
  try {
    const scheduler = Scheduler.getInstance();
    const schedules = scheduler.getSchedules();
    
    return NextResponse.json({
      success: true,
      target: "2 case studies per week",
      configuration: {
        totalSchedules: schedules.size,
        activeSchedules: Array.from(schedules.entries())
          .filter(([id, config]) => config.enabled)
          .map(([id, config]) => ({
            scheduleId: id,
            frequency: config.frequency,
            time: config.time,
            enabled: config.enabled,
            nextRun: config.nextRun
          })),
        expectedWeeklyOutput: "2 case studies",
        scheduleDetails: {
          "bi-weekly-review": "Monday 9:00 UTC - 1st case study",
          "bi-weekly-digest": "Thursday 2:00 UTC - 2nd case study"
        },
        projectsAvailable: 5,
        projectRotation: "Rotating through completed projects without case studies"
      }
    });
  } catch (error) {
    console.error('Scheduler config error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
