/**
 * Google Drive Sync Service
 * Syncs data to Google Sheets with multiple tabs for detailed tracking
 */

import { db, Lead, Meeting, Quote } from './database';

interface GoogleSheetsConfig {
  spreadsheetId: string;
  clientId: string;
  privateKey: string;
  clientEmail: string;
}

interface SyncResult {
  success: boolean;
  tab: string;
  rowsUpdated: number;
  error?: string;
}

/**
 * Sync lead data to Google Sheets - Leads tab
 */
export async function syncLeadsToGoogleSheets(): Promise<SyncResult> {
  try {
    const config = getGoogleSheetsConfig();
    if (!config) {
      return { success: false, tab: 'Leads', rowsUpdated: 0, error: 'Google Sheets not configured' };
    }

    const leads = await db.leads.list({ limit: 1000 }); // Get all leads
    
    // Format data for Leads tab
    const rows = leads.map((lead: Lead) => [
      lead.id,
      lead.name,
      lead.email,
      lead.phone_number || '',
      lead.company || '',
      lead.industry || '',
      lead.country || '',
      lead.revenue || '',
      lead.score,
      lead.status,
      lead.source || '',
      lead.product_name || '',
      lead.product_type || '',
      lead.main_problem || '',
      new Date(lead.created_at).toLocaleDateString(),
      new Date(lead.updated_at).toLocaleDateString(),
    ]);

    // Headers for Leads tab
    const headers = [
      'Lead ID',
      'Name',
      'Email',
      'Phone Number',
      'Company',
      'Industry',
      'Country',
      'Revenue',
      'Score',
      'Status',
      'Source',
      'Product Name',
      'Product Type',
      'Main Problem',
      'Created At',
      'Updated At',
    ];

    const data = [headers, ...rows];

    // Sync to Google Sheets
    const result = await writeToSheet(config, 'Leads', data);
    
    return {
      success: result.success,
      tab: 'Leads',
      rowsUpdated: rows.length,
      error: result.error,
    };
  } catch (error) {
    console.error('Sync leads error:', error);
    return { success: false, tab: 'Leads', rowsUpdated: 0, error: String(error) };
  }
}

/**
 * Sync meeting data to Google Sheets - Meetings tab
 */
export async function syncMeetingsToGoogleSheets(): Promise<SyncResult> {
  try {
    const config = getGoogleSheetsConfig();
    if (!config) {
      return { success: false, tab: 'Meetings', rowsUpdated: 0, error: 'Google Sheets not configured' };
    }

    const meetings = await db.meetings.list(1000);
    
    // Format data for Meetings tab
    const rows = await Promise.all(meetings.map(async (meeting: Meeting) => {
      const lead = await db.leads.getById(meeting.lead_id);
      return [
        meeting.id,
        meeting.lead_id,
        lead?.name || '',
        meeting.type,
        new Date(meeting.scheduled_at).toLocaleString(),
        meeting.duration,
        meeting.status,
        meeting.meeting_link || '',
        meeting.transcript || '',
        meeting.ai_notes || '',
        meeting.follow_up_actions ? JSON.stringify(meeting.follow_up_actions) : '',
        meeting.completed_at ? new Date(meeting.completed_at).toLocaleString() : '',
        new Date(meeting.created_at).toLocaleString(),
      ];
    }));

    // Headers for Meetings tab
    const headers = [
      'Meeting ID',
      'Lead ID',
      'Lead Name',
      'Type',
      'Scheduled At',
      'Duration (minutes)',
      'Status',
      'Meeting Link',
      'Transcript',
      'AI Notes',
      'Follow-up Actions',
      'Completed At',
      'Created At',
    ];

    const data = [headers, ...rows];

    const result = await writeToSheet(config, 'Meetings', data);
    
    return {
      success: result.success,
      tab: 'Meetings',
      rowsUpdated: rows.length,
      error: result.error,
    };
  } catch (error) {
    console.error('Sync meetings error:', error);
    return { success: false, tab: 'Meetings', rowsUpdated: 0, error: String(error) };
  }
}

/**
 * Sync quote data to Google Sheets - Quotes tab
 */
export async function syncQuotesToGoogleSheets(): Promise<SyncResult> {
  try {
    const config = getGoogleSheetsConfig();
    if (!config) {
      return { success: false, tab: 'Quotes', rowsUpdated: 0, error: 'Google Sheets not configured' };
    }

    const quotes = await db.quotes.list(1000);
    
    // Format data for Quotes tab
    const rows = await Promise.all(quotes.map(async (quote: Quote) => {
      const lead = await db.leads.getById(quote.lead_id);
      return [
        quote.id,
        quote.lead_id,
        lead?.name || '',
        quote.title || '',
        quote.description || '',
        quote.items ? JSON.stringify(quote.items) : '',
        quote.total,
        quote.notes || '',
        quote.status,
        quote.viewed_at ? new Date(quote.viewed_at).toLocaleString() : '',
        quote.approved_at ? new Date(quote.approved_at).toLocaleString() : '',
        quote.valid_until ? new Date(quote.valid_until).toLocaleString() : '',
        new Date(quote.created_at).toLocaleString(),
      ];
    }));

    // Headers for Quotes tab
    const headers = [
      'Quote ID',
      'Lead ID',
      'Lead Name',
      'Title',
      'Description',
      'Line Items',
      'Total',
      'Notes',
      'Status',
      'Viewed At',
      'Approved At',
      'Valid Until',
      'Created At',
    ];

    const data = [headers, ...rows];

    const result = await writeToSheet(config, 'Quotes', data);
    
    return {
      success: result.success,
      tab: 'Quotes',
      rowsUpdated: rows.length,
      error: result.error,
    };
  } catch (error) {
    console.error('Sync quotes error:', error);
    return { success: false, tab: 'Quotes', rowsUpdated: 0, error: String(error) };
  }
}

/**
 * Sync email data to Google Sheets - Emails tab
 */
export async function syncEmailsToGoogleSheets(): Promise<SyncResult> {
  try {
    const config = getGoogleSheetsConfig();
    if (!config) {
      return { success: false, tab: 'Emails', rowsUpdated: 0, error: 'Google Sheets not configured' };
    }

    const emailLogs = await db.emailLogs.list(1000);
    
    // Format data for Emails tab
    const rows = await Promise.all(emailLogs.map(async (log: any) => {
      const lead = await db.leads.getById(log.lead_id);
      return [
        log.id,
        log.lead_id,
        lead?.name || '',
        lead?.email || '',
        log.sequence_id || '',
        log.step_number,
        log.subject,
        log.body || '',
        log.status,
        log.sent_at ? new Date(log.sent_at).toLocaleString() : '',
        log.opened_at ? new Date(log.opened_at).toLocaleString() : '',
        log.clicked_at ? new Date(log.clicked_at).toLocaleString() : '',
        log.bounce_reason || '',
        new Date(log.created_at).toLocaleString(),
      ];
    }));

    // Headers for Emails tab
    const headers = [
      'Email Log ID',
      'Lead ID',
      'Lead Name',
      'Lead Email',
      'Sequence ID',
      'Step Number',
      'Subject',
      'Body',
      'Status',
      'Sent At',
      'Opened At',
      'Clicked At',
      'Bounce Reason',
      'Created At',
    ];

    const data = [headers, ...rows];

    const result = await writeToSheet(config, 'Emails', data);
    
    return {
      success: result.success,
      tab: 'Emails',
      rowsUpdated: rows.length,
      error: result.error,
    };
  } catch (error) {
    console.error('Sync emails error:', error);
    return { success: false, tab: 'Emails', rowsUpdated: 0, error: String(error) };
  }
}

/**
 * Sync activity log to Google Sheets - Activity Log tab
 */
export async function syncActivityLogToGoogleSheets(): Promise<SyncResult> {
  try {
    const config = getGoogleSheetsConfig();
    if (!config) {
      return { success: false, tab: 'Activity Log', rowsUpdated: 0, error: 'Google Sheets not configured' };
    }

    const activities = await db.activityLog.list(1000);
    
    // Format data for Activity Log tab
    const rows = await Promise.all(activities.map(async (activity: any) => {
      const lead = await db.leads.getById(activity.lead_id);
      return [
        activity.id,
        activity.lead_id,
        lead?.name || '',
        activity.action,
        activity.details ? JSON.stringify(activity.details) : '',
        activity.metadata ? JSON.stringify(activity.metadata) : '',
        new Date(activity.created_at).toLocaleString(),
      ];
    }));

    // Headers for Activity Log tab
    const headers = [
      'Activity ID',
      'Lead ID',
      'Lead Name',
      'Action',
      'Details',
      'Metadata',
      'Created At',
    ];

    const data = [headers, ...rows];

    const result = await writeToSheet(config, 'Activity Log', data);
    
    return {
      success: result.success,
      tab: 'Activity Log',
      rowsUpdated: rows.length,
      error: result.error,
    };
  } catch (error) {
    console.error('Sync activity log error:', error);
    return { success: false, tab: 'Activity Log', rowsUpdated: 0, error: String(error) };
  }
}

/**
 * Sync all data to Google Sheets
 */
export async function syncAllToGoogleSheets(): Promise<SyncResult[]> {
  const results: SyncResult[] = [];
  
  results.push(await syncLeadsToGoogleSheets());
  results.push(await syncMeetingsToGoogleSheets());
  results.push(await syncQuotesToGoogleSheets());
  results.push(await syncEmailsToGoogleSheets());
  results.push(await syncActivityLogToGoogleSheets());
  
  return results;
}

/**
 * Get Google Sheets configuration from environment variables
 */
function getGoogleSheetsConfig(): GoogleSheetsConfig | null {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SHEET_ID;
  const clientId = process.env.GOOGLE_SHEETS_CLIENT_EMAIL; // Using client email as client ID
  const privateKey = process.env.GOOGLE_SHEETS_PRIVATE_KEY;
  const clientEmail = process.env.GOOGLE_SHEETS_CLIENT_EMAIL;

  if (!spreadsheetId || !privateKey || !clientEmail) {
    return null;
  }

  return {
    spreadsheetId,
    clientId: clientId!,
    privateKey: privateKey!,
    clientEmail: clientEmail!,
  };
}

/**
 * Write data to Google Sheets tab
 * Note: This is a placeholder. In production, use the Google Sheets API
 */
async function writeToSheet(config: GoogleSheetsConfig, tab: string, data: any[][]): Promise<{ success: boolean; error?: string }> {
  try {
    // In production, implement Google Sheets API call
    // For now, log the data that would be synced
    console.log(`Would sync ${data.length - 1} rows to Google Sheets tab: ${tab}`);
    
    /* 
    // Production implementation using googleapis:
    const { GoogleAuth } = require('google-auth-library');
    const { google } = require('googleapis');
    
    const auth = new GoogleAuth({
      credentials: {
        client_email: config.clientEmail,
        private_key: config.privateKey,
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    
    const sheets = google.sheets({ version: 'v4', auth });
    
    await sheets.spreadsheets.values.update({
      spreadsheetId: config.spreadsheetId,
      range: `${tab}!A1`,
      valueInputOption: 'RAW',
      resource: {
        values: data,
      },
    });
    */
    
    return { success: true };
  } catch (error) {
    console.error('Write to sheet error:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Check if Google Sheets is configured
 */
export function isGoogleSheetsConfigured(): boolean {
  return !!(
    process.env.GOOGLE_SHEETS_SHEET_ID &&
    process.env.GOOGLE_SHEETS_PRIVATE_KEY &&
    process.env.GOOGLE_SHEETS_CLIENT_EMAIL
  );
}
