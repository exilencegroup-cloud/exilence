import {
  db,
  type Contract,
  type FollowUpTask,
  type Lead,
  type Meeting,
  type Quote,
} from './database';
import { createContract } from './contractService';
import { processLeadEmailSequence, sendEmail } from './emailService';
import { formatOnboardingMissingItems, getOnboardingMissingItems } from './onboardingHandoff';
import { appBaseUrl, buildBrandedEmail, escapeHtml, formatCurrencyUsd } from './brandSystem';
import { composeFollowUpResponse } from './followUpResponseComposer';
import {
  JOURNEY_NEXT_ACTIONS,
  JOURNEY_STAGES,
  logJourneyEvent,
  shouldSkipJourneyFollowUp,
  updateLeadJourney,
} from './unifiedRevenueJourney';

export type SalesFollowUpTaskType =
  | 'lead_initial_followup'
  | 'reply_not_now'
  | 'meeting_followup'
  | 'meeting_needs_info'
  | 'meeting_no_show'
  | 'quote_sent_followup'
  | 'quote_viewed_followup'
  | 'quote_expiry_reminder'
  | 'business_opportunity_followup'
  | 'contract_signing_followup'
  | 'onboarding_kickoff_followup';

export type MeetingAutomationOutcome =
  | 'qualified'
  | 'follow_up'
  | 'not_interested'
  | 'needs_info'
  | 'no_show';

export interface FollowUpTaskResult {
  leadId: string;
  success: boolean;
  message: string;
  skipped?: boolean;
}

const GENERIC_FOLLOW_UP_STOP_STATUSES = new Set([
  'meeting_booked',
  'meeting_complete',
  'quote_sent',
  'quote_reviewed',
  'contract_sent',
  'signed',
  'customer',
  'converted',
  'lost',
]);

function buildBrandedFollowUpEmail(input: {
  subject: string;
  title: string;
  leadName: string;
  bodyHtml: string;
  cta?: { label: string; url: string };
}) {
  const email = buildBrandedEmail({
    subject: input.subject,
    title: input.title,
    eyebrow: 'Inbound follow-up',
    recipientName: input.leadName,
    bodyHtml: input.bodyHtml,
    cta: input.cta,
    footerNote: 'Sent by the Exilence inbound sales automation system.',
  });

  return {
    subject: email.subject,
    body: email.html,
  };
}
const TERMINAL_LEAD_STATUSES = new Set(['signed', 'customer', 'converted', 'lost']);
const RECENT_REPLY_WINDOW_HOURS = 24;
const QUOTE_EXPIRY_REMINDER_WINDOW_HOURS = 24;
const CONTRACT_SIGNING_FOLLOW_UP_DELAY_HOURS = 48;
const ONBOARDING_KICKOFF_FOLLOW_UP_DELAY_HOURS = 72;
const STALE_PENDING_TASK_WINDOW_HOURS = 24 * 14;
const ACTIVE_QUOTE_STATUSES = new Set(['sent', 'viewed']);
const CLOSED_CONTRACT_STATUSES = new Set(['signed', 'declined', 'cancelled', 'expired']);

function dueInHours(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function hoursBetween(left: Date, right: Date) {
  return Math.abs(left.getTime() - right.getTime()) / (1000 * 60 * 60);
}

function taskMatchesPayload(task: FollowUpTask, payload?: Record<string, any>) {
  if (!payload?.quote_id && !payload?.meeting_id && !payload?.contract_id) return true;
  if (payload.quote_id && task.payload?.quote_id !== payload.quote_id) return false;
  if (payload.meeting_id && task.payload?.meeting_id !== payload.meeting_id) return false;
  if (payload.contract_id && task.payload?.contract_id !== payload.contract_id) return false;
  return true;
}

async function scheduleUniqueFollowUpTask(data: {
  lead: Lead;
  type: SalesFollowUpTaskType;
  due_at: string;
  reason: string;
  payload?: Record<string, any>;
}) {
  const pendingTasks = await db.followUpTasks.list({
    leadId: data.lead.id,
    status: 'pending',
    limit: 1000,
  });
  const existing = pendingTasks.find((task) =>
    task.type === data.type && taskMatchesPayload(task, data.payload)
  );

  if (existing) return existing;

  const task = await db.followUpTasks.create({
    lead_id: data.lead.id,
    type: data.type,
    status: 'pending',
    due_at: data.due_at,
    reason: data.reason,
    payload: data.payload || {},
  });

  await db.activityLog.logLeadEvent(data.lead.id, 'follow_up_task_scheduled', {
    task_id: task.id,
    type: data.type,
    due_at: data.due_at,
    reason: data.reason,
    payload: data.payload || {},
  });

  return task;
}

export async function scheduleLeadCaptureFollowUp(lead: Lead) {
  return scheduleUniqueFollowUpTask({
    lead,
    type: 'lead_initial_followup',
    due_at: dueInHours(48),
    reason: 'Lead received initial analysis but has not booked a meeting yet',
    payload: {
      source: lead.source || 'lead_capture',
      score: lead.score,
    },
  });
}

export async function scheduleReplyNotNowFollowUp(
  lead: Lead,
  emailContent: string,
  followUpDays = 7
) {
  return scheduleUniqueFollowUpTask({
    lead,
    type: 'reply_not_now',
    due_at: dueInHours(24 * followUpDays),
    reason: 'Lead asked us to follow up later',
    payload: {
      source: 'email_reply',
      snippet: emailContent.slice(0, 500),
      follow_up_days: followUpDays,
    },
  });
}

export async function scheduleQuoteFollowUp(
  lead: Lead,
  quote: Quote,
  type: Extract<SalesFollowUpTaskType, 'quote_sent_followup' | 'quote_viewed_followup'>
) {
  const delayHours = type === 'quote_viewed_followup' ? 24 : 48;
  return scheduleUniqueFollowUpTask({
    lead,
    type,
    due_at: dueInHours(delayHours),
    reason: type === 'quote_viewed_followup'
      ? 'Lead viewed proposal but has not accepted yet'
      : 'Proposal sent but lead has not responded yet',
    payload: {
      quote_id: quote.id,
      quote_total: quote.total ?? quote.amount ?? 0,
      quote_status: quote.status,
    },
  });
}

export async function scheduleQuoteExpiryReminder(lead: Lead, quote: Quote) {
  const tasks = await db.followUpTasks.list({
    leadId: lead.id,
    limit: 1000,
  });
  const existing = tasks.find((task) =>
    task.type === 'quote_expiry_reminder' &&
    task.payload?.quote_id === quote.id &&
    task.status !== 'cancelled'
  );

  if (existing) return existing;

  const task = await db.followUpTasks.create({
    lead_id: lead.id,
    type: 'quote_expiry_reminder',
    status: 'pending',
    due_at: new Date().toISOString(),
    reason: 'Proposal is nearing expiry',
    payload: {
      quote_id: quote.id,
      quote_total: quote.total ?? quote.amount ?? 0,
      quote_status: quote.status,
      valid_until: quote.valid_until,
    },
  });

  await db.activityLog.logLeadEvent(lead.id, 'quote_expiry_reminder_scheduled', {
    task_id: task.id,
    quote_id: quote.id,
    valid_until: quote.valid_until,
  });

  return task;
}

export async function scheduleContractSigningFollowUp(lead: Lead, contract: Contract) {
  return scheduleUniqueFollowUpTask({
    lead,
    type: 'contract_signing_followup',
    due_at: dueInHours(CONTRACT_SIGNING_FOLLOW_UP_DELAY_HOURS),
    reason: 'Contract sent but not signed yet',
    payload: {
      contract_id: contract.id,
      quote_id: contract.quote_id,
      contract_status: contract.status,
      signing_url: contract.signing_url,
    },
  });
}

export async function scheduleOnboardingKickoffFollowUp(lead: Lead, contract: Contract) {
  return scheduleUniqueFollowUpTask({
    lead,
    type: 'onboarding_kickoff_followup',
    due_at: dueInHours(ONBOARDING_KICKOFF_FOLLOW_UP_DELAY_HOURS),
    reason: 'Onboarding kickoff sent but implementation details are still pending',
    payload: {
      contract_id: contract.id,
      quote_id: contract.quote_id,
      contract_status: contract.status,
    },
  });
}

export async function cancelPendingFollowUpTasks(leadId: string, types: string[]) {
  const pendingTasks = await db.followUpTasks.list({
    leadId,
    status: 'pending',
    limit: 1000,
  });
  const tasksToCancel = pendingTasks.filter((task) => types.includes(task.type));

  await Promise.all(
    tasksToCancel.map((task) =>
      db.followUpTasks.cancel(task.id, 'Cancelled by downstream funnel event')
    )
  );

  return tasksToCancel.length;
}

export function shouldSkipFollowUpForLead(
  lead: Lead,
  taskType: string,
  now = new Date()
) {
  if (taskType === 'quote_sent_followup' || taskType === 'quote_viewed_followup') {
    return TERMINAL_LEAD_STATUSES.has(lead.status);
  }

  if (taskType === 'contract_signing_followup') {
    return TERMINAL_LEAD_STATUSES.has(lead.status);
  }

  if (taskType === 'onboarding_kickoff_followup') {
    return lead.status === 'lost';
  }

  if (GENERIC_FOLLOW_UP_STOP_STATUSES.has(lead.status)) {
    return true;
  }

  if (lead.last_reply_at) {
    const replyAt = new Date(lead.last_reply_at);
    if (!Number.isNaN(replyAt.getTime()) && hoursBetween(now, replyAt) < RECENT_REPLY_WINDOW_HOURS) {
      return true;
    }
  }

  return false;
}

function buildFollowUpEngagementState(lead: Lead, task: FollowUpTask) {
  const payloadState = task.payload?.engagement_state || {};
  const last_reply_at = lead.last_reply_at || payloadState.last_reply_at || null;
  const clicked = Boolean(payloadState.clicked || payloadState.state === 'clicked_no_reply');
  const opened = Boolean(clicked || payloadState.opened || payloadState.state === 'opened_no_reply');
  const replied = Boolean(payloadState.replied || last_reply_at);
  const state = replied
    ? 'replied'
    : clicked
      ? 'clicked_no_reply'
      : opened
        ? 'opened_no_reply'
        : 'no_open';

  return {
    ...payloadState,
    opened,
    clicked,
    replied,
    state,
    last_reply_at,
  };
}

export async function cleanupStaleFollowUpTasks(now = new Date()) {
  const pendingTasks = await db.followUpTasks.list({
    status: 'pending',
    limit: 2000,
  });
  const staleCutoff = new Date(now.getTime() - STALE_PENDING_TASK_WINDOW_HOURS * 60 * 60 * 1000);
  let cancelledTasks = 0;

  for (const task of pendingTasks) {
    const lead = await db.leads.getById(task.lead_id);
    let cancellationReason: string | null = null;

    if (!lead) {
      cancellationReason = 'Cancelled during automation cleanup: lead missing';
    } else if (shouldSkipFollowUpForLead(lead, task.type, now)) {
      cancellationReason = `Cancelled during automation cleanup: lead status ${lead.status}`;
    } else {
      const dueAt = new Date(task.due_at);
      if (Number.isNaN(dueAt.getTime()) || dueAt <= staleCutoff) {
        cancellationReason = 'Cancelled during automation cleanup: stale pending task';
      }
    }

    if (!cancellationReason) continue;

    await db.followUpTasks.cancel(task.id, cancellationReason);
    cancelledTasks += 1;

    if (lead) {
      await db.activityLog.logLeadEvent(lead.id, 'follow_up_task_cancelled_cleanup', {
        task_id: task.id,
        type: task.type,
        reason: cancellationReason,
      });
    }
  }

  return {
    reviewedTasks: pendingTasks.length,
    cancelledTasks,
  };
}

export async function handleMeetingBookedAutomation(lead: Lead) {
  const cancelled = await cancelPendingFollowUpTasks(lead.id, [
    'lead_initial_followup',
    'reply_not_now',
  ]);

  await db.activityLog.logLeadEvent(lead.id, 'meeting_booked_automation_applied', {
    cancelled_follow_ups: cancelled,
  });

  return { cancelledFollowUps: cancelled };
}

export async function handleMeetingOutcomeAutomation(
  lead: Lead,
  meeting: Meeting,
  outcome: MeetingAutomationOutcome,
  nextSteps?: string
) {
  const cancelled = await cancelPendingFollowUpTasks(lead.id, [
    'lead_initial_followup',
    'reply_not_now',
    'meeting_followup',
    'meeting_needs_info',
    'meeting_no_show',
  ]);

  let scheduledTask: FollowUpTask | null = null;
  if (outcome === 'follow_up') {
    scheduledTask = await scheduleUniqueFollowUpTask({
      lead,
      type: 'meeting_followup',
      due_at: dueInHours(24),
      reason: 'Meeting completed with follow-up requested',
      payload: {
        meeting_id: meeting.id,
        outcome,
        next_steps: nextSteps,
      },
    });
  }

  if (outcome === 'needs_info') {
    scheduledTask = await scheduleUniqueFollowUpTask({
      lead,
      type: 'meeting_needs_info',
      due_at: dueInHours(4),
      reason: 'Meeting needs additional information from the lead',
      payload: {
        meeting_id: meeting.id,
        outcome,
        next_steps: nextSteps,
      },
    });
  }

  if (outcome === 'no_show') {
    scheduledTask = await scheduleUniqueFollowUpTask({
      lead,
      type: 'meeting_no_show',
      due_at: dueInHours(2),
      reason: 'Lead missed the scheduled meeting',
      payload: {
        meeting_id: meeting.id,
        outcome,
        next_steps: nextSteps,
      },
    });
  }

  await db.activityLog.logLeadEvent(lead.id, 'meeting_outcome_automation_applied', {
    meeting_id: meeting.id,
    outcome,
    cancelled_follow_ups: cancelled,
    scheduled_follow_up_task_id: scheduledTask?.id,
  });

  return { cancelledFollowUps: cancelled, scheduledTask };
}

export async function handleQuoteAcceptedAutomation(lead: Lead, quote: Quote) {
  const cancelled = await cancelPendingFollowUpTasks(lead.id, [
    'quote_sent_followup',
    'quote_viewed_followup',
    'quote_expiry_reminder',
    'contract_signing_followup',
  ]);

  const contract = await createContract(lead.id, quote.id);
  if (!contract) {
    await db.activityLog.logLeadEvent(lead.id, 'quote_accepted_automation_failed', {
      quote_id: quote.id,
      reason: 'contract_create_failed',
      cancelled_follow_ups: cancelled,
    });
    return {
      cancelledFollowUps: cancelled,
      contract: null,
      signingUrl: null,
      scheduledTask: null,
      success: false,
    };
  }

  await db.activityLog.logLeadEvent(lead.id, 'quote_accepted_automation_applied', {
    quote_id: quote.id,
    contract_id: contract.id,
    cancelled_follow_ups: cancelled,
    approval_status: contract.approval_status || 'pending',
    success: true,
  });

  return {
    cancelledFollowUps: cancelled,
    contract,
    signingUrl: null,
    scheduledTask: null,
    success: true,
    error: null,
  };
}

export async function recordLeadReplyAutomation(
  lead: Lead,
  classification: 'interested' | 'not_now' | 'not_interested' | 'question' | 'other' | string
) {
  const lastReplyAt = new Date().toISOString();
  const cancellationTypes = classification === 'not_now'
    ? ['lead_initial_followup']
    : ['lead_initial_followup', 'reply_not_now'];
  const cancelled = await cancelPendingFollowUpTasks(lead.id, cancellationTypes);

  await db.leads.update(lead.id, { last_reply_at: lastReplyAt });
  await db.activityLog.logLeadEvent(lead.id, 'lead_reply_automation_applied', {
    classification,
    last_reply_at: lastReplyAt,
    cancelled_follow_ups: cancelled,
  });

  return { lastReplyAt, cancelledFollowUps: cancelled };
}

export function buildMeetingFollowUpEmail(
  lead: Lead,
  meeting: Meeting,
  outcome: Extract<MeetingAutomationOutcome, 'follow_up' | 'needs_info' | 'no_show'>,
  nextSteps?: string
) {
  const bookingUrl = process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/exilence/30min';

  if (outcome === 'no_show') {
    return buildBrandedFollowUpEmail({
      subject: `Want to reschedule our Exilence strategy call?`,
      title: 'Want to reschedule our strategy call?',
      leadName: lead.name,
      bodyHtml: `
        <p>Looks like we missed each other for the scheduled strategy call.</p>
        <p>No problem. If AI implementation is still a priority, you can pick a new time here:</p>
      `,
      cta: { label: 'Reschedule the call', url: bookingUrl },
    });
  }

  if (outcome === 'needs_info') {
    return buildBrandedFollowUpEmail({
      subject: `A quick detail needed for your Exilence proposal`,
      title: 'A quick detail needed for your proposal',
      leadName: lead.name,
      bodyHtml: `
        <p>Thanks for the conversation. I need one more detail before preparing the next step for ${escapeHtml(lead.company || 'your team')}.</p>
        <p>${escapeHtml(nextSteps || 'Could you reply with the missing context or files we discussed?')}</p>
        <p>Once I have that, I can keep the proposal moving.</p>
      `,
    });
  }

  return buildBrandedFollowUpEmail({
    subject: `Following up from our Exilence strategy call`,
    title: 'Following up from our strategy call',
    leadName: lead.name,
    bodyHtml: `
      <p>Thanks again for the strategy call.</p>
      <p>${escapeHtml(nextSteps || 'I wanted to follow up on the next steps we discussed and see if anything has changed on your side.')}</p>
      <p>Reply here whenever you are ready and I will help move it forward.</p>
    `,
  });
}

export function buildMeetingLinkFollowUpEmail(lead: Lead) {
  const bookingUrl = process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/exilence/30min';

  return buildBrandedFollowUpEmail({
    subject: `Book your Exilence AI strategy call`,
    title: 'Book your AI strategy call',
    leadName: lead.name,
    bodyHtml: `
      <p>Based on what you shared, it looks like ${escapeHtml(lead.company || 'your team')} has a clear use case for AI-led growth or sales automation.</p>
      <p>The best next step is a short strategy call so we can map the highest-impact automation path and confirm fit.</p>
      <div class="panel">
        <p><strong>Current priority:</strong> ${escapeHtml(lead.main_problem || lead.product_type || 'AI implementation and revenue acceleration')}</p>
        <p><strong>Timing:</strong> ${escapeHtml(lead.timeline || 'As soon as practical')}</p>
      </div>
      <p>If another stakeholder should join, forward the invite after booking or reply with their details.</p>
    `,
    cta: { label: 'Book the strategy call', url: bookingUrl },
  });
}

export function buildQuoteFollowUpEmail(
  lead: Lead,
  quote: Quote,
  type: Extract<SalesFollowUpTaskType, 'quote_sent_followup' | 'quote_viewed_followup'>
) {
  const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quote.id}`;
  const total = Number(quote.total ?? quote.amount ?? 0);
  const validUntil = quote.valid_until
    ? new Date(quote.valid_until).toLocaleDateString()
    : 'the proposal expiry date';

  if (type === 'quote_viewed_followup') {
    return buildBrandedFollowUpEmail({
      subject: `Any questions about your Exilence proposal, ${lead.name}?`,
      title: 'Any questions about your proposal?',
      leadName: lead.name,
      bodyHtml: `
        <p>I noticed you had a chance to review the proposal for ${escapeHtml(lead.company || 'your team')}.</p>
        <p>If anything needs clarification, reply here and I will help. If everything looks good, you can accept the proposal directly below.</p>
        <div class="panel">
          <p><strong>Proposal:</strong> ${escapeHtml(quote.title || 'Exilence AI Implementation Proposal')}</p>
          <p><strong>Investment:</strong> ${escapeHtml(formatCurrencyUsd(total))}</p>
        </div>
      `,
      cta: { label: 'Review and accept proposal', url: quoteUrl },
    });
  }

  return buildBrandedFollowUpEmail({
    subject: `Following up on your Exilence AI proposal`,
    title: 'Following up on your AI proposal',
    leadName: lead.name,
    bodyHtml: `
      <p>I wanted to follow up on the AI implementation proposal we prepared for ${escapeHtml(lead.company || 'your team')}.</p>
      <p>The proposal is valid until ${validUntil}. You can review the scope, investment, and next steps here:</p>
      <p>If you want to adjust timing, scope, or priorities, just reply and I will help.</p>
    `,
    cta: { label: 'View your proposal', url: quoteUrl },
  });
}

export function buildQuoteExpiryReminderEmail(lead: Lead, quote: Quote) {
  const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quote.id}`;
  const total = Number(quote.total ?? quote.amount ?? 0);
  const validUntil = quote.valid_until
    ? new Date(quote.valid_until).toLocaleDateString()
    : 'soon';

  return buildBrandedFollowUpEmail({
    subject: `Your Exilence proposal expires soon`,
    title: 'Your proposal expires soon',
    leadName: lead.name,
    bodyHtml: `
      <p>A quick reminder that your Exilence AI implementation proposal expires on ${validUntil}.</p>
      <div class="panel">
        <p><strong>Proposal:</strong> ${escapeHtml(quote.title || 'Exilence AI Implementation Proposal')}</p>
        <p><strong>Investment:</strong> ${escapeHtml(formatCurrencyUsd(total))}</p>
      </div>
      <p>If you need scope or timing adjusted, reply here and I will help.</p>
    `,
    cta: { label: 'Open proposal', url: quoteUrl },
  });
}

export function buildContractSigningFollowUpEmail(lead: Lead, contract: Contract) {
  const signingUrl = contract.signing_url ||
    `${appBaseUrl().replace(/\/$/, '')}/contracts/${contract.id}/sign`;

  return buildBrandedFollowUpEmail({
    subject: `Reminder: your Exilence agreement is ready to sign`,
    title: 'Your agreement is ready to sign',
    leadName: lead.name,
    bodyHtml: `
      <p>Your Exilence agreement is still ready for review and signature.</p>
      <p>Once it is signed, we can start onboarding and move into implementation.</p>
      <p>If you need anything changed before signing, reply here and I will help.</p>
    `,
    cta: { label: 'Review and sign your agreement', url: signingUrl },
  });
}

export function buildOnboardingKickoffFollowUpEmail(lead: Lead, contract: Contract) {
  const missingItems = formatOnboardingMissingItems(getOnboardingMissingItems(contract));
  const bulletItems = missingItems.length > 0
    ? missingItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')
    : `
        <li>The best implementation contact and stakeholders</li>
        <li>Any required platform or tool access notes</li>
        <li>Any timing constraints we should account for before kickoff</li>
      `;

  return buildBrandedFollowUpEmail({
    subject: `Quick onboarding check-in from Exilence`,
    title: 'Quick onboarding check-in',
    leadName: lead.name,
    bodyHtml: `
      <p>Quick check-in from the Exilence team. We are ready to move your implementation forward.</p>
      <p>To keep onboarding moving, please reply with:</p>
      <ul>
        ${bulletItems}
      </ul>
      <p>Once we have that, we can lock the kickoff plan and delivery timeline.</p>
    `,
  });
}

async function processQuoteFollowUpTask(
  task: FollowUpTask,
  type: Extract<SalesFollowUpTaskType, 'quote_sent_followup' | 'quote_viewed_followup' | 'quote_expiry_reminder'>
): Promise<FollowUpTaskResult> {
  const quoteId = task.payload?.quote_id;
  if (!quoteId) {
    return { leadId: task.lead_id, success: false, message: 'Missing quote_id on follow-up task' };
  }

  const quote = await db.quotes.getById(String(quoteId));
  const lead = await db.leads.getById(task.lead_id);
  if (!quote || !lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing quote or lead for follow-up task' };
  }

  if (['approved', 'rejected', 'expired'].includes(quote.status)) {
    return { leadId: lead.id, success: true, skipped: true, message: `Quote already ${quote.status}` };
  }

  const email = type === 'quote_expiry_reminder'
    ? buildQuoteExpiryReminderEmail(lead, quote)
    : buildQuoteFollowUpEmail(lead, quote, type);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      quote_id: quote.id,
      task_id: task.id,
      task_type: type,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 0,
    subject: email.subject,
    body: email.body,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(lead.id, 'quote_follow_up_sent', {
    task_id: task.id,
    task_type: type,
    quote_id: quote.id,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Quote follow-up sent' : result.error || 'Quote follow-up failed',
  };
}

async function processMeetingFollowUpTask(
  task: FollowUpTask,
  type: Extract<SalesFollowUpTaskType, 'meeting_followup' | 'meeting_needs_info' | 'meeting_no_show'>
): Promise<FollowUpTaskResult> {
  const lead = await db.leads.getById(task.lead_id);
  if (!lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing lead for meeting follow-up task' };
  }

  const meetingId = task.payload?.meeting_id;
  const meeting = meetingId ? await db.meetings.getById(String(meetingId)) : null;
  if (!meeting) {
    return { leadId: lead.id, success: false, message: 'Missing meeting for follow-up task' };
  }

  const outcome = type === 'meeting_no_show'
    ? 'no_show'
    : type === 'meeting_needs_info'
      ? 'needs_info'
      : 'follow_up';
  const email = buildMeetingFollowUpEmail(lead, meeting, outcome, task.payload?.next_steps);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      meeting_id: meeting.id,
      task_id: task.id,
      task_type: type,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 0,
    subject: email.subject,
    body: email.body,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(lead.id, 'meeting_follow_up_sent', {
    task_id: task.id,
    task_type: type,
    meeting_id: meeting.id,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Meeting follow-up sent' : result.error || 'Meeting follow-up failed',
  };
}

async function processContractSigningFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const contractId = task.payload?.contract_id;
  if (!contractId) {
    return { leadId: task.lead_id, success: false, message: 'Missing contract_id on follow-up task' };
  }

  const [lead, contract] = await Promise.all([
    db.leads.getById(task.lead_id),
    db.contracts.getById(String(contractId)),
  ]);
  if (!lead || !contract) {
    return { leadId: task.lead_id, success: false, message: 'Missing contract or lead for follow-up task' };
  }

  if (CLOSED_CONTRACT_STATUSES.has(contract.status)) {
    return { leadId: lead.id, success: true, skipped: true, message: `Contract already ${contract.status}` };
  }

  const email = buildContractSigningFollowUpEmail(lead, contract);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      contract_id: contract.id,
      quote_id: contract.quote_id,
      task_id: task.id,
      task_type: task.type,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 0,
    subject: email.subject,
    body: email.body,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(lead.id, 'contract_signing_follow_up_sent', {
    task_id: task.id,
    contract_id: contract.id,
    quote_id: contract.quote_id,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Contract signing follow-up sent' : result.error || 'Contract signing follow-up failed',
  };
}

async function processOnboardingKickoffFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const contractId = task.payload?.contract_id;
  if (!contractId) {
    return { leadId: task.lead_id, success: false, message: 'Missing contract_id on onboarding follow-up task' };
  }

  const contract = await db.contracts.getById(String(contractId));
  const lead = await db.leads.getById(task.lead_id);
  if (!contract || !lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing contract or lead for onboarding follow-up task' };
  }

  if (contract.status !== 'signed') {
    return { leadId: lead.id, success: true, skipped: true, message: `Contract is ${contract.status}` };
  }

  if (contract.onboarding_handoff_status === 'complete') {
    return { leadId: lead.id, success: true, skipped: true, message: 'Onboarding handoff already complete' };
  }

  const email = buildOnboardingKickoffFollowUpEmail(lead, contract);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      contract_id: contract.id,
      quote_id: contract.quote_id,
      task_id: task.id,
      task_type: task.type,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 0,
    subject: email.subject,
    body: email.body,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(lead.id, 'onboarding_kickoff_follow_up_sent', {
    task_id: task.id,
    contract_id: contract.id,
    quote_id: contract.quote_id,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Onboarding kickoff follow-up sent' : result.error || 'Onboarding kickoff follow-up failed',
  };
}

export async function processFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const lead = await db.leads.getById(task.lead_id);
  const journeySkip = lead ? shouldSkipJourneyFollowUp(lead, task.type) : false;
  if (lead && (journeySkip || shouldSkipFollowUpForLead(lead, task.type))) {
    return {
      leadId: lead.id,
      success: true,
      skipped: true,
      message: journeySkip
        ? `Skipped follow-up for revenue journey state ${String((lead as any).journey_stage || (lead as any).journey_context?.journey_stage || lead.status)}`
        : `Skipped follow-up for lead status ${lead.status}`,
    };
  }

  if (task.type === 'quote_sent_followup' || task.type === 'quote_viewed_followup' || task.type === 'quote_expiry_reminder') {
    return processQuoteFollowUpTask(task, task.type);
  }

  if (task.type === 'business_opportunity_followup') {
    return processBusinessOpportunityFollowUpTask(task);
  }

  if (task.type === 'reply_not_now') {
    return processReplyNotNowFollowUpTask(task);
  }

  if (task.type === 'meeting_followup' || task.type === 'meeting_needs_info' || task.type === 'meeting_no_show') {
    return processMeetingFollowUpTask(task, task.type);
  }

  if (task.type === 'lead_initial_followup' && task.payload?.next_action === JOURNEY_NEXT_ACTIONS.send_meeting_link) {
    return processMeetingLinkFollowUpTask(task);
  }

  if (task.type === 'contract_signing_followup') {
    return processContractSigningFollowUpTask(task);
  }

  if (task.type === 'onboarding_kickoff_followup') {
    return processOnboardingKickoffFollowUpTask(task);
  }

  const success = await processLeadEmailSequence(task.lead_id);
  return {
    leadId: task.lead_id,
    success,
    message: success ? 'Email sequence processed' : 'No email due',
  };
}

async function processMeetingLinkFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const lead = await db.leads.getById(task.lead_id);
  if (!lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing lead for meeting-link follow-up task' };
  }

  const email = buildMeetingLinkFollowUpEmail(lead);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      task_id: task.id,
      task_type: task.type,
      next_action: task.payload?.next_action,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: Number(task.payload?.sequence_step || 0),
    subject: email.subject,
    body: email.body,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
    metadata: {
      task_id: task.id,
      task_type: task.type,
      next_action: task.payload?.next_action,
    },
  });

  await updateLeadJourney(lead.id, {
    journey_stage: JOURNEY_STAGES.meeting_link_sent,
    next_action: JOURNEY_NEXT_ACTIONS.wait_for_reply,
    follow_up_task_id: task.id,
    follow_up_sent_at: new Date().toISOString(),
    last_agent: 'follow_up_agent',
  });

  await logJourneyEvent(lead.id, 'meeting_link_follow_up_sent', {
    task_id: task.id,
    task_type: task.type,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Meeting link follow-up sent' : result.error || 'Meeting link follow-up failed',
  };
}

async function processReplyNotNowFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const lead = await db.leads.getById(task.lead_id);
  if (!lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing lead for reply follow-up task' };
  }

  const email = composeFollowUpResponse({ lead, task });
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.html,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      task_id: task.id,
      task_type: task.type,
      response_composer: email.audit,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: Number(task.payload?.sequence_step || 0),
    subject: email.subject,
    body: email.html,
    status: result.success ? 'sent' : 'failed',
    sent_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(lead.id, 'reply_not_now_follow_up_sent', {
    task_id: task.id,
    task_type: task.type,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
    response_composer: email.audit,
  });

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Requested follow-up sent' : result.error || 'Requested follow-up failed',
  };
}

async function processBusinessOpportunityFollowUpTask(task: FollowUpTask): Promise<FollowUpTaskResult> {
  const lead = await db.leads.getById(task.lead_id);
  if (!lead) {
    return { leadId: task.lead_id, success: false, message: 'Missing lead for business opportunity follow-up task' };
  }

  const { sendBusinessOpportunityFollowUpEmail } = await import('./businessOpportunitySender');
  const engagement_state = buildFollowUpEngagementState(lead, task);
  const result = await sendBusinessOpportunityFollowUpEmail({
    lead,
    task: {
      ...task,
      payload: {
        ...(task.payload || {}),
        engagement_state,
      },
    },
  });

  try {
    await db.activityLog.logLeadEvent(lead.id, 'business_opportunity_follow_up_sent', {
      task_id: task.id,
      opportunity_id: task.payload?.opportunity_id,
      success: result.success,
      message_id: result.messageId,
      email_log_id: result.emailLogId,
      outbound_email_id: result.outboundEmailId,
      response_composer: result.followUpComposer,
      error: result.error,
    });
  } catch (error) {
    console.error('Business opportunity follow-up activity log failed after send:', error);
  }

  if (result.success) {
    try {
      await logJourneyEvent(lead.id, 'journey_follow_up_sent', {
        task_id: task.id,
        opportunity_id: task.payload?.opportunity_id,
        email_log_id: result.emailLogId,
        outbound_email_id: result.outboundEmailId,
        response_composer: result.followUpComposer,
        next_action: 'wait_for_reply',
      });
    } catch (error) {
      console.error('Revenue journey follow-up log failed after send:', error);
    }
  }

  return {
    leadId: lead.id,
    success: result.success,
    message: result.success ? 'Business opportunity follow-up sent' : result.error || 'Business opportunity follow-up failed',
  };
}

function hoursUntil(date: Date, now: Date) {
  return (date.getTime() - now.getTime()) / (1000 * 60 * 60);
}

function isExpirableQuote(quote: Quote) {
  return ACTIVE_QUOTE_STATUSES.has(quote.status);
}

export async function runQuoteExpiryAutomation(now = new Date()) {
  const quotes = await db.quotes.list(1000);
  const results = [];

  for (const quote of quotes) {
    if (!quote.valid_until || !isExpirableQuote(quote)) continue;

    const validUntil = new Date(quote.valid_until);
    if (Number.isNaN(validUntil.getTime())) continue;

    const leadId = quote.lead_id || quote.leadId;
    if (!leadId) continue;

    const hoursLeft = hoursUntil(validUntil, now);
    if (hoursLeft <= 0) {
      const expiredQuote = await db.quotes.update(quote.id, {
        ...quote,
        status: 'expired',
        approval_status: quote.approval_status,
      });
      const cancelledFollowUps = await cancelPendingFollowUpTasks(leadId, [
        'quote_sent_followup',
        'quote_viewed_followup',
        'quote_expiry_reminder',
      ]);

      await db.activityLog.logLeadEvent(leadId, 'quote_expired', {
        quote_id: quote.id,
        valid_until: quote.valid_until,
        cancelled_follow_ups: cancelledFollowUps,
      });

      results.push({
        quoteId: quote.id,
        leadId,
        action: 'expired',
        cancelledFollowUps,
        status: expiredQuote?.status || 'expired',
      });
      continue;
    }

    if (hoursLeft <= QUOTE_EXPIRY_REMINDER_WINDOW_HOURS) {
      const lead = await db.leads.getById(leadId);
      if (!lead) continue;

      const task = await scheduleQuoteExpiryReminder(lead, quote);
      results.push({
        quoteId: quote.id,
        leadId,
        action: 'expiry_reminder_scheduled',
        taskId: task.id,
      });
    }
  }

  return {
    quotesChecked: quotes.length,
    quotesExpired: results.filter((result) => result.action === 'expired').length,
    expiryRemindersScheduled: results.filter((result) => result.action === 'expiry_reminder_scheduled').length,
    quoteExpiryResults: results,
  };
}
