import { google } from 'googleapis';

const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

// Authenticate with Google Sheets
async function getSheetsClient() {
  let privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY || '';
  // Convert \n to actual newlines
  privateKey = privateKey.replace(/\\n/g, '\n');
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SHEETS_CLIENT_EMAIL,
    key: privateKey,
    scopes: SCOPES,
  });

  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}

// Get sheets client
export async function getSheets() {
  return await getSheetsClient();
}

// Sheet names
const SHEETS = {
  LEADS: 'Leads',
  CONVERSATIONS: 'Conversations',
  MEETINGS: 'Meetings',
  EMAIL_LOGS: 'Email Logs',
};

// Save a new lead
export async function saveLead(lead: {
  name: string;
  email: string;
  company: string;
  industry?: string;
  revenue?: string;
  intent_score?: number;
  status?: string;
  source?: string;
}) {
  const sheets = await getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  // Get current row count
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEETS.LEADS}!A:A`,
  });

  const rowCount = response.data.values?.length || 0;
  const newRow = rowCount + 1;

  // Add lead
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEETS.LEADS}!A:J`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [
        [
          newRow, // id
          lead.name || '',
          lead.email || '',
          lead.company || '',
          lead.industry || '',
          lead.revenue || '',
          lead.intent_score || 0,
          lead.status || 'new',
          lead.source || 'chatbot',
          new Date().toISOString(), // created_at
        ],
      ],
    },
  });

  return { success: true, id: newRow };
}

// Log a conversation message
export async function logConversation(data: {
  lead_id: number;
  message: string;
  role: 'user' | 'assistant';
}) {
  const sheets = await getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEETS.CONVERSATIONS}!A:D`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [
        [
          data.lead_id,
          data.message,
          data.role,
          new Date().toISOString(),
        ],
      ],
    },
  });

  return { success: true };
}

// Update lead status
export async function updateLeadStatus(leadId: number, status: string) {
  const sheets = await getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  // Find the row with this lead_id
  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEETS.LEADS}!A:A`,
  });

  const rows = response.data.values || [];
  let rowIndex = -1;

  for (let i = 0; i < rows.length; i++) {
    if (parseInt(rows[i][0]) === leadId) {
      rowIndex = i + 1; // 1-indexed
      break;
    }
  }

  if (rowIndex === -1) {
    throw new Error('Lead not found');
  }

  // Update status (column H, index 7)
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${SHEETS.LEADS}!H${rowIndex}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [[status]],
    },
  });

  return { success: true };
}

// Log an email
export async function logEmail(data: {
  lead_id: number;
  type: 'cold' | 'followup' | 'reply';
  status: 'sent' | 'failed';
}) {
  const sheets = await getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${SHEETS.EMAIL_LOGS}!A:E`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [
        [
          data.lead_id,
          data.type,
          data.status,
          new Date().toISOString(),
        ],
      ],
    },
  });

  return { success: true };
}

// Get lead by email
export async function getLeadByEmail(email: string) {
  const sheets = await getSheets();
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;

  const response = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `${SHEETS.LEADS}!A:J`,
  });

  const rows = response.data.values || [];

  for (const row of rows) {
    if (row[2] === email) {
      return {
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
    }
  }

  return null;
}
