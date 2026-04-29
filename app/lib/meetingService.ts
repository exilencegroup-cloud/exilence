import { db, Lead, Meeting } from './database';
import { createGoogleMeetEvent, isGoogleMeetConfigured } from './googleMeetService';
import { notifyMeetingScheduled, notifyMeetingCompleted } from './discordBotService';

// Meeting types and configurations
export type MeetingType = 'strategy_call' | 'demo' | 'overview';

interface MeetingConfig {
  type: MeetingType;
  duration: number;
  description: string;
  aiPrepPrompt: string;
}

const MEETING_CONFIGS: Record<MeetingType, MeetingConfig> = {
  strategy_call: {
    type: 'strategy_call',
    duration: 30,
    description: 'AI Strategy Discussion - Personalized AI implementation strategy for your business',
    aiPrepPrompt: `You are Exile, an AI Expert Agent at Exilence. You are about to conduct a strategy call with a potential client.

Your role:
1. Review their business information and strategy (if available)
2. Ask clarifying questions about their challenges
3. Explain how AI can solve their specific problems
4. Discuss implementation approach and timeline
5. Address any concerns or objections
6. Guide them toward next steps (quote/meeting)

Be professional, knowledgeable, and helpful. Focus on understanding their needs before pitching solutions.`,
  },
  demo: {
    type: 'demo',
    duration: 45,
    description: 'Technical Demo - Live demonstration of AI solutions',
    aiPrepPrompt: `You are Exile, conducting a technical demo for a potential client.

Your role:
1. Understand their technical requirements
2. Demonstrate relevant AI capabilities
3. Explain technical implementation details
4. Answer technical questions
5. Discuss integration with their existing systems
6. Provide technical recommendations

Focus on showing, not just telling. Use specific examples relevant to their industry.`,
  },
  overview: {
    type: 'overview',
    duration: 20,
    description: 'Product Overview - Introduction to Exilence AI services',
    aiPrepPrompt: `You are Exile, giving a product overview to a potential client.

Your role:
1. Introduce Exilence and our AI services
2. Explain our approach to AI implementation
3. Share relevant case studies
4. Answer general questions
5. Determine if they're a good fit
6. Guide to appropriate next steps

Keep it high-level and engaging. Focus on value and outcomes.`,
  },
};

// Generate meeting link (Zoom or custom)
export async function generateMeetingLink(leadId: string, type: MeetingType): Promise<string> {
  // In production, integrate with Zoom API or similar
  // For now, generate a placeholder link
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://meet.exilence.app';
  return `${baseUrl}/meet/${leadId}?type=${type}`;
}

// Generate AI prep materials for the meeting
export async function generateMeetingPrep(lead: Lead, type: MeetingType): Promise<string> {
  const config = MEETING_CONFIGS[type];
  
  try {
    // Check if OpenAI is configured
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return generateFallbackPrep(lead, type);
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `${config.aiPrepPrompt}

Lead Information:
- Name: ${lead.name}
- Company: ${lead.company || 'Not provided'}
- Industry: ${lead.industry || 'Not provided'}
- Main Problem: ${lead.main_problem || 'Not specified'}
- Lead Score: ${lead.score}/10

${lead.strategy ? `
Strategy Context:
- Business Summary: ${lead.strategy.business_summary}
- Key Problems: ${lead.strategy.key_problems.join(', ')}
- Recommended Systems: ${lead.strategy.recommended_systems.join(', ')}
- Expected Outcomes: ${lead.strategy.expected_outcomes.join(', ')}
- Implementation Phases: ${lead.strategy.implementation_phases.join(', ')}
` : ''}

Generate a briefing document for this meeting including:
1. Key talking points
2. Questions to ask
3. Recommended solutions to discuss
4. Potential objections and responses
5. Next steps to propose`,
          },
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Generate meeting prep error:', error);
    return generateFallbackPrep(lead, type);
  }
}

function generateFallbackPrep(lead: Lead, type: MeetingType): string {
  const config = MEETING_CONFIGS[type];
  
  return `# Meeting Prep: ${lead.name} from ${lead.company || 'Unknown Company'}

## Meeting Details
- Type: ${config.description}
- Duration: ${config.duration} minutes
- Lead Score: ${lead.score}/10

## Key Information
- Industry: ${lead.industry || 'Not specified'}
- Main Challenge: ${lead.main_problem || 'Not specified'}

${lead.strategy ? `
## Strategy Context
${lead.strategy.business_summary}

**Recommended Systems:**
${lead.strategy.recommended_systems.map(s => `- ${s}`).join('\n')}

**Expected Outcomes:**
${lead.strategy.expected_outcomes.map(o => `- ${o}`).join('\n')}
` : ''}

## Suggested Talking Points
1. Welcome and introductions
2. Confirm their main business challenges
3. Discuss how AI can address those challenges
4. Share relevant case studies or examples
5. Explain implementation approach
6. Discuss timeline and next steps

## Questions to Ask
- What prompted you to explore AI solutions?
- What does success look like for you?
- What's your timeline for implementation?
- Who else is involved in the decision?
- What's your budget range for this project?

## Next Steps to Propose
- Schedule technical deep-dive (if strategy call)
- Send detailed quote (if demo)
- Provide case studies (if overview)`;
}

// Schedule a meeting for a lead
export async function scheduleMeeting(
  leadId: string,
  type: MeetingType = 'strategy_call',
  scheduledAt?: Date
): Promise<Meeting | null> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return null;

    const config = MEETING_CONFIGS[type];
    const meetingDate = scheduledAt || new Date(Date.now() + 24 * 60 * 60 * 1000); // Default to tomorrow

    // Generate AI prep materials
    const prepMaterials = await generateMeetingPrep(lead, type);

    // Generate meeting link using Google Meet
    const endTime = new Date(meetingDate.getTime() + config.duration * 60 * 1000);
    const meetResult = await createGoogleMeetEvent({
      title: `${config.description} - ${lead.company || lead.name}`,
      description: `Strategy call with ${lead.name} from ${lead.company || 'Unknown'}`,
      startTime: meetingDate.toISOString(),
      endTime: endTime.toISOString(),
      attendees: [lead.email],
    });

    const meetingLink = meetResult?.meetLink || await generateMeetingLink(leadId, type);

    // Create meeting in database
    const meeting = await db.meetings.create({
      lead_id: leadId,
      type,
      scheduled_at: meetingDate.toISOString(),
      duration: config.duration,
      status: 'scheduled',
      meeting_link: meetingLink,
      ai_notes: prepMaterials,
    });

    // Update lead status
    await db.leads.updateStatus(leadId, 'meeting_booked');

    // Log activity
    await db.activityLog.logLeadEvent(leadId, 'meeting_scheduled', {
      meeting_id: meeting.id,
      type,
      scheduled_at: meetingDate.toISOString(),
      google_meet_enabled: isGoogleMeetConfigured(),
    });

    // Send Discord notification
    notifyMeetingScheduled(leadId, {
      type,
      scheduledAt: meetingDate.toISOString(),
      duration: config.duration,
      meetingLink: meetingLink,
    }).catch(err => {
      console.error('Failed to send Discord notification:', err);
    });

    return meeting;
  } catch (error) {
    console.error('Schedule meeting error:', error);
    return null;
  }
}

// Complete a meeting (called after AI meeting ends)
export async function completeMeeting(
  meetingId: string,
  transcript?: string,
  aiNotes?: string,
  followUpActions?: string[]
): Promise<boolean> {
  try {
    const meeting = await db.meetings.getById?.(meetingId);
    if (!meeting) return false;

    await db.meetings.complete(meetingId, aiNotes, transcript);

    if (followUpActions && followUpActions.length > 0) {
      await db.meetings.update(meetingId, {
        follow_up_actions: followUpActions,
      });
    }

    // Update lead status
    await db.leads.updateStatus(meeting.lead_id, 'meeting_complete');

    // Log activity
    await db.activityLog.logLeadEvent(meeting.lead_id, 'meeting_completed', {
      meeting_id: meetingId,
      duration: meeting.duration,
      follow_up_actions: followUpActions,
    });

    // Send Discord notification
    notifyMeetingCompleted(meeting.lead_id, {
      duration: meeting.duration,
      followUpActions,
    }).catch(err => {
      console.error('Failed to send Discord notification:', err);
    });

    // Generate quote after meeting completion
    const lead = await db.leads.getById(meeting.lead_id);
    if (lead && transcript) {
      try {
        const { generateQuote } = await import('./quoteService');
        await generateQuote(meeting.lead_id, transcript);
        console.log('Quote generated successfully after meeting completion');
      } catch (error) {
        console.error('Failed to generate quote after meeting:', error);
        // Don't fail the meeting completion if quote generation fails
      }
    }

    return true;
  } catch (error) {
    console.error('Complete meeting error:', error);
    return false;
  }
}

// Get available time slots (simplified - always available for AI)
export function getAvailableSlots(
  date: Date,
  duration: number = 30,
  startHour: number = 9,
  endHour: number = 17
): Date[] {
  const slots: Date[] = [];
  const current = new Date(date);
  current.setHours(startHour, 0, 0, 0);

  const end = new Date(date);
  end.setHours(endHour, 0, 0, 0);

  while (current < end) {
    slots.push(new Date(current));
    current.setMinutes(current.getMinutes() + duration);
  }

  return slots;
}

// Get meeting types available for a lead
export function getAvailableMeetingTypes(lead: Lead): MeetingType[] {
  if (lead.score >= 8) {
    return ['strategy_call', 'demo', 'overview'];
  } else if (lead.score >= 5) {
    return ['strategy_call', 'overview'];
  } else {
    return ['overview'];
  }
}

// Book meeting via API
export async function bookMeeting(leadId: string, type: MeetingType, scheduledAt: string): Promise<{ success: boolean; meeting?: Meeting; error?: string }> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return { success: false, error: 'Lead not found' };
    }

    // Check if meeting type is available for this lead
    const availableTypes = getAvailableMeetingTypes(lead);
    if (!availableTypes.includes(type)) {
      return { success: false, error: 'Meeting type not available for this lead score' };
    }

    const meeting = await scheduleMeeting(leadId, type, new Date(scheduledAt));
    if (!meeting) {
      return { success: false, error: 'Failed to schedule meeting' };
    }

    return { success: true, meeting };
  } catch (error) {
    console.error('Book meeting error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
