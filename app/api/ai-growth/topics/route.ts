import { NextRequest, NextResponse } from 'next/server';
import { listSeoTopics, updateSeoTopicStatus } from '../../../lib/seoIntelligence';
import { addSecurityHeaders } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const VALID_STATUSES = new Set(['pending', 'selected', 'rejected', 'completed']);

export async function GET(request: NextRequest) {
  try {
    const status = request.nextUrl.searchParams.get('status') || 'all';
    const limit = clampInteger(request.nextUrl.searchParams.get('limit'), 100, 1, 250);
    const offset = clampInteger(request.nextUrl.searchParams.get('offset'), 0, 0, 10000);
    const topics = await listSeoTopics({ status, limit, offset });

    return json({
      success: true,
      endpoint: '/api/ai-growth/topics',
      data: topics,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/ai-growth/topics',
      error: error instanceof Error ? error.message : 'Failed to load SEO topics',
      data: [],
    }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const id = typeof body.id === 'string' ? body.id : '';
    const status = typeof body.status === 'string' ? body.status : '';

    if (!id || !VALID_STATUSES.has(status)) {
      return json({ success: false, error: 'Valid id and status are required' }, 400);
    }

    const topic = await updateSeoTopicStatus(id, status as 'pending' | 'selected' | 'rejected' | 'completed');
    if (!topic) return json({ success: false, error: 'Topic not found' }, 404);

    return json({
      success: true,
      endpoint: '/api/ai-growth/topics',
      data: topic,
    });
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/ai-growth/topics',
      error: error instanceof Error ? error.message : 'Failed to update SEO topic',
    }, 500);
  }
}

function clampInteger(value: string | null, fallback: number, min: number, max: number) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return fallback;
  return Math.min(Math.max(parsed, min), max);
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
