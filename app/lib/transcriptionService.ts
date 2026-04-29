/**
 * Transcription Service using Groq Whisper
 * Free transcription service for meeting audio
 */

export interface TranscriptionResult {
  text: string;
  duration: number;
  language: string;
}

export interface FormattedTranscript {
  header: {
    leadName: string;
    company: string;
    date: string;
    duration: string;
  };
  participants: string[];
  discussion: TranscriptSegment[];
  keyPoints: string[];
  actionItems: ActionItem[];
  aiInsights: string;
}

export interface TranscriptSegment {
  timestamp: string;
  speaker: string;
  content: string;
}

export interface ActionItem {
  item: string;
  assignedTo?: string;
  dueDate?: string;
}

/**
 * Transcribe audio using Groq Whisper API (Free)
 */
export async function transcribeAudio(audioFile: File | Buffer): Promise<TranscriptionResult | null> {
  try {
    const groqApiKey = process.env.GROQ_API_KEY;
    
    if (!groqApiKey) {
      console.warn('Groq API key not configured. Using fallback.');
      return generateFallbackTranscription();
    }

    // Prepare form data
    const formData = new FormData();
    
    if (audioFile instanceof File) {
      formData.append('file', audioFile);
    } else {
      // Convert Buffer to Blob/File
      const blob = new Blob([audioFile as any], { type: 'audio/wav' });
      formData.append('file', blob as any);
    }

    formData.append('model', 'whisper-large-v3');
    formData.append('response_format', 'json');
    formData.append('language', 'en');

    const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqApiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      console.error('Groq Whisper API error:', response.status);
      return generateFallbackTranscription();
    }

    const data = await response.json();
    
    return {
      text: data.text,
      duration: data.duration || 0,
      language: data.language || 'en',
    };
  } catch (error) {
    console.error('Transcription error:', error);
    return generateFallbackTranscription();
  }
}

/**
 * Format transcription professionally
 */
export function formatTranscription(
  transcription: string,
  metadata: {
    leadName: string;
    company: string;
    date: string;
    duration: number;
    participants?: string[];
  }
): FormattedTranscript {
  // Parse raw transcription into segments
  const segments = parseTranscriptionToSegments(transcription);
  
  // Extract key points using simple keyword matching
  const keyPoints = extractKeyPoints(transcription);
  
  // Extract action items
  const actionItems = extractActionItems(transcription);
  
  // Generate AI insights
  const aiInsights = generateAIInsights(transcription, metadata);

  return {
    header: {
      leadName: metadata.leadName,
      company: metadata.company,
      date: metadata.date,
      duration: formatDuration(metadata.duration),
    },
    participants: metadata.participants || ['Lead', 'Sales Rep', 'Exile (AI)'],
    discussion: segments,
    keyPoints,
    actionItems,
    aiInsights,
  };
}

/**
 * Parse raw transcription into timestamped segments
 */
function parseTranscriptionToSegments(text: string): TranscriptSegment[] {
  // If the transcription already has timestamps, parse them
  // Otherwise, create segments based on paragraph breaks
  const paragraphs = text.split('\n\n').filter(p => p.trim());
  
  return paragraphs.map((para, index) => {
    // Try to extract timestamp if present
    const timestampMatch = para.match(/\[(\d{2}:\d{2})\]/);
    const timestamp = timestampMatch ? timestampMatch[1] : formatTimestamp(index * 30); // Assume 30s per segment
    
    // Try to extract speaker if present
    const speakerMatch = para.match(/^(\w+):/);
    const speaker = speakerMatch ? speakerMatch[1] : 'Unknown';
    
    // Remove timestamp and speaker from content
    const content = para
      .replace(/\[\d{2}:\d{2}\]/g, '')
      .replace(/^\w+:/, '')
      .trim();
    
    return {
      timestamp,
      speaker,
      content,
    };
  });
}

/**
 * Extract key points from transcription
 */
function extractKeyPoints(text: string): string[] {
  const keywords = [
    'current',
    'challenge',
    'problem',
    'budget',
    'timeline',
    'decision',
    'implementation',
    'integration',
    'requirements',
    'solution',
  ];
  
  const sentences = text.split(/[.!?]+/).filter(s => s.trim());
  const keyPoints: string[] = [];
  
  sentences.forEach(sentence => {
    const lowerSentence = sentence.toLowerCase();
    if (keywords.some(kw => lowerSentence.includes(kw))) {
      keyPoints.push(sentence.trim());
    }
  });
  
  // Return top 5 key points
  return keyPoints.slice(0, 5);
}

/**
 * Extract action items from transcription
 */
function extractActionItems(text: string): ActionItem[] {
  const actionKeywords = ['need to', 'should', 'will', 'going to', 'plan to', 'next step', 'follow up'];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim());
  const actionItems: ActionItem[] = [];
  
  sentences.forEach(sentence => {
    const lowerSentence = sentence.toLowerCase();
    if (actionKeywords.some(kw => lowerSentence.includes(kw))) {
      actionItems.push({
        item: sentence.trim(),
      });
    }
  });
  
  return actionItems.slice(0, 5);
}

/**
 * Generate AI insights from transcription
 */
function generateAIInsights(text: string, metadata: any): string {
  // Simple heuristic-based insights
  const insights: string[] = [];
  
  if (text.toLowerCase().includes('budget')) {
    insights.push('Budget discussion indicates clear financial planning.');
  }
  
  if (text.toLowerCase().includes('timeline')) {
    insights.push('Timeline expectations are established.');
  }
  
  if (text.toLowerCase().includes('decision') || text.toLowerCase().includes('approve')) {
    insights.push('Decision-making process is in progress.');
  }
  
  if (insights.length === 0) {
    insights.push('Meeting focused on understanding requirements and exploring solutions.');
  }
  
  return insights.join(' ');
}

/**
 * Format duration in human-readable format
 */
function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}m ${remainingSeconds}s`;
}

/**
 * Format timestamp as MM:SS
 */
function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Generate fallback transcription when API is not available
 */
function generateFallbackTranscription(): TranscriptionResult {
  return {
    text: '[Transcription not available - Audio recording required for full transcription]',
    duration: 0,
    language: 'en',
  };
}

/**
 * Export formatted transcript as text
 */
export function exportTranscriptAsText(transcript: FormattedTranscript): string {
  let output = '';
  
  // Header
  output += 'MEETING TRANSCRIPT\n';
  output += '==================\n\n';
  output += `Lead: ${transcript.header.leadName}\n`;
  output += `Company: ${transcript.header.company}\n`;
  output += `Date: ${transcript.header.date}\n`;
  output += `Duration: ${transcript.header.duration}\n\n`;
  
  // Participants
  output += 'PARTICIPANTS\n';
  output += '------------\n';
  transcript.participants.forEach(p => {
    output += `- ${p}\n`;
  });
  output += '\n';
  
  // Discussion
  output += 'DISCUSSION\n';
  output += '----------\n';
  transcript.discussion.forEach(segment => {
    output += `[${segment.timestamp}] ${segment.speaker}: ${segment.content}\n`;
  });
  output += '\n';
  
  // Key Points
  output += 'KEY POINTS\n';
  output += '----------\n';
  transcript.keyPoints.forEach((point, i) => {
    output += `${i + 1}. ${point}\n`;
  });
  output += '\n';
  
  // Action Items
  output += 'ACTION ITEMS\n';
  output += '------------\n';
  transcript.actionItems.forEach((item, i) => {
    output += `${i + 1}. ${item.item}`;
    if (item.assignedTo) output += ` (Assigned to: ${item.assignedTo})`;
    if (item.dueDate) output += ` (Due: ${item.dueDate})`;
    output += '\n';
  });
  output += '\n';
  
  // AI Insights
  output += 'AI INSIGHTS\n';
  output += '-----------\n';
  output += transcript.aiInsights;
  output += '\n';
  
  return output;
}
