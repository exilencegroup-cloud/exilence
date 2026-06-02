/**
 * Discord Bot Service
 * Two-way communication and all notifications
 */

import { db, type Contract, type Lead, type Meeting, type Quote } from './database';
import {
  buildDiscordApprovalButtons,
  parseDiscordApprovalCustomId,
} from './discordApprovalActions';
import { AGENT_NAMES, runManagerAgentStep } from './agentOrchestrator';
import {
  approveQuoteForDelivery,
  buildQuoteApprovalCommands,
  buildQuoteReviewPreview,
  createPendingQuoteForReview,
  rejectPendingQuoteReview,
  reviseQuoteForApproval,
} from './quoteReview';
import {
  buildContractApprovalCommands,
  buildContractReviewPreview,
  reviseContractForApproval,
} from './contractReview';
import { approveContractForSigning, rejectContractReview } from './contractService';
import {
  approveKickoffPlanForDelivery,
  buildKickoffApprovalCommands,
  buildKickoffReviewPreview,
  rejectKickoffPlanReview,
  reviseKickoffPlanForApproval,
} from './onboardingKickoffReview';
import { appBaseUrl, brandDiscordApprovalContent, buildDiscordApprovalEmbed } from './brandSystem';

// Pending actions storage (in-memory for simplicity)
const pendingActions = new Map<string, {
  action: string;
  params: any[];
  description: string;
  timestamp: number;
}>();

const pendingQuoteRevisions = new Map<string, {
  quoteId: string;
  timestamp: number;
}>();

const pendingContractRevisions = new Map<string, {
  contractId: string;
  timestamp: number;
}>();

const pendingKickoffRevisions = new Map<string, {
  contractId: string;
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

interface DiscordActionResult {
  success: boolean;
  message: string;
  handled?: boolean;
}

const ACTIVE_DRAFT_REVIEW_STATUSES = new Set(['pending', 'running', 'needs_review', 'approval_required']);

async function hasActiveDraftReviewTask(input: {
  agentName: string;
  entityType: string;
  entityId: string;
}) {
  const existingTasks = await db.agentTasks.list({
    agentName: input.agentName,
    entityType: input.entityType,
    entityId: input.entityId,
  });

  return existingTasks.some((task) => ACTIVE_DRAFT_REVIEW_STATUSES.has(task.status));
}

async function ensureProposalDraftQualityReviewTask(leadId: string, quote: Quote) {
  const alreadyQueued = await hasActiveDraftReviewTask({
    agentName: AGENT_NAMES.proposal,
    entityType: 'quote',
    entityId: quote.id,
  });
  if (alreadyQueued) return;

  await runManagerAgentStep({
    agentName: AGENT_NAMES.proposal,
    entityType: 'quote',
    entityId: quote.id,
    leadId,
    input: {
      source: 'discord_approval_notification',
      approvalStatus: quote.approval_status,
    },
    output: {
      quoteId: quote.id,
      id: quote.id,
      title: quote.title,
      items: Array.isArray(quote.items) ? quote.items : [],
      total: Number(quote.total || quote.amount || 0),
      amount: Number(quote.amount || quote.total || 0),
      approvalStatus: quote.approval_status,
    },
    confidence: 0.9,
    requiresHumanApproval: true,
  });
}

async function ensureContractDraftQualityReviewTask(leadId: string, contract: Contract) {
  const alreadyQueued = await hasActiveDraftReviewTask({
    agentName: AGENT_NAMES.contract,
    entityType: 'contract',
    entityId: contract.id,
  });
  if (alreadyQueued) return;

  await runManagerAgentStep({
    agentName: AGENT_NAMES.contract,
    entityType: 'contract',
    entityId: contract.id,
    leadId,
    input: {
      source: 'discord_approval_notification',
      quoteId: contract.quote_id,
      approvalStatus: contract.approval_status,
    },
    output: {
      contractId: contract.id,
      id: contract.id,
      quoteId: contract.quote_id,
      documentUrl: contract.document_url,
      signingUrl: contract.signing_url,
      approvalStatus: contract.approval_status,
    },
    confidence: 0.9,
    requiresHumanApproval: true,
  });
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
    const trimmedMessage = message.trim();
    const lowerMessage = trimmedMessage.toLowerCase();
    
    // Test response
    if (lowerMessage === 'test' || lowerMessage === 'hello') {
      return "Hello! I'm Exile, your AI sales assistant. I'm working correctly. Try asking about leads or use commands like `/lead [id]`.";
    }
    
    // Check if it's a command
    if (lowerMessage.startsWith('/')) {
      return await processCommand(trimmedMessage, userId);
    }

    const pendingQuoteRevision = pendingQuoteRevisions.get(userId);
    if (pendingQuoteRevision) {
      if (Date.now() - pendingQuoteRevision.timestamp > 30 * 60 * 1000) {
        pendingQuoteRevisions.delete(userId);
        return 'That proposal revision request expired. Reject the proposal again or use `/revise-quote [quote_id] [changes]` to restart it.';
      }

      if (['cancel', 'stop', 'never mind'].includes(lowerMessage)) {
        pendingQuoteRevisions.delete(userId);
        return `Proposal revision cancelled for quote ${pendingQuoteRevision.quoteId}.`;
      }

      return (
        await reviseQuoteFromDiscord(
          pendingQuoteRevision.quoteId,
          trimmedMessage,
          userId
        )
      ).message;
    }

    const pendingContractRevision = pendingContractRevisions.get(userId);
    if (pendingContractRevision) {
      if (Date.now() - pendingContractRevision.timestamp > 30 * 60 * 1000) {
        pendingContractRevisions.delete(userId);
        return 'That contract revision request expired. Reject the contract again or use `/revise-contract [contract_id] [changes]` to restart it.';
      }

      if (['cancel', 'stop', 'never mind'].includes(lowerMessage)) {
        pendingContractRevisions.delete(userId);
        return `Contract revision cancelled for contract ${pendingContractRevision.contractId}.`;
      }

      return (
        await reviseContractFromDiscord(
          pendingContractRevision.contractId,
          trimmedMessage,
          userId
        )
      ).message;
    }

    const pendingKickoffRevision = pendingKickoffRevisions.get(userId);
    if (pendingKickoffRevision) {
      if (Date.now() - pendingKickoffRevision.timestamp > 30 * 60 * 1000) {
        pendingKickoffRevisions.delete(userId);
        return 'That kickoff revision request expired. Reject the kickoff again or use `/revise-kickoff [contract_id] [changes]` to restart it.';
      }

      if (['cancel', 'stop', 'never mind'].includes(lowerMessage)) {
        pendingKickoffRevisions.delete(userId);
        return `Kickoff revision cancelled for contract ${pendingKickoffRevision.contractId}.`;
      }

      return (
        await reviseKickoffFromDiscord(
          pendingKickoffRevision.contractId,
          trimmedMessage,
          userId
        )
      ).message;
    }
    
    // Check if it's a question about a lead
    const leadMatch = lowerMessage.match(/(?:what|who|how|when|where|why|is|are|can|could|should|would).*(?:lead|customer|client|deal|quote|meeting)/);
    if (leadMatch) {
      return await processLeadQuery(lowerMessage);
    }
    
    // Check if it's a suggestion to take action
    const actionMatch = lowerMessage.match(/(?:send|schedule|generate|create|update|delete|approve|reject|revise|change)/);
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
async function processCommand(command: string, userId: string): Promise<string> {
  const parts = command.split(' ');
  const cmd = parts[0].toLowerCase();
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
        return await createQuoteDraftForLead(args[0]);
      }
      return 'Usage: /quote [lead_id]';

    case '/approve-quote':
      if (args[0]) {
        return (await approveQuoteFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /approve-quote [quote_id] [optional notes]';

    case '/reject-quote':
      if (args[0]) {
        return (await rejectQuoteFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /reject-quote [quote_id] [reason]';

    case '/revise-quote':
      if (args[0] && args.slice(1).join(' ').trim()) {
        return (
          await reviseQuoteFromDiscord(args[0], args.slice(1).join(' ').trim(), userId)
        ).message;
      }
      return 'Usage: /revise-quote [quote_id] [changes]';

    case '/approve-contract':
      if (args[0]) {
        return (await approveContractFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /approve-contract [contract_id] [optional notes]';

    case '/reject-contract':
      if (args[0]) {
        return (await rejectContractFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /reject-contract [contract_id] [reason]';

    case '/revise-contract':
      if (args[0] && args.slice(1).join(' ').trim()) {
        return (
          await reviseContractFromDiscord(args[0], args.slice(1).join(' ').trim(), userId)
        ).message;
      }
      return 'Usage: /revise-contract [contract_id] [changes]';

    case '/approve-kickoff':
      if (args[0]) {
        return (await approveKickoffFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /approve-kickoff [contract_id] [optional notes]';

    case '/reject-kickoff':
      if (args[0]) {
        return (await rejectKickoffFromDiscord(args[0], userId, args.slice(1).join(' '))).message;
      }
      return 'Usage: /reject-kickoff [contract_id] [reason]';

    case '/revise-kickoff':
      if (args[0] && args.slice(1).join(' ').trim()) {
        return (
          await reviseKickoffFromDiscord(args[0], args.slice(1).join(' ').trim(), userId)
        ).message;
      }
      return 'Usage: /revise-kickoff [contract_id] [changes]';
    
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

    const quoteIdMatch = query.match(/quote[_\s-]?id[:\s]?([a-z0-9_-]+)/i);
    const quoteId = quoteIdMatch?.[1] || null;

    if ((lowerQuery.includes('approve') || lowerQuery.includes('send')) && (lowerQuery.includes('quote') || lowerQuery.includes('proposal'))) {
      if (!quoteId) {
        return "Please specify the quote ID. Example: 'Approve quote quote_123'";
      }

      return (await approveQuoteFromDiscord(quoteId, userId)).message;
    }

    if (lowerQuery.includes('reject') && (lowerQuery.includes('quote') || lowerQuery.includes('proposal'))) {
      if (!quoteId) {
        return "Please specify the quote ID. Example: 'Reject quote quote_123 needs scope fixes'";
      }

      const reason = query.replace(/.*quote[_\s-]?id[:\s]?[a-z0-9_-]+/i, '').trim();
      return (await rejectQuoteFromDiscord(quoteId, userId, reason)).message;
    }

    if ((lowerQuery.includes('revise') || lowerQuery.includes('change') || lowerQuery.includes('update')) && (lowerQuery.includes('quote') || lowerQuery.includes('proposal'))) {
      if (!quoteId) {
        return "Please specify the quote ID. Example: 'Revise quote quote_123 make it shorter and clearer'";
      }

      const instruction = query
        .replace(/^(revise|change|update)\s+quote/i, '')
        .replace(/quote[_\s-]?id[:\s]?[a-z0-9_-]+/i, '')
        .trim();

      if (!instruction) {
        return 'Please include the changes you want. Example: `/revise-quote quote_123 make it shorter and add a workshop line item`';
      }

      return (await reviseQuoteFromDiscord(quoteId, instruction, userId)).message;
    }

    const contractIdMatch = query.match(/contract[_\s-]?id[:\s]?([a-z0-9_-]+)/i);
    const contractId = contractIdMatch?.[1] || null;

    if ((lowerQuery.includes('approve') || lowerQuery.includes('send')) && lowerQuery.includes('contract')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Approve contract contract_123'";
      }

      return (await approveContractFromDiscord(contractId, userId)).message;
    }

    if (lowerQuery.includes('reject') && lowerQuery.includes('contract')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Reject contract contract_123 needs terms fixes'";
      }

      const reason = query.replace(/.*contract[_\s-]?id[:\s]?[a-z0-9_-]+/i, '').trim();
      return (await rejectContractFromDiscord(contractId, userId, reason)).message;
    }

    if ((lowerQuery.includes('revise') || lowerQuery.includes('change') || lowerQuery.includes('update')) && lowerQuery.includes('contract')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Revise contract contract_123 make the signing email shorter'";
      }

      const instruction = query
        .replace(/^(revise|change|update)\s+contract/i, '')
        .replace(/contract[_\s-]?id[:\s]?[a-z0-9_-]+/i, '')
        .trim();

      if (!instruction) {
        return 'Please include the changes you want. Example: `/revise-contract contract_123 make the signing email shorter and clearer`';
      }

      return (await reviseContractFromDiscord(contractId, instruction, userId)).message;
    }

    if ((lowerQuery.includes('approve') || lowerQuery.includes('send')) && lowerQuery.includes('kickoff')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Approve kickoff contract_123'";
      }

      return (await approveKickoffFromDiscord(contractId, userId)).message;
    }

    if (lowerQuery.includes('reject') && lowerQuery.includes('kickoff')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Reject kickoff contract_123 needs changes'";
      }

      const reason = query.replace(/.*contract[_\s-]?id[:\s]?[a-z0-9_-]+/i, '').trim();
      return (await rejectKickoffFromDiscord(contractId, userId, reason)).message;
    }

    if ((lowerQuery.includes('revise') || lowerQuery.includes('change') || lowerQuery.includes('update')) && lowerQuery.includes('kickoff')) {
      if (!contractId) {
        return "Please specify the contract ID. Example: 'Revise kickoff contract_123 make it shorter and add ops@example.com'";
      }

      const instruction = query
        .replace(/^(revise|change|update)\s+kickoff/i, '')
        .replace(/contract[_\s-]?id[:\s]?[a-z0-9_-]+/i, '')
        .trim();

      if (!instruction) {
        return 'Please include the changes you want. Example: `/revise-kickoff contract_123 make it shorter and add ops@example.com`';
      }

      return (await reviseKickoffFromDiscord(contractId, instruction, userId)).message;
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
      
      return await createQuoteDraftForLead(leadId);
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
    const result = await scheduleMeeting(leadId, 'strategy_call', time);
    const meeting = result.meeting;
    
    if (result.success && meeting) {
      await sendDiscordNotification({
        type: 'meeting_scheduled',
        leadId,
        leadName: (await db.leads.getById(leadId))?.name || 'Unknown',
        data: {
          scheduledAt: meeting.scheduledAt?.toISOString(),
          duration: 30,
          meetingLink: meeting.link,
        },
      });
      
      return `Meeting scheduled for ${time}\nMeeting Link: ${meeting.link}`;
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

export async function processDiscordInteraction(customId: string, userId: string): Promise<DiscordActionResult> {
  const action = parseDiscordApprovalCustomId(customId);
  if (!action) {
    return {
      success: false,
      handled: false,
      message: 'Unsupported Discord action.',
    };
  }

  if (action.entity === 'quote') {
    return action.intent === 'approve'
      ? approveQuoteFromDiscord(action.entityId, userId)
      : rejectQuoteFromDiscord(action.entityId, userId);
  }

  if (action.entity === 'contract') {
    return action.intent === 'approve'
      ? approveContractFromDiscord(action.entityId, userId)
      : rejectContractFromDiscord(action.entityId, userId);
  }

  return action.intent === 'approve'
    ? approveKickoffFromDiscord(action.entityId, userId)
    : rejectKickoffFromDiscord(action.entityId, userId);
}

async function createQuoteDraftForLead(leadId: string): Promise<string> {
  try {
    const result = await createPendingQuoteForReview({
      leadId,
      validityDays: 14,
    });

    if (result.quote && result.generatedQuote) {
      await notifyNewProposalPending(leadId, {
        quoteId: result.quote.id,
        title: result.generatedQuote.title,
        total: result.generatedQuote.total,
        itemCount: result.generatedQuote.items.length,
        validUntil: result.validUntil,
        generatedBy: 'Discord',
      });

      const commands = buildQuoteApprovalCommands(result.quote.id);
      return `Proposal draft created for review.\nQuote ID: ${result.quote.id}\nAmount: $${result.generatedQuote.total}\nApprove: ${commands.approve}\nReject: ${commands.reject}`;
    }

    return 'Failed to generate quote';
  } catch (error) {
    console.error('Generate quote draft error:', error);
    return 'Failed to generate quote';
  }
}

async function approveQuoteFromDiscord(quoteId: string, userId: string, adminNotes?: string): Promise<DiscordActionResult> {
  try {
    const { quote } = await approveQuoteForDelivery({
      quoteId,
      approvedBy: userId,
      approverEmail: `discord:${userId}`,
      adminNotes: adminNotes || undefined,
    });

    pendingQuoteRevisions.delete(userId);

    await notifyQuoteSent(quote.lead_id, {
      quoteId,
      total: quote.total,
      approvedBy: `discord:${userId}`,
    });

    return {
      success: true,
      handled: true,
      message: `Quote approved and sent.\nQuote ID: ${quoteId}\nAmount: $${quote.total}`,
    };
  } catch (error) {
    console.error('Approve quote error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to approve quote',
    };
  }
}

async function rejectQuoteFromDiscord(quoteId: string, userId: string, reason?: string): Promise<DiscordActionResult> {
  try {
    await rejectPendingQuoteReview({
      quoteId,
      rejectedBy: userId,
      rejectorEmail: `discord:${userId}`,
      reason: reason || 'Needs revisions',
      adminNotes: reason || undefined,
    });

    pendingQuoteRevisions.set(userId, {
      quoteId,
      timestamp: Date.now(),
    });

    return {
      success: true,
      handled: true,
      message:
        `Quote review rejected.\nQuote ID: ${quoteId}\nReason: ${reason || 'Needs revisions'}` +
        `\nReply with the changes you want, or use \`/revise-quote ${quoteId} [changes]\`.`,
    };
  } catch (error) {
    console.error('Reject quote error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to reject quote',
    };
  }
}

async function reviseQuoteFromDiscord(quoteId: string, instruction: string, userId: string): Promise<DiscordActionResult> {
  try {
    const result = await reviseQuoteForApproval({
      quoteId,
      instruction,
      requestedBy: userId,
      requesterEmail: `discord:${userId}`,
    });

    pendingQuoteRevisions.delete(userId);

    return {
      success: true,
      handled: true,
      message:
        `Proposal revised and queued for approval.\nQuote ID: ${quoteId}` +
        `\nChanges: ${result.changeSummary}`,
    };
  } catch (error) {
    console.error('Revise quote error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to revise proposal',
    };
  }
}

async function approveContractFromDiscord(contractId: string, userId: string, adminNotes?: string): Promise<DiscordActionResult> {
  try {
    const { contract, signingResult } = await approveContractForSigning({
      contractId,
      approvedBy: userId,
      approverEmail: `discord:${userId}`,
      adminNotes: adminNotes || undefined,
    });

    pendingContractRevisions.delete(userId);

    const lead = contract.lead_id ? await db.leads.getById(contract.lead_id) : null;
    if (lead && signingResult.success) {
      const { scheduleContractSigningFollowUp } = await import('./salesFunnelAutomation');
      await scheduleContractSigningFollowUp(lead, contract);
    }

    return {
      success: Boolean(signingResult.success),
      handled: true,
      message: `Contract approved for signing.\nContract ID: ${contractId}\nSigning URL: ${signingResult.signingUrl || contract.signing_url || 'pending'}`,
    };
  } catch (error) {
    console.error('Approve contract error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to approve contract',
    };
  }
}

async function rejectContractFromDiscord(contractId: string, userId: string, reason?: string): Promise<DiscordActionResult> {
  try {
    await rejectContractReview({
      contractId,
      rejectedBy: userId,
      rejectorEmail: `discord:${userId}`,
      reason: reason || 'Needs revisions',
      adminNotes: reason || undefined,
    });

    pendingContractRevisions.set(userId, {
      contractId,
      timestamp: Date.now(),
    });

    return {
      success: true,
      handled: true,
      message:
        `Contract review rejected.\nContract ID: ${contractId}\nReason: ${reason || 'Needs revisions'}` +
        `\nReply with the changes you want, or use \`/revise-contract ${contractId} [changes]\`.`,
    };
  } catch (error) {
    console.error('Reject contract error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to reject contract',
    };
  }
}

async function reviseContractFromDiscord(contractId: string, instruction: string, userId: string): Promise<DiscordActionResult> {
  try {
    const result = await reviseContractForApproval({
      contractId,
      instruction,
      requestedBy: userId,
      requesterEmail: `discord:${userId}`,
    });

    pendingContractRevisions.delete(userId);

    return {
      success: true,
      handled: true,
      message:
        `Contract revised and queued for approval.\nContract ID: ${contractId}` +
        `\nChanges: ${result.changeSummary}`,
    };
  } catch (error) {
    console.error('Revise contract error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to revise contract',
    };
  }
}

async function approveKickoffFromDiscord(contractId: string, userId: string, adminNotes?: string): Promise<DiscordActionResult> {
  try {
    const result = await approveKickoffPlanForDelivery({
      contractId,
      approvedBy: userId,
      approverEmail: `discord:${userId}`,
      adminNotes: adminNotes || undefined,
    });

    pendingKickoffRevisions.delete(userId);

    return {
      success: Boolean(result.sendResult.success),
      handled: true,
      message: `Kickoff plan approved and sent.\nContract ID: ${contractId}\nRecipients: ${result.recipients.join(', ')}`,
    };
  } catch (error) {
    console.error('Approve kickoff error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to approve kickoff plan',
    };
  }
}

async function rejectKickoffFromDiscord(contractId: string, userId: string, reason?: string): Promise<DiscordActionResult> {
  try {
    await rejectKickoffPlanReview({
      contractId,
      rejectedBy: userId,
      rejectorEmail: `discord:${userId}`,
      reason: reason || 'Needs kickoff edits',
      adminNotes: reason || undefined,
    });

    pendingKickoffRevisions.set(userId, {
      contractId,
      timestamp: Date.now(),
    });

    return {
      success: true,
      handled: true,
      message:
        `Kickoff review rejected.\nContract ID: ${contractId}\nReason: ${reason || 'Needs kickoff edits'}` +
        `\nReply with the changes you want, or use \`/revise-kickoff ${contractId} [changes]\`.`,
    };
  } catch (error) {
    console.error('Reject kickoff error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to reject kickoff plan',
    };
  }
}

async function reviseKickoffFromDiscord(contractId: string, instruction: string, userId: string): Promise<DiscordActionResult> {
  try {
    const result = await reviseKickoffPlanForApproval({
      contractId,
      instruction,
      requestedBy: userId,
      requesterEmail: `discord:${userId}`,
    });

    pendingKickoffRevisions.delete(userId);

    return {
      success: true,
      handled: true,
      message:
        `Kickoff plan revised and queued for approval.\nContract ID: ${contractId}` +
        `\nRecipients: ${result.recipients.join(', ')}` +
        `\nChanges: ${result.changeSummary}`,
    };
  } catch (error) {
    console.error('Revise kickoff error:', error);
    return {
      success: false,
      handled: true,
      message: error instanceof Error ? error.message : 'Failed to revise kickoff plan',
    };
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
  const quote = quoteData.quoteId ? await db.quotes.getById(quoteData.quoteId) : null;
  const config = getDiscordConfig();
  if (!lead || !quote || !config) {
    return;
  }

  const commands = buildQuoteApprovalCommands(quoteData.quoteId || 'quote_id');
  const reviewUrl = `${appBaseUrl().replace(/\/$/, '')}/admin/quotes/pending`;
  const preview = buildQuoteReviewPreview(quote, lead);
  await ensureProposalDraftQualityReviewTask(leadId, quote);

  await fetch(`https://discord.com/api/v10/channels/${config.channelId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bot ${config.botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: brandDiscordApprovalContent({
        label: 'Proposal Pending Approval',
        leadName: lead.name,
        approveCommand: commands.approve,
        rejectCommand: commands.reject,
        reviewUrl,
      }),
      embeds: [buildDiscordApprovalEmbed({
        status: 'proposal',
        title: 'Proposal Ready for Review',
        description: `A proposal draft is ready before it gets sent to ${lead.name}.`,
        reviewUrl,
        fields: [
          { name: 'Lead', value: `${lead.name}${lead.company ? ` (${lead.company})` : ''}`, inline: false },
          { name: 'Quote ID', value: quoteData.quoteId || 'N/A', inline: false },
          { name: 'Title', value: preview.title, inline: false },
          { name: 'Amount', value: preview.amountLabel, inline: true },
          { name: 'Items', value: preview.itemsLabel, inline: false },
          { name: 'Valid Until', value: preview.validUntilLabel, inline: true },
          { name: 'Generated By', value: quoteData.generatedBy || 'System', inline: false },
          { name: 'Summary', value: preview.summary, inline: false },
          ...(preview.revisionNotes ? [{ name: 'Requested Changes', value: preview.revisionNotes, inline: false }] : []),
          ...(preview.changeSummary ? [{ name: 'AI Change Summary', value: preview.changeSummary, inline: false }] : []),
          { name: 'Preview', value: preview.bodyPreview || 'No additional notes', inline: false },
        ],
      })],
      components: buildDiscordApprovalButtons('quote', quoteData.quoteId || 'quote_id'),
    }),
  });
}

export async function notifyContractPendingApproval(leadId: string, contractData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  const contract = contractData.contractId ? await db.contracts.getById(contractData.contractId) : null;
  const config = getDiscordConfig();
  if (!lead || !contract || !config) {
    return;
  }

  const commands = buildContractApprovalCommands(contractData.contractId || 'contract_id');
  const reviewUrl = `${appBaseUrl().replace(/\/$/, '')}/admin/analytics`;
  const preview = buildContractReviewPreview(contract, lead, contractData.adminNotes);
  await ensureContractDraftQualityReviewTask(leadId, contract);

  await fetch(`https://discord.com/api/v10/channels/${config.channelId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bot ${config.botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: brandDiscordApprovalContent({
        label: 'Contract Pending Approval',
        leadName: lead.name,
        approveCommand: commands.approve,
        rejectCommand: commands.reject,
        reviewUrl,
      }),
      embeds: [buildDiscordApprovalEmbed({
        status: 'contract',
        title: 'Contract Ready for Review',
        description: `The agreement draft is ready before it is sent to ${lead.name} for signature.`,
        reviewUrl,
        fields: [
          { name: 'Lead', value: `${lead.name}${lead.company ? ` (${lead.company})` : ''}`, inline: false },
          { name: 'Contract ID', value: contractData.contractId || 'N/A', inline: false },
          { name: 'Quote ID', value: contractData.quoteId || 'N/A', inline: false },
          { name: 'Generated By', value: contractData.generatedBy || 'System', inline: false },
          { name: 'Subject', value: preview.subject, inline: false },
          { name: 'Document', value: preview.documentUrl, inline: false },
          { name: 'Summary', value: preview.summary, inline: false },
          ...(preview.revisionNotes ? [{ name: 'Requested Changes', value: preview.revisionNotes, inline: false }] : []),
          ...(preview.changeSummary ? [{ name: 'AI Change Summary', value: preview.changeSummary, inline: false }] : []),
          { name: 'Preview', value: preview.bodyPreview, inline: false },
        ],
      })],
      components: buildDiscordApprovalButtons('contract', contractData.contractId || 'contract_id'),
    }),
  });
}

export async function notifyKickoffPlanPendingApproval(leadId: string, kickoffData: any): Promise<void> {
  const lead = await db.leads.getById(leadId);
  const contract = kickoffData.contractId ? await db.contracts.getById(kickoffData.contractId) : null;
  const config = getDiscordConfig();
  if (!lead || !contract || !config) {
    return;
  }

  const commands = buildKickoffApprovalCommands(kickoffData.contractId || 'contract_id');
  const reviewUrl = `${appBaseUrl().replace(/\/$/, '')}/admin/analytics`;
  const preview = buildKickoffReviewPreview(contract, lead, kickoffData.adminNotes);

  await fetch(`https://discord.com/api/v10/channels/${config.channelId}/messages`, {
    method: 'POST',
    headers: {
      'Authorization': `Bot ${config.botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      content: brandDiscordApprovalContent({
        label: 'Kickoff Plan Pending Approval',
        leadName: lead.name,
        approveCommand: commands.approve,
        rejectCommand: commands.reject,
        reviewUrl,
      }),
      embeds: [buildDiscordApprovalEmbed({
        status: 'kickoff',
        title: 'Kickoff Plan Ready for Review',
        description: `Onboarding handoff is complete. Review before the kickoff email goes to all stakeholders.`,
        reviewUrl,
        fields: [
          { name: 'Lead', value: `${lead.name}${lead.company ? ` (${lead.company})` : ''}`, inline: false },
          { name: 'Contract ID', value: kickoffData.contractId || 'N/A', inline: false },
          { name: 'Quote ID', value: kickoffData.quoteId || 'N/A', inline: false },
          { name: 'Recipients', value: preview.recipientsLabel || 'N/A', inline: false },
          { name: 'Subject', value: preview.subject, inline: false },
          { name: 'Summary', value: preview.summary, inline: false },
          ...(preview.revisionNotes ? [{ name: 'Requested Changes', value: preview.revisionNotes, inline: false }] : []),
          ...(preview.changeSummary ? [{ name: 'AI Change Summary', value: preview.changeSummary, inline: false }] : []),
          { name: 'Preview', value: preview.bodyPreview, inline: false },
        ],
      })],
      components: buildDiscordApprovalButtons('kickoff', kickoffData.contractId || 'contract_id'),
    }),
  });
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
