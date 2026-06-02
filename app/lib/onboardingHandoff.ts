import { db, type Contract, type Lead } from './database';
import { resolveProvisionalImplementationOwner } from './onboardingDeliveryOps';

export type OnboardingHandoffItem = 'stakeholders' | 'access' | 'timing';
export type OnboardingHandoffStatus = 'pending' | 'details_received' | 'complete';

export interface OnboardingHandoffSignal {
  status: Exclude<OnboardingHandoffStatus, 'pending'>;
  hasStakeholderDetails: boolean;
  hasAccessDetails: boolean;
  hasTimingDetails: boolean;
  stakeholderEmails: string[];
  missingItems: OnboardingHandoffItem[];
  summary: string;
  replyText: string;
}

export interface OnboardingReplyCaptureResult {
  matched: boolean;
  contract: Contract | null;
  signal: OnboardingHandoffSignal;
  followUpAction: 'cancelled' | 'updated' | 'none';
}

const ITEM_LABELS: Record<OnboardingHandoffItem, string> = {
  stakeholders: 'implementation contact and stakeholders',
  access: 'platform or tool access notes',
  timing: 'timing constraints before kickoff',
};

const EMAIL_ADDRESS_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const EMAIL_ADDRESS_GLOBAL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const QUOTED_REPLY_MARKERS = [
  /^on .+wrote:$/im,
  /^from:\s.+$/im,
  /^subject:\s.+$/im,
  /^---+\s*original message\s*---+$/im,
];

function trimReplyText(value: string) {
  return value.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

export function extractReplyTextFromEmailContent(emailContent: string) {
  let content = emailContent || '';

  const htmlBodyMatch = content.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (htmlBodyMatch?.[1]) {
    content = htmlBodyMatch[1];
  }

  content = content
    .replace(/=\r?\n/g, '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\n>\s?.*/g, '')
    .replace(/\s+\n/g, '\n')
    .replace(/\n\s+/g, '\n');

  for (const marker of QUOTED_REPLY_MARKERS) {
    const match = content.match(marker);
    if (match?.index !== undefined) {
      content = content.slice(0, match.index);
      break;
    }
  }

  return trimReplyText(content);
}

function summarizeReply(replyText: string) {
  if (replyText.length <= 280) return replyText;
  return `${replyText.slice(0, 277).trimEnd()}...`;
}

function matchesSentence(sentences: string[], positivePatterns: RegExp[], negativePatterns: RegExp[]) {
  let matched = false;

  for (const sentence of sentences) {
    const normalized = sentence.trim();
    if (!normalized) continue;
    if (negativePatterns.some((pattern) => pattern.test(normalized))) {
      continue;
    }
    if (positivePatterns.some((pattern) => pattern.test(normalized))) {
      matched = true;
      break;
    }
  }

  return matched;
}

function buildMissingItems(signal: {
  hasStakeholderDetails: boolean;
  hasAccessDetails: boolean;
  hasTimingDetails: boolean;
}): OnboardingHandoffItem[] {
  const missingItems: OnboardingHandoffItem[] = [];

  if (!signal.hasStakeholderDetails) missingItems.push('stakeholders');
  if (!signal.hasAccessDetails) missingItems.push('access');
  if (!signal.hasTimingDetails) missingItems.push('timing');

  return missingItems;
}

export function getOnboardingMissingItems(contract: Partial<Contract>): OnboardingHandoffItem[] {
  return buildMissingItems({
    hasStakeholderDetails: Boolean(contract.onboarding_stakeholder_details_received_at),
    hasAccessDetails: Boolean(contract.onboarding_access_details_received_at),
    hasTimingDetails: Boolean(contract.onboarding_timing_details_received_at),
  });
}

export function formatOnboardingMissingItems(items: OnboardingHandoffItem[]) {
  return items.map((item) => ITEM_LABELS[item]);
}

export function analyzeOnboardingReply(emailContent: string): OnboardingHandoffSignal | null {
  const replyText = extractReplyTextFromEmailContent(emailContent);
  if (!replyText) return null;
  const stakeholderEmails = Array.from(
    new Set((replyText.match(EMAIL_ADDRESS_GLOBAL_PATTERN) || []).map((email) => email.toLowerCase()))
  );

  const sentences = replyText
    .split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  const stakeholderPatterns = [
    /\b(implementation contact|main contact|point person|owner|stakeholder|cc|include)\b/i,
    /\b(reach out to|contact will be|contact is|best contact is)\b/i,
    EMAIL_ADDRESS_PATTERN,
  ];
  const stakeholderNegativePatterns = [
    /\b(still gathering|not sure|will confirm|to follow|later|pending|soon)\b.{0,40}\b(contact|stakeholder|owner|point person)\b/i,
  ];

  const accessPatterns = [
    /\b(access|credentials|login|admin|account|permission|sandbox|workspace|portal|api key|repository|repo)\b/i,
    /\b(we can provide|we can share|will provide|will share)\b.{0,40}\b(access|credentials|login|sandbox|admin|account|permission)\b/i,
  ];
  const accessNegativePatterns = [
    /\b(still gathering|not sure|will share later|to follow|later|pending|soon|not yet)\b.{0,60}\b(access|credentials|login|admin|account|permission|sandbox|workspace|portal|api key)\b/i,
    /\b(access|credentials|login|admin|account|permission|sandbox|workspace|portal|api key)\b.{0,60}\b(still gathering|not sure|later|to follow|pending|soon|not yet)\b/i,
  ];

  const timingPatterns = [
    /\b(kickoff|go-live|deadline|timeline|timing|schedule|next (monday|tuesday|wednesday|thursday|friday|week|month|quarter)|this (week|month|quarter)|end of (the )?month)\b/i,
    /\b(by\s+\w+|\d{1,2}\/\d{1,2}|\d{4}-\d{2}-\d{2})\b/i,
  ];
  const timingNegativePatterns = [
    /\b(still gathering|not sure|will confirm|to follow|later|pending|soon)\b.{0,50}\b(timing|timeline|schedule|kickoff|deadline|go-live)\b/i,
    /\b(timing|timeline|schedule|kickoff|deadline|go-live)\b.{0,50}\b(still gathering|not sure|later|to follow|pending|soon)\b/i,
  ];

  const hasStakeholderDetails = matchesSentence(sentences, stakeholderPatterns, stakeholderNegativePatterns);
  const hasAccessDetails = matchesSentence(sentences, accessPatterns, accessNegativePatterns);
  const hasTimingDetails = matchesSentence(sentences, timingPatterns, timingNegativePatterns);

  if (!hasStakeholderDetails && !hasAccessDetails && !hasTimingDetails) {
    return null;
  }

  const missingItems = buildMissingItems({
    hasStakeholderDetails,
    hasAccessDetails,
    hasTimingDetails,
  });

  return {
    status: missingItems.length === 0 ? 'complete' : 'details_received',
    hasStakeholderDetails,
    hasAccessDetails,
    hasTimingDetails,
    stakeholderEmails,
    missingItems,
    summary: summarizeReply(replyText),
    replyText,
  };
}

function selectActiveOnboardingContract(contracts: Contract[]) {
  return (
    contracts.find((contract) => contract.status === 'signed' && contract.onboarding_handoff_status !== 'complete') ||
    contracts.find((contract) => contract.status === 'signed') ||
    null
  );
}

export function buildOnboardingReplyAutoResponse(signal: OnboardingHandoffSignal, senderName: string) {
  const missingItems = formatOnboardingMissingItems(signal.missingItems);

  if (signal.status === 'complete') {
    return {
      subject: 'Re: Onboarding details received - Exilence',
      body: `Hi ${senderName},

Thanks, we received the implementation contact, access notes, and timing details.

We will turn this into the kickoff plan and come back with the next implementation steps.

Best,
Exile
Exilence`,
      action: 'captured_onboarding_handoff',
    };
  }

  return {
    subject: 'Re: Onboarding details received - Exilence',
    body: `Hi ${senderName},

Thanks, we received part of the onboarding handoff.

To keep implementation moving, please still send:
- ${missingItems.join('\n- ')}

Once we have that, we can lock the kickoff plan and delivery timeline.

Best,
Exile
Exilence`,
    action: 'captured_partial_onboarding_handoff',
  };
}

export async function captureOnboardingReplyForLead(input: {
  lead: Lead;
  emailContent: string;
  receivedAt?: string;
}): Promise<OnboardingReplyCaptureResult | null> {
  const { lead, emailContent } = input;
  const receivedAt = input.receivedAt || new Date().toISOString();
  const contracts = await db.contracts.getByLeadId(lead.id);
  const contract = selectActiveOnboardingContract(contracts);
  if (!contract) return null;

  const signal = analyzeOnboardingReply(emailContent);
  if (!signal) return null;

  const stakeholderReceived = Boolean(contract.onboarding_stakeholder_details_received_at) || signal.hasStakeholderDetails;
  const accessReceived = Boolean(contract.onboarding_access_details_received_at) || signal.hasAccessDetails;
  const timingReceived = Boolean(contract.onboarding_timing_details_received_at) || signal.hasTimingDetails;
  const missingItems = buildMissingItems({
    hasStakeholderDetails: stakeholderReceived,
    hasAccessDetails: accessReceived,
    hasTimingDetails: timingReceived,
  });
  const finalStatus: OnboardingHandoffStatus = missingItems.length === 0 ? 'complete' : 'details_received';
  const provisionalOwner =
    contract.status === 'signed' && !contract.implementation_owner_id
      ? resolveProvisionalImplementationOwner()
      : null;

  const updatedContract = await db.contracts.update(contract.id, {
    onboarding_reply_received_at: receivedAt,
    onboarding_handoff_status: finalStatus,
    onboarding_handoff_summary: signal.summary,
    onboarding_stakeholder_details_received_at:
      !contract.onboarding_stakeholder_details_received_at && signal.hasStakeholderDetails
        ? receivedAt
        : contract.onboarding_stakeholder_details_received_at,
    onboarding_access_details_received_at:
      !contract.onboarding_access_details_received_at && signal.hasAccessDetails
        ? receivedAt
        : contract.onboarding_access_details_received_at,
    onboarding_timing_details_received_at:
      !contract.onboarding_timing_details_received_at && signal.hasTimingDetails
        ? receivedAt
        : contract.onboarding_timing_details_received_at,
    kickoff_plan_status:
      finalStatus === 'complete' &&
      contract.kickoff_plan_status !== 'sent' &&
      contract.kickoff_plan_status !== 'pending_approval'
        ? 'pending_approval'
        : contract.kickoff_plan_status,
    kickoff_plan_requested_at:
      finalStatus === 'complete' &&
      contract.kickoff_plan_status !== 'sent' &&
      contract.kickoff_plan_status !== 'pending_approval'
        ? receivedAt
        : contract.kickoff_plan_requested_at,
    kickoff_plan_recipient_emails:
      finalStatus === 'complete'
        ? Array.from(
            new Set([lead.email, ...(contract.kickoff_plan_recipient_emails || []), ...signal.stakeholderEmails].map((email) => email.toLowerCase()))
          )
        : contract.kickoff_plan_recipient_emails,
    ...(provisionalOwner
      ? {
          implementation_owner_id: provisionalOwner.id,
          implementation_owner_name: provisionalOwner.name,
          implementation_owner_email: provisionalOwner.email || undefined,
          implementation_owner_assigned_at: receivedAt,
        }
      : {}),
  });

  await db.leads.update(lead.id, { last_reply_at: receivedAt });

  const pendingTasks = await db.followUpTasks.list({
    leadId: lead.id,
    status: 'pending',
    limit: 100,
  });
  const onboardingTasks = pendingTasks.filter(
    (task) =>
      task.type === 'onboarding_kickoff_followup' &&
      String(task.payload?.contract_id || '') === String(contract.id)
  );

  let followUpAction: OnboardingReplyCaptureResult['followUpAction'] = 'none';
  if (finalStatus === 'complete') {
    await Promise.all(
      onboardingTasks.map((task) =>
        db.followUpTasks.cancel(task.id, 'Onboarding handoff details received')
      )
    );
    if (onboardingTasks.length > 0) followUpAction = 'cancelled';
  } else {
    await Promise.all(
      onboardingTasks.map((task) =>
        db.followUpTasks.update(task.id, {
          payload: {
            ...(task.payload || {}),
            onboarding_handoff_status: finalStatus,
            missing_items: missingItems,
            last_reply_at: receivedAt,
          },
        })
      )
    );
    if (onboardingTasks.length > 0) followUpAction = 'updated';
  }

  const details = {
    contract_id: contract.id,
    quote_id: contract.quote_id,
    onboarding_handoff_status: finalStatus,
    missing_items: missingItems,
    summary: signal.summary,
    follow_up_action: followUpAction,
    ...(provisionalOwner
      ? {
          provisional_implementation_owner_id: provisionalOwner.id,
          provisional_implementation_owner_name: provisionalOwner.name,
          provisional_implementation_owner_email: provisionalOwner.email,
        }
      : {}),
  };

  await db.activityLog.logLeadEvent(
    lead.id,
    finalStatus === 'complete' ? 'onboarding_handoff_completed' : 'onboarding_handoff_details_received',
    details
  );

  await db.analyticsEvents.create({
    event_name: 'onboarding_handoff_update',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      ...details,
    },
  });

  const kickoffApprovalQueued =
    finalStatus === 'complete' &&
    contract.kickoff_plan_status !== 'sent' &&
    contract.kickoff_plan_status !== 'pending_approval';

  if (kickoffApprovalQueued && lead.id) {
    const { notifyKickoffPlanPendingApproval } = await import('./discordBotService');
    await notifyKickoffPlanPendingApproval(lead.id, {
      contractId: contract.id,
      quoteId: contract.quote_id,
      recipients: updatedContract?.kickoff_plan_recipient_emails || [lead.email],
      summary: signal.summary,
    });
  }

  return {
    matched: true,
    contract: updatedContract,
    signal: {
      ...signal,
      status: finalStatus === 'complete' ? 'complete' : 'details_received',
      missingItems,
      hasStakeholderDetails: stakeholderReceived,
      hasAccessDetails: accessReceived,
      hasTimingDetails: timingReceived,
      stakeholderEmails: Array.from(new Set([...(contract.kickoff_plan_recipient_emails || []), ...signal.stakeholderEmails])),
    },
    followUpAction,
  };
}
