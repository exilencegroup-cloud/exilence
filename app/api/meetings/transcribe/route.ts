import { NextRequest, NextResponse } from 'next/server';
import { processMeetingRecording } from '../../../lib/meetingTranscriptionService';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const meetingId = formData.get('meetingId') as string;
    const audioFile = formData.get('audioFile') as File | null;
    const transcript = formData.get('transcript') as string | null;
    const recordingUrl = formData.get('recordingUrl') as string | null;

    if (!meetingId) {
      return NextResponse.json({ error: 'Meeting ID required' }, { status: 400 });
    }

    if (!audioFile && !transcript) {
      return NextResponse.json({ error: 'Either audio file or transcript required' }, { status: 400 });
    }

    // Process the meeting recording
    const result = await processMeetingRecording(
      meetingId,
      audioFile || undefined,
      transcript || undefined,
      recordingUrl || undefined
    );

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      summary: result.summary,
    });
  } catch (error) {
    console.error('Transcribe meeting error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
