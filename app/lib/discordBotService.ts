/**
 * Discord Bot Service
 * Two-way communication and all notifications
 */

import { db, Lead, Meeting, Quote } from './database';

// Pending actions storage (in-memory for simplicity)
const pendingActions = new Map<string, {
  action: string;
  params: any[];
  description: string;
  timestamp: number;
}>();

interface DiscordConfig {
  botToken: string;
  clientId: string;
  guildId: string;
  channelId: string;
}

interface DiscordMessage {
  content: string;
  embeds?: any[];
  components?: any[];
}

interface NotificationEvent {
  type: 'new_lead' | 'email_opened' | 'email_clicked' | 'meeting_scheduled' | 'meeting_completed' | 'quote_sent' | 'quote_viewed' | 'contract_signed';
  leadId: string;
  leadName: string;
  data?: any;
}

/**
 * Send notification to Discord
 */
export async function sendDiscordNotification(event: NotificationEvent): Promise<boolean> {
  try {
    const config = getDiscordConfig();
    if (!config) {
      console.warn('Discord not configured. Notification skipped.');
      return false;
    }

    const message = formatNotificationMessage(event);
    
    const response = await fetch(`https://discord.com/api/v10/channels/${config.channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${config.botToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      console.error('Discord API error:', response.status);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Discord notification error:', error);
    return false;
  }
}

/**
 * Format notification message based on event type
 */
function formatNotificationMessage(event: NotificationEvent): DiscordMessage {
  const { type, leadName, leadId, data } = event;
  const leadUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/admin/leads`;

  let content = '';
  let embeds: any[] = [];

  switch (type) {
    case 'new_lead':
      content = `🔔 **New Lead: ${leadName}**`;
      embeds = [{
        title: 'New Lead Created',
        description: `Score: ${data?.score || 'N/A'}/10\nIndustry: ${data?.industry || 'N/A'}\nCompany: ${data?.company || 'N/A'}`,
        color: 0x00ff00,
        fields: [
          { name: 'Email', value: data?.email || 'N/A', inline: true },
          { name: 'Revenue', value: data?.revenue || 'N/A', inline: true },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'email_opened':
      content = `📧 **Email Opened: ${leadName}**`;
      embeds = [{
        title: 'Email Engagement',
        description: `${leadName} opened email "${data?.subject || 'N/A'}"`,
        color: 0x3498db,
        fields: [
          { name: 'Step', value: String(data?.step || 'N/A'), inline: true },
          { name: 'Opened At', value: new Date().toLocaleString(), inline: true },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'email_clicked':
      content = `🖱️ **Email Clicked: ${leadName}**`;
      embeds = [{
        title: 'Email Click-Through',
        description: `${leadName} clicked a link in email "${data?.subject || 'N/A'}"`,
        color: 0x9b59b6,
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'meeting_scheduled':
      content = `📅 **Meeting Scheduled: ${leadName}**`;
      embeds = [{
        title: 'Meeting Booked',
        description: `${leadName} scheduled a ${data?.type || 'strategy call'}`,
        color: 0xe67e22,
        fields: [
          { name: 'Date', value: new Date(data?.scheduledAt).toLocaleString(), inline: true },
          { name: 'Duration', value: `${data?.duration || 30} minutes`, inline: true },
          { name: 'Meeting Link', value: data?.meetingLink || 'N/A', inline: false },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'meeting_completed':
      content = `✅ **Meeting Completed: ${leadName}**`;
      embeds = [{
        title: 'Meeting Finished',
        description: `Meeting with ${leadName} has been completed`,
        color: 0x2ecc71,
        fields: [
          { name: 'Duration', value: `${data?.duration || 30} minutes`, inline: true },
          { name: 'Follow-up Actions', value: data?.followUpActions?.length || 0 + ' items', inline: true },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'quote_sent':
      content = `💰 **Quote Sent: ${leadName}**`;
      embeds = [{
        title: 'Quote Generated',
        description: `Quote sent to ${leadName} for ${data?.title || 'AI Implementation'}`,
        color: 0xf39c12,
        fields: [
          { name: 'Amount', value: `$${data?.total || 'N/A'}`, inline: true },
          { name: 'Valid Until', value: data?.validUntil || 'N/A', inline: true },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'quote_viewed':
      content = `👀 **Quote Viewed: ${leadName}**`;
      embeds = [{
        title: 'Quote Review',
        description: `${leadName} viewed the quote`,
        color: 0x1abc9c,
        url: `${leadUrl}/${leadId}`,
      }];
      break;

    case 'contract_signed':
      content = `🎉 **Contract Signed: ${leadName}**`;
      embeds = [{
        title: 'Deal Closed!',
        description: `${leadName} has signed the contract`,
        color: 0x00ff00,
        fields: [
          { name: 'Quote Amount', value: `$${data?.total || 'N/A'}`, inline: true },
          { name: 'Signed At', value: new Date().toLocaleString(), inline: true },
        ],
        url: `${leadUrl}/${leadId}`,
      }];
      break;
  }

  // Add reply prompt
  content += '\n\n💬 **Reply to this message to ask details or suggest actions.**';

  return { content, embeds };
}

/**
 * Process Discord message (user reply)
 */
export async function processDiscordMessage(message: string, userId: string): Promise<string> {
  try {
    console.log('Processing Discord message:', message);
    
    // Parse the message to extract command and parameters
    const lowerMessage = message.toLowerCase().trim();
    
    // Test response
    if (lowerMessage === 'test' || lowerMessage === 'hello') {
      return "Hello! I'm Exile, your AI sales assistant. I'm working correctly. Try asking about leads or use commands like `/lead [id]`.";
    }
    
    // Check if it's a command
    if (lowerMessage.startsWith('/')) {
      return await processCommand(lowerMessage);
    }
    
    // Check if it's a question about a lead
    const leadMatch = lowerMessage.match(/(?:what|who|how|when|where|why|is|are|can|could|should|would).*(?:lead|customer|client|deal|quote|meeting)/);
    if (leadMatch) {
      return await processLeadQuery(lowerMessage);
    }
    
    // Check if it's a suggestion to take action
    const actionMatch = lowerMessage.match(/(?:send|schedule|generate|create|update|delete|approve|reject)/);
    if (actionMatch) {
      return await processActionSuggestion(lowerMessage, userId);
    }
    
    // Default response
    return "I'm here to help. You can:\n- Use commands like `/lead [id]`, `/schedule [id] [time]`\n- Ask questions about leads\n- Suggest actions to take\n- Type 'test' to verify I'm working";
  } catch (error) {
    console.error('Process Discord message error:', error);
    return "Sorry, I encountered an error processing your request.";
  }
}

/**
 * Process Discord command
 */
async function processCommand(command: string): Promise<string> {
  const parts = command.split(' ');
  const cmd = parts[0];
  const args = parts.slice(1);

  switch (cmd) {
    case '/lead':
      if (args[0]) {
        return await getLeadDetails(args[0]);
      }
      return 'Usage: /lead [lead_id]';
    
    case '/schedule':
      if (args[0] && args[1]) {
        return await scheduleMeetingForLead(args[0], args[1]);
      }
      return 'Usage: /schedule [lead_id] [time]';
    
    case '/quote':
      if (args[0]) {
        return await generateQuoteForLead(args[0]);
      }
      return 'Usage: /quote [lead_id]';
    
    case '/status':
      if (args[0]) {
        return await getLeadStatus(args[0]);
      }
      return 'Usage: /status [lead_id]';
    
    default:
      return `Unknown command: ${cmd}`;
  }
}

/**
 * Process lead query
 */
async function processLeadQuery(query: string): Promise<string> {
  try {
    // Extract lead ID if mentioned
    const idMatch = query.match(/lead[_\s]?id[:\s]?([a-z0-9-]+)/i);
    if (idMatch) {
      return await getLeadDetails(idMatch[1]);
    }
    
    // Extract email if mentioned
    const emailMatch = query.match(/email[:\s]?([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i);
    if (emailMatch) {
      const lead = await db.leads.getByEmail(emailMatch[1]);
      if (lead) {
        return await formatLeadInfo(lead);
      }
      return `No lead found with email ${emailMatch[1]}`;
    }
    
    // For "latest lead" query
    if (query.includes('latest') || query.includes('recent')) {
      try {
        const leads = await db.leads.list({ limit: 1, orderBy: 'created_at', orderDirection: 'desc' });
        if (leads && leads.length > 0) {
          return await formatLeadInfo(leads[0]);
        }
        return "No leads found in the database yet.";
      } catch (dbError) {
        console.error('Database error fetching latest lead:', dbError);
        return "Could not fetch leads from database. Please check if the database is configured.";
      }
    }
    
    // Extract name if mentioned
    const nameMatch = query.match(/(?:lead|customer|client)(?:[:\s]?)([a-z\s]+)$/i);
    if (nameMatch) {
      try {
        const leads = await db.leads.list({ limit: 10 });
        const matchedLead = leads.find(l => l.name.toLowerCase().includes(nameMatch[2].toLowerCase()));
        if (matchedLead) {
          return await formatLeadInfo(matchedLead);
        }
      } catch (dbError) {
        console.error('Database error searching by name:', dbError);
      }
    }
    
    return "Could not identify which lead you're asking about. Please provide the lead ID or email.";
  } catch (error) {
    console.error('Process lead query error:', error);
    return "Sorry, I encountered an error processing your query about leads.";
  }
}

/**
 * Process action suggestion with AI-powered detection
 */
async function processActionSuggestion(query: string, userId: string): Promise<string> {
  try {
    const lowerQuery = query.toLowerCase();
    
    // Check for confirmation response
    if (lowerQuery === 'yes' || lowerQuery === 'confirm' || lowerQuery === 'proceed') {
      return await executePendingAction(userId);
    }
    
    if (lowerQuery === 'no' || lowerQuery === 'cancel' || lowerQuery === 'abort') {
      return await cancelPendingAction(userId);
    }
    
    // Extract lead ID from query
    const idMatch = query.match(/lead[_\s]?id[:\s]?([a-z0-9-]+)/i);
    const emailMatch = query.match(/email[:\s]?([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i);
    const nameMatch = query.match(/(?:lead|customer|client)(?:[:\s]?)([a-z\s]+)$/i);
    
    let leadId: string | null = null;
    
    if (idMatch) {
      leadId = idMatch[1];
    } else if (emailMatch) {
      const lead = await db.leads.getByEmail(emailMatch[1]);
      if (lead) leadId = lead.id;
    } else if (nameMatch) {
      const leads = await db.leads.list({ limit: 10 });
      const matchedLead = leads.find(l => l.name.toLowerCase().includes(nameMatch[2].toLowerCase()));
      if (matchedLead) leadId = matchedLead.id;
    }
    
    // If no lead specified, try to get latest lead
    if (!leadId && (lowerQuery.includes('latest') || lowerQuery.includes('recent'))) {
      const leads = await db.leads.list({ limit: 1, orderBy: 'created_at', orderDirection: 'desc' });
      if (leads.length > 0) leadId = leads[0].id;
    }
    
    // Send email action
    if (lowerQuery.includes('send') && lowerQuery.includes('email')) {
      if (!leadId) {
        return "Please specify which lead to send email to (by ID, email, or name). Example: 'Send follow-up email to lead [id]'";
      }
      
      const emailType = lowerQuery.includes('follow-up') ? 'follow-up' : 
                       lowerQuery.includes('welcome') ? 'welcome' : 'default';
      
      return await sendEmailToLead(leadId, emailType);
    }
    
    // Schedule meeting action
    if (lowerQuery.includes('schedule') && lowerQuery.includes('meeting')) {
      if (!leadId) {
        return "Please specify which lead to schedule meeting for (by ID, email, or name). Example: 'Schedule meeting for lead [id]'";
      }
      
      // Extract time from query
      const timeMatch = query.match(/(?:at|for|on)\s+([a-z0-9:\s]+(?:am|pm)?)/i);
      const time = timeMatch ? timeMatch[1] : 'tomorrow 2pm';
      
      return await scheduleMeetingForLead(leadId, time);
    }
    
    // Generate quote action
    if (lowerQuery.includes('generate') && lowerQuery.includes('quote')) {
      if (!leadId) {
        return "Please specify which lead to generate quote for (by ID, email, or name). Example: 'Generate quote for lead [id]'";
      }
      
      return await generateQuoteForLead(leadId);
    }
    
    // Update status action
    if (lowerQuery.includes('mark') || lowerQuery.includes('set') || lowerQuery.includes('update') || lowerQuery.includes('change')) {
      if (!leadId) {
        return "Please specify which lead to update (by ID, email, or name). Example: 'Mark lead [id] as engaged'";
      }
      
      const statusMap: Record<string, string> = {
        'new': 'new',
        'nurturing': 'nurturing',
        'engaged': 'engaged',
        'meeting booked': 'meeting_booked',
        'meeting complete': 'meeting_complete',
        'quote sent': 'quote_sent',
        'signed': 'signed',
        'customer': 'customer',
        'lost': 'lost',
      };
      
      let newStatus: string | null = null;
      for (const [key, value] of Object.entries(statusMap)) {
        if (lowerQuery.includes(key)) {
          newStatus = value;
          break;
        }
      }
      
      if (!newStatus) {
        return "Please specify the status. Example: 'Mark lead [id] as engaged'";
      }
      
      // Check if this is a critical action (marking as lost)
      if (newStatus === 'lost') {
        return await requestConfirmation(userId, {
          action: 'updateLeadStatusAction',
          params: [leadId, newStatus],
          description: `Mark lead as lost`,
        });
      }
      
      return await updateLeadStatusAction(leadId, newStatus);
    }
    
    // Update strategy action
    if (lowerQuery.includes('update') && lowerQuery.includes('strategy')) {
      if (!leadId) {
        return "Please specify which lead to update strategy for (by ID, email, or name).";
      }
      
      return await updateLeadStrategy(leadId);
    }
    
    return "I understand you want to take an action. I can:\n- Send email to a lead\n- Schedule a meeting\n- Generate a quote\n- Update lead status\n- Update strategy\n\nPlease specify the lead (by ID, email, or name) and the action.";
  } catch (error) {
    console.error('Process action suggestion error:', error);
    return "Sorry, I encountered an error processing your action request.";
  }
}

/**
 * Get lead details
 */
async function getLeadDetails(leadId: string): Promise<string> {
  const lead = await db.leads.getById(leadId);
  if (!lead) {
    return `Lead not found: ${leadId}`;
  }
  return await formatLeadInfo(lead);
}

/**
 * Format lead information
 */
async function formatLeadInfo(lead: Lead): Promise<string> {
  const meetings = await db.meetings.getByLead(lead.id);
  const quotes = await db.quotes.getByLead(lead.id);
  
  return `
**Lead: ${lead.name}**
- Email: ${lead.email}
- Company: ${lead.company || 'N/A'}
- Industry: ${lead.industry || 'N/A'}
- Score: ${lead.score}/10
- Status: ${lead.status}
- Created: ${new Date(lead.created_at).toLocaleDateString()}

**Meetings:** ${meetings.length}
**Quotes:** ${quotes.length}

[View in Admin](${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/admin/leads)
`;
}

/**
 * Schedule meeting for lead
 */
async function scheduleMeetingForLead(leadId: string, time: string): Promise<string> {
  try {
    const { scheduleMeeting } = await import('./meetingService');
    const meeting = await scheduleMeeting(leadId, 'strategy_call');
    
    if (meeting) {
      await sendDiscordNotification({
        type: 'meeting_scheduled',
        leadId,
        leadName: (await db.leads.getById(leadId))?.name || 'Unknown',
        data: {
          scheduledAt: meeting.scheduled_at,
          duration: meeting.duration,
          meetingLink: meeting.meeting_link,
        },
      });
      
      return `✅ Meeting scheduled for ${time}\nMeeting Link: ${meeting.meeting_link}`;
    }
    
    return 'Failed to schedule meeting';
  } catch (error) {
    console.error('Schedule meeting error:', error);
    return 'Failed to schedule meeting';
  }
}

/**
 * Send email to lead
 */
async function sendEmailToLead(leadId: string, emailType: string): Promise<string> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return `Lead not found: ${leadId}`;
    }
    
    const { sendEmail } = await import('./emailService');
    await sendEmail({
      to: lead.email,
      subject: `${emailType} from Exile`,
      body: `Hi ${lead.name},\n\nThis is a ${emailType} email from Exile.`,
    });
    
    await db.activityLog.logLeadEvent(leadId, 'email_sent', {
      email_type: emailType,
    });
    
    return `✅ ${emailType} email sent to ${lead.name} (${lead.email})`;
  } catch (error) {
    console.error('Send email error:', error);
    return 'Failed to send email';
  }
}

/**
 * Update lead status action
 */
async function updateLeadStatusAction(leadId: string, newStatus: string): Promise<string> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return `Lead not found: ${leadId}`;
    }
    
    await db.leads.updateStatus(leadId, newStatus as any);
    
    await db.activityLog.logLeadEvent(leadId, 'status_updated', {
      old_status: lead.status,
      new_status: newStatus,
    });
    
    return `✅ Lead status updated to ${newStatus} for ${lead.name}`;
  } catch (error) {
    console.error('Update status error:', error);
    return 'Failed to update lead status';
  }
}

/**
 * Update lead strategy
 */
async function updateLeadStrategy(leadId: string): Promise<string> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return `Lead not found: ${leadId}`;
    }
    
    // Regenerate strategy using AI via API
    const response = await fetch('/api/strategist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: lead.conversation || [],
        context: {
          name: lead.name,
          company: lead.company,
          industry: lead.industry,
          main_problem: lead.main_problem,
        },
      }),
    });
    
    const data = await response.json();
    const newStrategy = data.strategy;
    
    await db.leads.update(leadId, { strategy: newStrategy });
    
    await db.activityLog.logLeadEvent(leadId, 'strategy_updated', {
      strategy_summary: newStrategy?.business_summary || 'Updated',
    });
    
    return `✅ Strategy updated for ${lead.name}\nNew strategy: ${newStrategy?.business_summary || 'Updated successfully'}`;
  } catch (error) {
    console.error('Update strategy error:', error);
    return 'Failed to update strategy';
  }
}

/**
 * Generate quote for lead
 */
async function generateQuoteForLead(leadId: string): Promise<string> {
  try {
    const { generateQuote } = await import('./quoteService');
    const quote = await generateQuote(leadId);
    
    if (quote) {
      await sendDiscordNotification({
        type: 'quote_sent',
        leadId,
        leadName: (await db.leads.getById(leadId))?.name || 'Unknown',
        data: {
          title: quote.title,
          total: quote.total,
          validUntil: quote.validUntil,
        },
      });
      
      return `✅ Quote generated\nAmount: $${quote.total}\nValid Until: ${quote.validUntil}`;
    }
    
    return 'Failed to generate quote';
  } catch (error) {
    console.error('Generate quote error:', error);
    return 'Failed to generate quote';
  }
}

/**
 * Request confirmation for critical action
 */
async function requestConfirmation(userId: string, action: {
  action: string;
  params: any[];
  description: string;
}): Promise<string> {
  pendingActions.set(userId, {
    ...action,
    timestamp: Date.now(),
  });
  
  return `⚠️ **Confirmation Required**\n\n${action.description}\n\nReply 'yes' to confirm or 'no' to cancel.\n\nThis action will expire in 5 minutes.`;
}

/**
 * Execute pending action
 */
async function executePendingAction(userId: string): Promise<string> {
  const pending = pendingActions.get(userId);
  
  if (!pending) {
    return 'No pending action to execute.';
  }
  
  // Check if expired (5 minutes)
  if (Date.now() - pending.timestamp > 5 * 60 * 1000) {
    pendingActions.delete(userId);
    return 'Pending action has expired. Please try again.';
  }
  
  try {
    let result: string;
    
    switch (pending.action) {
      case 'updateLeadStatusAction':
        result = await updateLeadStatusAction(pending.params[0], pending.params[1]);
        break;
      default:
        result = 'Unknown action';
    }
    
    pendingActions.delete(userId);
    return result;
  } catch (error) {
    console.error('Execute pending action error:', error);
    pendingActions.delete(userId);
    return 'Failed to execute action';
  }
}

/**
 * Cancel pending action
 */
async function cancelPendingAction(userId: string): Promise<string> {
  const pending = pendingActions.get(userId);
  
  if (!pending) {
    return 'No pending action to cancel.';
  }
  
  pendingActions.delete(userId);
  return 'Action cancelled.';
}

/**
 * Get lead status
 */
async function getLeadStatus(leadId: string): Promise<string> {
  const lead = await db.leads.getById(leadId);
  if (!lead) {
    return `Lead not found: ${leadId}`;
  }
  
  return `Lead Status: ${lead.status}\nScore: ${lead.score}/10\nLast Updated: ${new Date(lead.updated_at).toLocaleString()}`;
}

/**
 * Get Discord configuration
 */
function getDiscordConfig(): DiscordConfig | null {
  const botToken = process.env.DISCORD_BOT_TOKEN;
  const clientId = process.env.DISCORD_CLIENT_ID;
  const guildId = process.env.DISCORD_GUILD_ID;
  const channelId = process.env.DISCORD_CHANNEL_ID;

  if (!botToken || !channelId) {
    return null;
  }

  return {
    botToken: botToken!,
    clientId: clientId!,
    guildId: guildId!,
    channelId: channelId!,
  };
}

/**
 * Check if Discord is configured
 */
export function isDiscordConfigured(): boolean {
  return !!(
    process.env.DISCORD_BOT_TOKEN &&
    process.env.DISCORD_CHANNEL_ID
  );
}

/**
 * Trigger notification for lead created
 */
export async function notifyLeadCreated(leadId: string): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'new_lead',
      leadId,
      leadName: lead.name,
      data: {
        email: lead.email,
        company: lead.company,
        industry: lead.industry,
        revenue: lead.revenue,
        score: lead.score,
      },
    });
  }
}

/**
 * Trigger notification for email opened
 */
export async function notifyEmailOpened(leadId: string, subject: string, step: number): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'email_opened',
      leadId,
      leadName: lead.name,
      data: { subject, step },
    });
  }
}

/**
 * Trigger notification for email clicked
 */
export async function notifyEmailClicked(leadId: string, subject: string): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'email_clicked',
      leadId,
      leadName: lead.name,
      data: { subject },
    });
  }
}

/**
 * Trigger notification for meeting scheduled
 */
export async function notifyMeetingScheduled(leadId: string, meetingData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'meeting_scheduled',
      leadId,
      leadName: lead.name,
      data: meetingData,
    });
  }
}

/**
 * Trigger notification for meeting completed
 */
export async function notifyMeetingCompleted(leadId: string, meetingData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'meeting_completed',
      leadId,
      leadName: lead.name,
      data: meetingData,
    });
  }
}

/**
 * Trigger notification for new proposal pending approval
 */
export async function notifyNewProposalPending(leadId: string, quoteData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'quote_sent',
      leadId,
      leadName: lead.name,
      data: {
        ...quoteData,
        pendingApproval: true,
      },
    });
  }
}

/**
 * Trigger notification for quote sent
 */
export async function notifyQuoteSent(leadId: string, quoteData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'quote_sent',
      leadId,
      leadName: lead.name,
      data: quoteData,
    });
  }
}

/**
 * Trigger notification for quote viewed
 */
export async function notifyQuoteViewed(leadId: string): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'quote_viewed',
      leadId,
      leadName: lead.name,
    });
  }
}

/**
 * Trigger notification for contract signed
 */
export async function notifyContractSigned(leadId: string, quoteData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (lead) {
    await sendDiscordNotification({
      type: 'contract_signed',
      leadId,
      leadName: lead.name,
      data: quoteData,
    });
  }
}

/**
 * Send high-value lead alert (score 8+) with instant notification
 */
export async function sendHighValueLeadAlert(leadId: string): Promise<void> {
  const lead = await db.leads.getById(leadId);
  if (!lead || lead.score < 8) return;

  const config = getDiscordConfig();
  if (!config) {
    console.warn('Discord not configured. High-value lead alert skipped.');
    return;
  }

  // Send urgent notification with special formatting
  const message = {
    content: `🚨 **HIGH-VALUE LEAD ALERT** 🚨\n\n**${lead.name}** - Score: ${lead.score}/10\n\n⚡ **Action Required: Prioritize this lead immediately!**`,
    embeds: [{
      title: '🔥 High-Value Lead Detected',
      description: `This lead scored ${lead.score}/10 and should be prioritized for immediate follow-up.`,
      color: 0xff0000, // Red for urgency
      fields: [
        { name: 'Name', value: lead.name, inline: true },
        { name: 'Email', value: lead.email, inline: true },
        { name: 'Company', value: lead.company || 'N/A', inline: true },
        { name: 'Industry', value: lead.industry || 'N/A', inline: true },
        { name: 'Revenue', value: lead.revenue || 'N/A', inline: true },
        { name: 'Source', value: lead.source, inline: true },
        { name: 'Project Type', value: lead.product_type || 'N/A', inline: true },
        { name: 'Timeline', value: lead.main_problem?.includes('Timeline') ? lead.main_problem.split('Timeline: ')[1]?.split('.')[0] || 'N/A' : 'N/A', inline: true },
      ],
      url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3001'}/admin/leads/${leadId}`,
      timestamp: new Date().toISOString(),
    }],
  };

  try {
    await fetch(`https://discord.com/api/v10/channels/${config.channelId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${config.botToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
  } catch (error) {
    console.error('Failed to send high-value lead alert:', error);
  }
}
