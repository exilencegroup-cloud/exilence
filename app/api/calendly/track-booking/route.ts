import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';

export async function POST(request: NextRequest) {
  try {
    const { email, eventType, scheduledAt, inviteeUri } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    // Find existing lead
    const existingLead = await db.leads.getByEmail(email);

    if (existingLead) {
      // Update lead status to meeting_booked
      const updatedLead = await db.leads.update(existingLead.id, {
        status: 'meeting_booked',
      });

      // Create meeting record
      const meeting = await db.meetings.create({
        lead_id: existingLead.id,
        type: eventType || 'strategy_call',
        scheduled_at: scheduledAt,
        duration: 30, // Default 30 minutes
        status: 'scheduled',
        meeting_link: inviteeUri || '',
      });

      // Log activity
      await db.activityLog.logLeadEvent(existingLead.id, 'meeting_booked', {
        event_type: eventType || 'strategy_call',
        scheduled_at: scheduledAt,
        source: 'calendly_widget',
      });

      return NextResponse.json({
        success: true,
        leadId: existingLead.id,
        meetingId: meeting.id,
        action: 'updated',
      });
    } else {
      // No existing lead - this shouldn't happen if they filled form/chat first
      // But handle it gracefully
      return NextResponse.json({
        success: false,
        message: 'Lead not found. Booking not tracked in CRM.',
      }, { status: 404 });
    }
  } catch (error) {
    console.error('Track booking error:', error);
    return NextResponse.json(
      { error: 'Failed to track booking' },
      { status: 500 }
    );
  }
}
