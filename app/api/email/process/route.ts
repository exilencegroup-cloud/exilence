import { NextRequest, NextResponse } from 'next/server';
import { processLeadEmailSequence } from '../../../lib/emailService';
import { db } from '../../../lib/database';

// Process email sequences for leads
// Can be called via cron job or manually
export async function POST(request: NextRequest) {
  try {
    const { leadId, processAll = false } = await request.json();

    if (leadId) {
      // Process specific lead
      const success = await processLeadEmailSequence(leadId);
      return NextResponse.json({ 
        success, 
        leadId,
        message: success ? 'Email sent' : 'No email to send'
      });
    }

    if (processAll) {
      // Process all leads that need emails
      // Get leads that are in nurturing/engaged status
      const leads = await db.leads.list({
        status: 'nurturing',
        limit: 100,
      });

      const engagedLeads = await db.leads.list({
        status: 'engaged',
        limit: 100,
      });

      const allLeads = [...leads, ...engagedLeads];
      const results = [];

      for (const lead of allLeads) {
        try {
          const success = await processLeadEmailSequence(lead.id);
          results.push({ leadId: lead.id, email: lead.email, success });
        } catch (error) {
          results.push({ 
            leadId: lead.id, 
            email: lead.email, 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }

      const sentCount = results.filter(r => r.success).length;
      
      return NextResponse.json({
        success: true,
        processed: results.length,
        sent: sentCount,
        results,
      });
    }

    return NextResponse.json(
      { error: 'Must provide leadId or set processAll to true' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Process email error:', error);
    return NextResponse.json(
      { error: 'Failed to process emails', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint to check status (for cron job monitoring)
export async function GET() {
  try {
    // Count leads needing emails
    const nurturingCount = await db.leads.count({ status: 'nurturing' });
    const engagedCount = await db.leads.count({ status: 'engaged' });
    
    // Get recent email metrics
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const recentLogs = await db.emailLogs.getByLead('all'); // This won't work as is, need different approach
    
    return NextResponse.json({
      status: 'ok',
      leadsNeedingEmails: nurturingCount + engagedCount,
      byStatus: {
        nurturing: nurturingCount,
        engaged: engagedCount,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to get status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
