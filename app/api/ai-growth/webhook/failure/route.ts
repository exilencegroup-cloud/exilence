import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      case_study_id,
      workflow_type,
      error_type,
      error_message,
      retry_count = 0,
      original_request,
      stack_trace
    } = body;

    if (!error_type || !error_message) {
      return NextResponse.json(
        { error: 'error_type and error_message are required' },
        { status: 400 }
      );
    }

    // Log the failure
    await aiGrowthDB.workflows.log({
      workflow_type: workflow_type || 'unknown',
      status: 'failed',
      case_study_id: case_study_id || null,
      details: {
        error_type,
        retry_count,
        original_request,
        stack_trace,
        webhook_received: true
      },
      errorMessage: error_message
    });

    // Determine if retryable
    const retryableErrors = ['validation_failed', 'api_timeout', 'network_error', 'rate_limited'];
    const isRetryable = retryableErrors.includes(error_type);

    // If retryable and under max retries, queue for retry
    if (isRetryable && retry_count < 3) {
      // In production, this would queue to a job system
      console.log(`Queuing retry for case study ${case_study_id}, attempt ${retry_count + 1}`);
      
      return NextResponse.json({
        success: true,
        action: 'retry_queued',
        data: {
          case_study_id,
          retry_count: retry_count + 1,
          max_retries: 3,
          retry_in_minutes: Math.pow(2, retry_count) * 5 // Exponential backoff: 5, 10, 20 min
        }
      });
    }

    // If not retryable or max retries exceeded, alert team
    if (!isRetryable || retry_count >= 3) {
      // In production, send Slack/email alert
      console.log(`Critical failure for case study ${case_study_id}: ${error_message}`);
      
      // Mark case study as failed if it exists
      if (case_study_id) {
        await aiGrowthDB.caseStudies.update(case_study_id, {
          status: 'archived',
          validation_errors: [error_message, `Failed after ${retry_count} retries`]
        });
      }

      return NextResponse.json({
        success: true,
        action: 'alert_sent',
        data: {
          case_study_id,
          error_type,
          final_retry_count: retry_count,
          requires_manual_intervention: true
        }
      });
    }

    return NextResponse.json({
      success: true,
      action: 'logged',
      data: {
        error_type,
        is_retryable: isRetryable
      }
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
