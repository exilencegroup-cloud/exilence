import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';
import { WorkflowLog } from '@/app/lib/ai-growth/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { workflow_type, status, case_study_id, topic_id, details, error_message } = body;

    if (!workflow_type || !status) {
      return NextResponse.json(
        { error: 'workflow_type and status are required' },
        { status: 400 }
      );
    }

    const logData = {
      workflow_type,
      status,
      case_study_id: case_study_id || null,
      topic_id: topic_id || null,
      details: details || {},
      error_message: error_message || null
    };

    const { data, error } = await aiGrowthDB.workflows.log(logData);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to log workflow', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: data?.id,
        workflow_type: logData.workflow_type,
        status: logData.status,
        created_at: new Date().toISOString()
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Workflow log error:', error);
    return NextResponse.json(
      { error: 'Failed to log workflow', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET - Retrieve workflow logs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const workflow_type = searchParams.get('workflow_type');
    const status = searchParams.get('status');
    const days = parseInt(searchParams.get('days') || '7');

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data: logs, error } = await aiGrowthDB.workflows.getRecent(days);

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch logs', details: error.message },
        { status: 500 }
      );
    }

    // Filter if needed
    let filtered = logs || [];
    if (workflow_type) {
      filtered = filtered.filter((l: WorkflowLog) => l.workflow_type === workflow_type);
    }
    if (status) {
      filtered = filtered.filter((l: WorkflowLog) => l.status === status);
    }

    return NextResponse.json({
      success: true,
      data: filtered,
      count: filtered.length,
      period: `${days} days`
    });

  } catch (error) {
    console.error('Workflow logs fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch logs', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
