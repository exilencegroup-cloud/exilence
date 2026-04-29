import { NextRequest, NextResponse } from 'next/server';
import { db } from '../../../lib/database';
import { addSecurityHeaders, createErrorResponse } from '../../../lib/security';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ quoteId: string }> }
) {
  try {
    const { quoteId } = await params;

    // 1. Get quote
    const quote = await db.quotes.getById(quoteId);
    if (!quote) {
      return addSecurityHeaders(createErrorResponse('Quote not found', 404));
    }

    // 2. Get lead info
    const lead = await db.leads.getById(quote.lead_id);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }

    // 3. Return quote and lead data
    return addSecurityHeaders(NextResponse.json({
      success: true,
      quote: {
        id: quote.id,
        title: quote.title,
        description: quote.description,
        items: quote.items,
        subtotal: quote.subtotal,
        discount: quote.discount,
        tax: quote.tax,
        total: quote.total,
        notes: quote.notes,
        status: quote.status,
        valid_until: quote.valid_until,
        viewed_at: quote.viewed_at,
        sent_at: quote.sent_at,
        pdf_url: quote.pdf_url,
      },
      lead: {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        company: lead.company,
      },
    }));

  } catch (error) {
    console.error('Get quote error:', error);
    return addSecurityHeaders(createErrorResponse(
      'Failed to fetch quote',
      500,
      error
    ));
  }
}
