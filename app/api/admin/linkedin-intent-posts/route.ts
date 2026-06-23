import { NextRequest, NextResponse } from 'next/server';
import { db, type AgentTask } from '../../../lib/database';
import {
  LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
  LINKEDIN_INTENT_POST_DISCOVERY_RUN_ENTITY,
  LINKEDIN_INTENT_POST_ENTITY,
  type LinkedInIntentPost,
} from '../../../lib/linkedinIntentPostDiscovery';
import { addSecurityHeaders } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    const limit = clampLimit(request.nextUrl.searchParams.get('limit'));
    const [postTasks, runTasks] = await Promise.all([
      db.agentTasks.list({
        agentName: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
        entityType: LINKEDIN_INTENT_POST_ENTITY,
        status: 'needs_review',
        limit,
        orderBy: 'created_at',
        orderDirection: 'desc',
      }),
      db.agentTasks.list({
        agentName: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
        entityType: LINKEDIN_INTENT_POST_DISCOVERY_RUN_ENTITY,
        limit: 1,
        orderBy: 'created_at',
        orderDirection: 'desc',
      }),
    ]);

    return json({
      success: true,
      endpoint: '/api/admin/linkedin-intent-posts',
      latest_run: formatRun(runTasks[0]),
      posts: postTasks.map(formatPostTask).filter(Boolean),
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/admin/linkedin-intent-posts',
      error: error instanceof Error ? error.message : 'Failed to load LinkedIn intent posts',
      latest_run: null,
      posts: [],
    }, 500);
  }
}

function formatRun(task?: AgentTask) {
  if (!task) return null;
  const output = task.output || {};
  return {
    id: task.id,
    status: task.status,
    created_at: task.created_at,
    completed_at: task.completed_at,
    error: task.error || output.error || null,
    found: Number(output.found || 0),
    stored: Number(output.stored || 0),
    limit: Number(output.limit || 0),
    generated_at: String(output.generated_at || ''),
    markets: Array.isArray(output.markets) ? output.markets : [],
  };
}

function formatPostTask(task: AgentTask) {
  const post = task.output?.post as LinkedInIntentPost | undefined;
  if (!post?.post_url) return null;
  return {
    id: task.id,
    status: task.status,
    created_at: task.created_at,
    updated_at: task.updated_at,
    confidence: task.confidence,
    quality_score: task.quality_score,
    quality_flags: task.quality_flags || [],
    manager_decision: task.manager_decision,
    requires_human_approval: task.requires_human_approval,
    post,
  };
}

function clampLimit(value: string | null) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return 100;
  return Math.min(Math.max(Math.floor(parsed), 1), 250);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
