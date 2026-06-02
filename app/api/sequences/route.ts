import { NextRequest, NextResponse } from 'next/server';

// Email sequences configuration
const EMAIL_SEQUENCES = [
  {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to Exilence - Let\'s Build Your AI Solution',
    delayHours: 0,
    type: 'welcome',
    description: 'Initial welcome message with introduction',
    conditions: {
      status: ['new', 'qualified'],
      minScore: 3,
      maxScore: 10
    }
  },
  {
    id: 'qualification',
    name: 'Qualification Email',
    subject: 'Project Details - Next Steps for Your Project',
    delayHours: 2,
    type: 'qualification',
    description: 'Project qualification details and next steps',
    conditions: {
      status: ['qualified', 'hot'],
      minScore: 5,
      maxScore: 10
    }
  },
  {
    id: 'proposal',
    name: 'Proposal Email',
    subject: 'Your Custom Solution - Proposal & Pricing',
    delayHours: 24,
    type: 'proposal',
    description: 'Detailed proposal and pricing information',
    conditions: {
      status: ['qualified', 'hot'],
      minScore: 5,
      maxScore: 10
    }
  },
  {
    id: 'followup',
    name: 'Follow-up Email',
    subject: 'Following Up - Your Project',
    delayHours: 72,
    type: 'followup',
    description: 'Follow-up after proposal with special offer',
    conditions: {
      status: ['qualified', 'hot'],
      minScore: 5,
      maxScore: 10
    }
  },
  {
    id: 'nurture',
    name: 'Nurture Email',
    subject: 'AI Insights & Industry Trends',
    delayHours: 168,
    type: 'nurture',
    description: 'Industry insights and trends for long-term nurturing',
    conditions: {
      status: ['qualified', 'hot'],
      minScore: 5,
      maxScore: 10
    }
  }
];

// GET: List email sequences
export async function GET() {
  try {
    return NextResponse.json({ 
      sequences: EMAIL_SEQUENCES,
      total: EMAIL_SEQUENCES.length,
      provider: 'Resend',
      costPerEmail: 0.0004
    });
  } catch (error) {
    console.error('Sequences API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sequences', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST: Create custom sequence
export async function POST(request: NextRequest) {
  try {
    const sequenceData = await request.json();
    
    const newSequence = {
      id: `custom_${Date.now()}`,
      name: sequenceData.name || 'Custom Sequence',
      subject: sequenceData.subject || 'Custom Email',
      delayHours: sequenceData.delayHours || 0,
      type: sequenceData.type || 'custom',
      description: sequenceData.description || 'Custom email sequence',
      conditions: sequenceData.conditions || {},
      createdAt: new Date().toISOString()
    };

    console.log('📝 Custom sequence created:', newSequence);

    return NextResponse.json({ 
      success: true, 
      sequence: newSequence 
    });
  } catch (error) {
    console.error('Create sequence error:', error);
    return NextResponse.json(
      { error: 'Failed to create sequence', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// PATCH: Update sequence (mock implementation)
export async function PATCH(request: NextRequest) {
  try {
    const { id, ...updates } = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Sequence ID required' }, { status: 400 });
    }

    // Mock update - in production this would update database
    const sequence = EMAIL_SEQUENCES.find(seq => seq.id === id);
    if (!sequence) {
      return NextResponse.json({ error: 'Sequence not found' }, { status: 404 });
    }

    const updatedSequence = { ...sequence, ...updates, updatedAt: new Date().toISOString() };
    console.log('📝 Sequence updated:', updatedSequence);

    return NextResponse.json({ success: true, sequence: updatedSequence });
  } catch (error) {
    console.error('Update sequence error:', error);
    return NextResponse.json(
      { error: 'Failed to update sequence', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
