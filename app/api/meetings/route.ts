import { NextRequest, NextResponse } from 'next/server';
import { bookMeeting, getAvailableSlots, getAvailableMeetingTypes } from '../../lib/meetingService';
import { db } from '../../lib/database';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const leadId = searchParams.get('leadId');
    const action = searchParams.get('action');

    if (action === 'slots') {
      const date = searchParams.get('date') || new Date().toISOString();
      const slots = getAvailableSlots(new Date(date));
      return NextResponse.json({ slots });
    }

    if (action === 'types' && leadId) {
      const lead = await db.leads.getById(leadId);
      if (!lead) return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      const types = getAvailableMeetingTypes(lead);
      return NextResponse.json({ types });
    }

    if (leadId) {
      const meetings = await db.meetings.getByLead(leadId);
      return NextResponse.json({ meetings });
    }

    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { leadId, type, scheduledAt } = await request.json();
    
    if (!leadId || !type || !scheduledAt) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = await bookMeeting(leadId, type, scheduledAt);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Unknown' }, { status: 500 });
  }
}
