import { NextRequest, NextResponse } from 'next/server';
import { getLeadByEmail } from '../../../lib/googleSheets';

export async function POST(request: NextRequest) {
  try {
    const { email, customContext } = await request.json();

    // Get lead data
    const lead = await getLeadByEmail(email);

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    // Generate cold email
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    const genUrl = baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`;
    const genResponse = await fetch(`${genUrl}/api/email/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'cold',
        leadData: lead,
        context: customContext || 'They visited our website and showed interest in AI solutions',
      }),
    });

    if (!genResponse.ok) {
      throw new Error('Failed to generate email');
    }

    const genData = await genResponse.json();

    // Send email with new subject and HTML
    const sendUrl = baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`;
    const sendResponse = await fetch(`${sendUrl}/api/email/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: lead.email,
        subject: genData.subject,
        htmlContent: genData.email,
        textContent: genData.textContent,
        leadId: lead.id,
        type: 'cold',
      }),
    });

    if (!sendResponse.ok) {
      throw new Error('Failed to send email');
    }

    return NextResponse.json({ 
      success: true, 
      email: lead.email,
      subject: genData.subject 
    });
  } catch (error) {
    console.error('Cold email error:', error);
    return NextResponse.json(
      { error: 'Failed to send cold email' },
      { status: 500 }
    );
  }
}
