import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../../lib/database';
import { requireAuth, addSecurityHeaders, createErrorResponse } from '../../../../lib/security';

export async function GET(request: NextRequest) {
  try {
    // 1. Require authentication
    const { user, error: authError } = await requireAuth(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // 2. Verify admin access
    const isAdmin = user.app_metadata?.role === 'admin';
    if (!isAdmin) {
      return addSecurityHeaders(createErrorResponse('Admin access required', 403));
    }

    // 3. Get pending quotes
    const quotes = await db.quotes.getByApprovalStatus('pending');

    // 4. Enrich with lead and meeting data
    const enrichedQuotes = await Promise.all(
      quotes.map(async (quote) => {
        const lead = await db.leads.getById(quote.lead_id);
        const meeting = quote.meeting_id 
          ? await db.meetings.getById?.(quote.meeting_id)
          : null;

        return {
          ...quote,
          lead: lead ? {
            id: lead.id,
            name: lead.name,
            email: lead.email,
            company: lead.company,
            industry: lead.industry,
            main_problem: lead.main_problem,
          } : null,
          meeting: meeting ? {
            transcript: meeting.transcript,
            notes: meeting.notes,
          } : null,
        };
      })
    );

    // 5. Return success
    return addSecurityHeaders(NextResponse.json({
      success: true,
      quotes: enrichedQuotes,
      count: enrichedQuotes.length,
    }));

  } catch (error) {
    console.error('Get pending quotes error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to fetch pending quotes',
      500,
      error
    ));
  }
}
