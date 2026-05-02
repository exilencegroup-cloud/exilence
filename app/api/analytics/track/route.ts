import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/lib/database';

// POST - Track analytics event (client-side accessible)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      event_type,
      event_name,
      data,
      page,
      session_id,
      user_agent,
      referrer
    } = body;

    if (!event_type || !event_name) {
      return NextResponse.json(
        { error: 'event_type and event_name are required' },
        { status: 400 }
      );
    }

    // Save to database using server-side credentials (bypasses RLS)
    await db.analyticsEvents.create({
      event_type,
      event_name,
      data: data || {},
      page: page || '/',
      session_id: session_id || 'anonymous',
      user_agent: user_agent || null,
      referrer: referrer || null,
    });

    return NextResponse.json({
      success: true,
      message: 'Event tracked successfully'
    });

  } catch (error) {
    // Return success anyway - analytics shouldn't block UX
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      message: 'Event received but not stored'
    });
  }
}
