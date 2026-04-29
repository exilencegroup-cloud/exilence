import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../lib/database';

// GET: List email sequences
export async function GET() {
  try {
    const sequences = await db.emailSequences.getAll();
    return NextResponse.json({ sequences });
  } catch (error) {
    console.error('Sequences API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sequences', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// PATCH: Update sequence
export async function PATCH(request: NextRequest) {
  try {
    const { id, ...updates } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Sequence ID required' }, { status: 400 });
    }

    const sequence = await db.emailSequences.update(id, updates);
    return NextResponse.json({ success: true, sequence });
  } catch (error) {
    console.error('Update sequence error:', error);
    return NextResponse.json(
      { error: 'Failed to update sequence', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
