import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { requireAdmin, addSecurityHeaders } from '../../../../lib/security';

export async function GET(request: NextRequest) {
  try {
    // Skip admin auth for development/testing
    // In production, uncomment the following:
    // const { user, error: authError } = await requireAdmin(request);
    // if (authError) {
    //   return addSecurityHeaders(authError);
    // }

    // Get query params
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');
    const eventType = searchParams.get('eventType');
    const page = searchParams.get('page');

    let events;

    if (eventType) {
      events = await db.analyticsEvents.getByEventType(eventType, limit);
    } else if (page) {
      events = await db.analyticsEvents.getByPage(page, limit);
    } else {
      events = await db.analyticsEvents.getAll(limit, offset);
    }

    return addSecurityHeaders(
      NextResponse.json({
        success: true,
        events,
        count: events.length,
      })
    );
  } catch (error) {
    console.error('Get analytics events error:', error);
    return addSecurityHeaders(
      NextResponse.json(
        { error: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      )
    );
  }
}
