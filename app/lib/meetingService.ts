// Simplified meeting service for compatibility
import { createGoogleMeetEvent, isGoogleMeetConfigured } from './googleMeetService';
import { notifyMeetingScheduled, notifyMeetingCompleted } from './discordBotService';
import { buildMeetingPrepPacket } from './meetingAIAgent';
import type { Lead, Meeting as DbMeeting } from './database';

export type MeetingType = 'strategy_call' | 'demo' | 'overview';

interface Meeting {
  id: string;
  link: string;
  type?: MeetingType;
  scheduledAt?: Date;
}

// Get available meeting types based on lead score
export function getAvailableMeetingTypes(lead: Lead): MeetingType[] {
  if (!lead.score) return ['demo'];
  
  if (lead.score >= 8) {
    return ['strategy_call', 'demo', 'overview'];
  } else if (lead.score >= 5) {
    return ['demo', 'overview'];
  } else {
    return ['demo'];
  }
}

// Get available time slots
export async function getAvailableSlots(date: string): Promise<string[]> {
  // Mock available slots
  return ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
}

// Schedule meeting with Google Meet
export async function scheduleMeeting(
  leadId: string,
  type: MeetingType,
  preferredTime?: string
): Promise<{ success: boolean; meeting?: Meeting; error?: string }> {
  try {
    // Mock lead for compatibility
    const lead: Lead = {
      id: leadId,
      name: 'Mock Lead',
      email: 'mock@example.com',
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      score: 5,
      current_email_step: 0,
    };

    // Check if meeting type is available for this lead
    const availableTypes = getAvailableMeetingTypes(lead);
    if (!availableTypes.includes(type)) {
      return { success: false, error: 'Meeting type not available for this lead score' };
    }

    // Database functionality removed - return mock meeting
    const meeting: Meeting = {
      id: 'mock-' + Date.now(),
      link: 'https://meet.google.com/mock-' + Date.now(),
      type,
      scheduledAt: preferredTime ? new Date(preferredTime) : new Date()
    };

    return { success: true, meeting };
  } catch (error) {
    console.error('Failed to schedule meeting:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Quick book meeting (simplified)
export async function quickBookMeeting(
  leadId: string,
  type: MeetingType
): Promise<{ success: boolean; meeting?: Meeting; error?: string }> {
  return await bookMeeting(leadId, type);
}

// Book meeting alias
export async function bookMeeting(
  leadId: string,
  type: MeetingType,
  scheduledAt?: string
): Promise<{ success: boolean; meeting?: Meeting; error?: string }> {
  try {
    const meeting: Meeting = {
      id: 'mock-' + Date.now(),
      link: 'https://meet.google.com/mock-' + Date.now(),
      type,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined
    };

    return { success: true, meeting };
  } catch (error) {
    console.error('Failed to book meeting:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Generate meeting prep materials
export async function generateMeetingPrep(
  lead: Lead,
  meetingType: MeetingType
): Promise<{ summary: string; questions: string[]; topics: string[] }> {
  try {
    const prep = buildMeetingPrepPacket(lead, {
      id: `prep-${lead.id}`,
      lead_id: lead.id,
      type: meetingType,
      scheduled_at: new Date().toISOString(),
      status: 'scheduled',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as DbMeeting);

    return {
      summary: prep.brief,
      questions: prep.discoveryQuestions,
      topics: prep.recommendedAgenda,
    };
  } catch (error) {
    console.error('Failed to generate meeting prep:', error);
    return {
      summary: 'Failed to generate prep materials',
      questions: [],
      topics: []
    };
  }
}

// Complete a meeting
export async function completeMeeting(
  meetingId: string,
  transcript?: string,
  aiNotes?: string,
  followUpActions?: string[]
): Promise<boolean> {
  try {
    console.log('Meeting completion disabled:', { meetingId, transcript, aiNotes, followUpActions });
    return true;
  } catch (error) {
    console.error('Failed to complete meeting:', error);
    return false;
  }
}

// Get meeting status
export async function getMeetingStatus(meetingId: string): Promise<{
  status: 'scheduled' | 'completed' | 'cancelled';
  details?: any;
}> {
  try {
    return {
      status: 'scheduled',
      details: {
        id: meetingId,
        link: 'https://meet.google.com/mock-' + meetingId
      }
    };
  } catch (error) {
    console.error('Failed to get meeting status:', error);
    return { status: 'cancelled' };
  }
}
