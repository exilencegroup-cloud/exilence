import { NextRequest, NextResponse } from 'next/server';
import { processAllLeadStatuses, getStatusSummary, getStuckLeads, transitionLeadStatus } from '../../lib/leadStatusAutomation';
import { db } from '../../lib/database';

// GET: Get status summary or stuck leads
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'summary') {
      const summary = await getStatusSummary();
      return NextResponse.json({ summary });
    }

    if (action === 'stuck') {
      const status = searchParams.get('status') as any;
      const hours = parseInt(searchParams.get('hours') || '24', 10);
      
      if (!status) {
        return NextResponse.json({ error: 'Status required' }, { status: 400 });
      }

      const leads = await getStuckLeads(status, hours);
      return NextResponse.json({ leads, count: leads.length });
    }

    // Default: return summary
    const summary = await getStatusSummary();
    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Status API error:', error);
    return NextResponse.json(
      { error: 'Failed to get status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// POST: Process status updates or manual transitions
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, leadId, trigger, processAll } = body;

    // Manual status transition (from webhooks/events)
    if (action === 'transition' && leadId && trigger) {
      const success = await transitionLeadStatus(leadId, trigger);
      return NextResponse.json({ 
        success, 
        leadId, 
        trigger,
        message: success ? 'Status updated' : 'No matching transition rule'
      });
    }

    // Process all leads
    if (processAll || action === 'process') {
      const result = await processAllLeadStatuses();
      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    // Process single lead
    if (leadId && action === 'process') {
      const lead = await db.leads.getById(leadId);
      if (!lead) {
        return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
      }

      const { processLeadStatus } = await import('../../lib/leadStatusAutomation');
      const wasUpdated = await processLeadStatus(leadId);

      return NextResponse.json({
        success: true,
        leadId,
        wasUpdated,
        currentStatus: wasUpdated ? await db.leads.getById(leadId).then(l => l?.status) : lead.status,
      });
    }

    return NextResponse.json(
      { error: 'Invalid action. Use: transition, process, or set processAll: true' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Status API error:', error);
    return NextResponse.json(
      { error: 'Failed to process status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
