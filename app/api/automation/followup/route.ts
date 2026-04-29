import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { updateLeadStatus } from '../../../lib/googleSheets';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

async function getSheetsClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    key: process.env.GOOGLE_SHEETS_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: SCOPES,
  });
  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}

// Get leads that need follow-up
async function getLeadsNeedingFollowup() {
  const sheets = await getSheetsClient();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Leads!A:J',
  });

  const rows = response.data.values || [];
  const leads = [];

  for (const row of rows) {
    if (row.length < 10) continue;

    const lead = {
      id: parseInt(row[0]),
      name: row[1],
      email: row[2],
      company: row[3],
      industry: row[4],
      revenue: row[5],
      intent_score: parseInt(row[6]),
      status: row[7],
      source: row[8],
      created_at: row[9],
    };

    // Check if lead needs follow-up (status is 'new' or 'contacted' and created > 2 days ago)
    if (['new', 'contacted'].includes(lead.status)) {
      const createdDate = new Date(lead.created_at);
      const daysSinceCreated = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24);

      if (daysSinceCreated >= 2) {
        leads.push(lead);
      }
    }
  }

  return leads;
}

// Check if lead has any conversation after last email
async function hasRecentConversation(leadId: number) {
  const sheets = await getSheetsClient();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: 'Conversations!A:D',
  });

  const rows = response.data.values || [];

  for (const row of rows) {
    if (parseInt(row[0]) === leadId) {
      const timestamp = new Date(row[3]);
      const daysSince = (Date.now() - timestamp.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince < 2) {
        return true;
      }
    }
  }

  return false;
}

export async function POST(request: NextRequest) {
  try {
    const leads = await getLeadsNeedingFollowup();

    const results = [];

    for (const lead of leads) {
      // Skip if has recent conversation
      if (await hasRecentConversation(lead.id)) {
        continue;
      }

      // Generate follow-up email
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
      const genUrl = baseUrl.startsWith('http') ? baseUrl : `https://${baseUrl}`;
      const genResponse = await fetch(`${genUrl}/api/email/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'followup',
          leadData: lead,
          context: 'We sent a cold email 2+ days ago with no response',
        }),
      });

      if (!genResponse.ok) {
        console.error('Failed to generate email for lead:', lead.id);
        continue;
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
          type: 'followup',
        }),
      });

      if (!sendResponse.ok) {
        console.error('Failed to send email to lead:', lead.id);
        continue;
      }

      // Update lead status
      await updateLeadStatus(lead.id, 'followed_up');

      results.push({
        leadId: lead.id,
        email: lead.email,
        status: 'sent',
      });
    }

    return NextResponse.json({ success: true, processed: results.length, results });
  } catch (error) {
    console.error('Follow-up automation error:', error);
    return NextResponse.json(
      { error: 'Failed to run follow-up automation' },
      { status: 500 }
    );
  }
}
