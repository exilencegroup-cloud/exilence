import { db, Meeting, Lead } from './database';
import {
  analyzeMeetingTranscriptForSales,
  buildMeetingIntelligenceQuoteContext,
  formatMeetingIntelligenceSummary,
  type MeetingIntelligence,
} from './meetingAIAgent';
import { AGENT_NAMES, runManagerAgentStep } from './agentOrchestrator';

interface MeetingSummary {
  keyPoints: string[];
  actionItems: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  budgetMentioned?: string;
  timelineMentioned?: string;
  objections?: string[];
  nextSteps?: string[];
  quoteRecommendations?: Array<{
    name: string;
    description: string;
    quantity: number;
    unit_price: number;
  }>;
}

// Transcribe audio file using OpenAI Whisper
export async function transcribeAudio(audioFile: File): Promise<string> {
  try {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('OpenAI Whisper API error');
    }

    const data = await response.json();
    return data.text;
  } catch (error) {
    console.error('Transcribe audio error:', error);
    throw error;
  }
}

// Analyze transcript using GPT-4
export async function analyzeTranscript(transcript: string, lead: Lead): Promise<MeetingSummary> {
  try {
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return generateFallbackSummary(transcript, lead);
    }

    const context = `
Lead Information:
- Name: ${lead.name}
- Company: ${lead.company || 'Unknown'}
- Industry: ${lead.industry || 'Unknown'}
- Lead Score: ${lead.score}/10
- Main Problem: ${lead.main_problem || 'Not specified'}

${lead.strategy ? `
Strategy Context:
- Business Summary: ${lead.strategy.business_summary}
- Recommended Systems: ${lead.strategy.recommended_systems.join(', ')}
- Expected Outcomes: ${lead.strategy.expected_outcomes.join(', ')}
` : ''}

Meeting Transcript:
${transcript}
`;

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
            content: `You are Exile, an AI Expert Agent at Exilence. Analyze this meeting transcript and provide a structured summary.

${context}

Provide the analysis in JSON format with this structure:
{
  "keyPoints": ["point 1", "point 2", "point 3"],
  "actionItems": ["action 1 with owner", "action 2 with owner"],
  "sentiment": "positive" or "neutral" or "negative",
  "budgetMentioned": "budget range mentioned or null",
  "timelineMentioned": "timeline mentioned or null",
  "objections": ["objection 1", "objection 2"] or [],
  "nextSteps": ["step 1", "step 2"],
  "quoteRecommendations": [
    {
      "name": "Service name",
      "description": "What this includes",
      "quantity": 1,
      "unit_price": 15000
    }
  ]
}

Focus on:
1. Key discussion points
2. Action items with clear owners
3. Overall sentiment of the meeting
4. Any budget or timeline mentions
5. Objections raised
6. Next steps agreed upon
7. Quote recommendations based on project scope discussed`,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI GPT-4 API error');
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Extract JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    return generateFallbackSummary(transcript, lead);
  } catch (error) {
    console.error('Analyze transcript error:', error);
    return generateFallbackSummary(transcript, lead);
  }
}

function generateFallbackSummary(transcript: string, lead: Lead): MeetingSummary {
  // Simple keyword-based analysis as fallback
  const lowerTranscript = transcript.toLowerCase();
  
  const sentiment: 'positive' | 'neutral' | 'negative' = 
    lowerTranscript.includes('interested') || lowerTranscript.includes('excited') || lowerTranscript.includes('great') ? 'positive' :
    lowerTranscript.includes('concerned') || lowerTranscript.includes('worried') ? 'negative' : 'neutral';

  const budgetMatch = transcript.match(/\$[\d,]+/g);
  const budgetMentioned = budgetMatch ? budgetMatch[0] : undefined;

  const timelineMatch = transcript.match(/(\d+)\s*(week|month|day)s?/gi);
  const timelineMentioned = timelineMatch ? timelineMatch[0] : undefined;

  return {
    keyPoints: [
      'Discussed AI implementation needs',
      'Reviewed project requirements',
      'Explored potential solutions',
    ],
    actionItems: [
      'Send detailed proposal',
      'Schedule technical deep-dive',
      'Provide case studies',
    ],
    sentiment,
    budgetMentioned,
    timelineMentioned,
    objections: [],
    nextSteps: [
      'Review proposal',
      'Schedule follow-up meeting',
    ],
    quoteRecommendations: [
      {
        name: 'AI Strategy Consulting',
        description: 'Comprehensive AI strategy development',
        quantity: 1,
        unit_price: 5000,
      },
      {
        name: 'AI System Development',
        description: 'Custom AI solution development',
        quantity: 1,
        unit_price: 25000,
      },
    ],
  };
}

// Save transcription to meeting
export async function saveTranscription(
  meetingId: string,
  transcript: string,
  summary: MeetingSummary,
  intelligence?: MeetingIntelligence,
  transcriptSource?: string
): Promise<boolean> {
  try {
    const meeting = await db.meetings.getById?.(meetingId);
    if (!meeting) return false;

    // Update meeting with transcript and summary
    const updateData: Partial<Meeting> = {
      transcript,
      notes: JSON.stringify(summary, null, 2),
      transcript_source: transcriptSource,
    };

    if (intelligence) {
      updateData.ai_notes = formatMeetingIntelligenceSummary(intelligence);
      updateData.ai_agent_summary = intelligence.summary;
      updateData.ai_agent_status = 'intelligence_ready';
      updateData.ai_meeting_intelligence = intelligence;
      updateData.ai_quote_context = buildMeetingIntelligenceQuoteContext(intelligence);
      updateData.ai_agent_processed_at = new Date().toISOString();
    }

    await db.meetings.update(meetingId, updateData);

    // Log activity
    await db.activityLog.logLeadEvent(meeting.lead_id, 'meeting_transcribed', {
      meeting_id: meetingId,
      sentiment: summary.sentiment,
      key_points_count: summary.keyPoints.length,
      action_items_count: summary.actionItems.length,
      ai_agent_status: intelligence ? 'intelligence_ready' : undefined,
    });

    if (intelligence) {
      await db.activityLog.logLeadEvent(meeting.lead_id, 'meeting_ai_intelligence_ready', {
        meeting_id: meetingId,
        qualification: intelligence.qualification,
        confidence: intelligence.confidence,
        budget: intelligence.budgetMentioned,
        timeline: intelligence.timelineMentioned,
        proposal_items: intelligence.proposalRecommendation.items.map((item) => item.name),
      });

      await runManagerAgentStep({
        agentName: AGENT_NAMES.meetingIntelligence,
        entityType: 'meeting',
        entityId: meetingId,
        leadId: meeting.lead_id,
        input: {
          transcriptSource,
          transcriptLength: transcript.length,
        },
        output: intelligence as unknown as Record<string, any>,
        confidence: intelligence.confidence,
      });
    }

    return true;
  } catch (error) {
    console.error('Save transcription error:', error);
    return false;
  }
}

// Process meeting recording (transcribe + analyze + save)
export async function processMeetingRecording(
  meetingId: string,
  audioFile?: File,
  transcript?: string,
  recordingUrl?: string
): Promise<{ success: boolean; summary?: MeetingSummary; intelligence?: MeetingIntelligence; error?: string }> {
  try {
    const meeting = await db.meetings.getById?.(meetingId);
    if (!meeting) {
      return { success: false, error: 'Meeting not found' };
    }

    const lead = await db.leads.getById(meeting.lead_id);
    if (!lead) {
      return { success: false, error: 'Lead not found' };
    }

    let finalTranscript = transcript;

    // Transcribe audio if provided
    if (audioFile) {
      finalTranscript = await transcribeAudio(audioFile);
    } else if (!finalTranscript) {
      return { success: false, error: 'Either audio file or transcript required' };
    }

    // Analyze transcript
    const summary = await analyzeTranscript(finalTranscript, lead);
    const intelligence = analyzeMeetingTranscriptForSales(finalTranscript, lead, meeting);

    // Save to meeting
    const transcriptSource = audioFile ? 'audio_upload' : 'manual_transcript';
    const saved = await saveTranscription(meetingId, finalTranscript, summary, intelligence, transcriptSource);
    if (!saved) {
      return { success: false, error: 'Failed to save transcription' };
    }

    // Update meeting with recording URL if provided
    if (recordingUrl) {
      await db.meetings.update(meetingId, {
        recording_url: recordingUrl,
      });
    }

    return { success: true, summary, intelligence };
  } catch (error) {
    console.error('Process meeting recording error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    };
  }
}
