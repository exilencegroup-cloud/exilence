import type {
  OutboundCampaign,
  OutboundEmail,
  OutboundProspect,
  SuppressionEntry,
} from './database';

export const OUTBOUND_AUTOMATION_STEP_IDS = [
  'prospect_import',
  'prospect_enrichment',
  'suppression_check',
  'campaign_approval',
  'email_generation',
  'send_queue_safety',
  'reply_classification',
  'meeting_handoff',
  'manager_quality_review',
] as const;

export type OutboundAutomationStepId = (typeof OUTBOUND_AUTOMATION_STEP_IDS)[number];
export type OutboundAutomationCheckStatus = 'passed' | 'warning' | 'failed';
export type OutboundDryRunActionType = 'queue_email' | 'block_send' | 'review_campaign' | 'review_prospect';

export interface OutboundSendBlockInput {
  campaign?: OutboundCampaign | null;
  prospect: OutboundProspect;
  suppressions: SuppressionEntry[];
  sentTodayCount?: number;
}

export interface OutboundSendBlockResult {
  blocked: boolean;
  reason?: 'suppressed' | 'invalid_email' | 'campaign_not_active' | 'approval_required' | 'daily_limit_reached' | 'low_fit_score' | 'missing_campaign';
  detail: string;
}

export interface OutboundAutomationStatusInput {
  campaigns: OutboundCampaign[];
  prospects: OutboundProspect[];
  outboundEmails: OutboundEmail[];
  suppressions: SuppressionEntry[];
  now?: Date;
  realSendsEnabled?: boolean;
}

export interface OutboundAutomationStatus {
  generatedAt: string;
  summary: {
    readyForLiveSending: boolean;
    realSendsEnabled: boolean;
    blockers: string[];
    warnings: string[];
  };
  campaigns: {
    total: number;
    draft: number;
    active: number;
    paused: number;
    approved: number;
    pendingApproval: number;
  };
  prospects: {
    total: number;
    imported: number;
    enriched: number;
    qualified: number;
    queued: number;
    contacted: number;
    replied: number;
    meetingBooked: number;
    invalid: number;
    blockedBySuppression: number;
    readyToQueue: number;
  };
  emails: {
    total: number;
    draft: number;
    queued: number;
    sent: number;
    replied: number;
    bounced: number;
    failed: number;
  };
  deliverability: {
    dailyLimit: number;
    sentToday: number;
    dailyRemaining: number;
  };
  safetyChecks: Array<{
    id: OutboundAutomationStepId;
    label: string;
    status: OutboundAutomationCheckStatus;
    detail: string;
  }>;
}

export interface OutboundDryRunAction {
  action: OutboundDryRunActionType;
  campaign_id?: string;
  prospect_id?: string;
  email?: string;
  reason?: string;
  detail: string;
}

export interface OutboundDryRun {
  run_id: string;
  mode: 'dry_run';
  requestedBy?: string;
  status: 'passed' | 'warning' | 'failed';
  realSends: 0;
  generatedAt: string;
  summary: OutboundAutomationStatus['summary'];
  statusReport: OutboundAutomationStatus;
  actions: OutboundDryRunAction[];
}

const QUEUEABLE_PROSPECT_STATUSES = new Set(['imported', 'enriched', 'qualified']);

export function buildOutboundAutomationStatus(input: OutboundAutomationStatusInput): OutboundAutomationStatus {
  const now = input.now || new Date();
  const realSendsEnabled = input.realSendsEnabled === true;
  const campaigns = input.campaigns;
  const prospects = input.prospects;
  const outboundEmails = input.outboundEmails;
  const suppressions = input.suppressions;

  const activeCampaigns = campaigns.filter((campaign) => campaign.status === 'active');
  const approvedCampaigns = campaigns.filter((campaign) => campaign.approval_status === 'approved');
  const dailyLimit = activeCampaigns.reduce((sum, campaign) => sum + Math.max(Number(campaign.daily_send_limit || 0), 0), 0);
  const sentToday = outboundEmails.filter((email) => email.status === 'sent' && isSameDay(email.sent_at, now)).length;
  const dailyRemaining = Math.max(dailyLimit - sentToday, 0);
  const blockedBySuppression = prospects.filter((prospect) => isSuppressed(prospect, suppressions)).length;
  const readyToQueue = prospects.filter((prospect) => {
    const campaign = campaigns.find((candidate) => candidate.id === prospect.campaign_id);
    return QUEUEABLE_PROSPECT_STATUSES.has(prospect.status)
      && !shouldBlockOutboundSend({ campaign, prospect, suppressions, sentTodayCount: sentToday }).blocked;
  }).length;

  const campaignSummary = {
    total: campaigns.length,
    draft: count(campaigns, (campaign) => campaign.status === 'draft'),
    active: activeCampaigns.length,
    paused: count(campaigns, (campaign) => campaign.status === 'paused'),
    approved: approvedCampaigns.length,
    pendingApproval: count(campaigns, (campaign) => campaign.approval_status === 'pending'),
  };

  const prospectSummary = {
    total: prospects.length,
    imported: count(prospects, (prospect) => prospect.status === 'imported'),
    enriched: count(prospects, (prospect) => prospect.status === 'enriched'),
    qualified: count(prospects, (prospect) => prospect.status === 'qualified'),
    queued: count(prospects, (prospect) => prospect.status === 'queued'),
    contacted: count(prospects, (prospect) => prospect.status === 'contacted'),
    replied: count(prospects, (prospect) => prospect.status === 'replied'),
    meetingBooked: count(prospects, (prospect) => prospect.status === 'meeting_booked'),
    invalid: count(prospects, (prospect) => prospect.status === 'invalid'),
    blockedBySuppression,
    readyToQueue,
  };

  const emailSummary = {
    total: outboundEmails.length,
    draft: count(outboundEmails, (email) => email.status === 'draft'),
    queued: count(outboundEmails, (email) => email.status === 'queued'),
    sent: count(outboundEmails, (email) => email.status === 'sent'),
    replied: count(outboundEmails, (email) => email.status === 'replied'),
    bounced: count(outboundEmails, (email) => email.status === 'bounced'),
    failed: count(outboundEmails, (email) => email.status === 'failed'),
  };

  const safetyChecks = buildSafetyChecks({
    campaigns,
    prospects,
    outboundEmails,
    suppressions,
    campaignSummary,
    prospectSummary,
    emailSummary,
    dailyLimit,
    dailyRemaining,
    realSendsEnabled,
  });
  const blockers = safetyChecks.filter((check) => check.status === 'failed').map((check) => check.detail);
  const warnings = safetyChecks.filter((check) => check.status === 'warning').map((check) => check.detail);
  const readyForLiveSending = realSendsEnabled && blockers.length === 0 && activeCampaigns.length > 0 && readyToQueue > 0;

  return {
    generatedAt: now.toISOString(),
    summary: {
      readyForLiveSending,
      realSendsEnabled,
      blockers,
      warnings,
    },
    campaigns: campaignSummary,
    prospects: prospectSummary,
    emails: emailSummary,
    deliverability: {
      dailyLimit,
      sentToday,
      dailyRemaining,
    },
    safetyChecks,
  };
}

export function shouldBlockOutboundSend(input: OutboundSendBlockInput): OutboundSendBlockResult {
  const { campaign, prospect, suppressions } = input;
  const sentTodayCount = input.sentTodayCount ?? 0;

  if (!campaign) {
    return { blocked: true, reason: 'missing_campaign', detail: 'Prospect is not attached to an outbound campaign.' };
  }

  if (!isValidEmail(prospect.email)) {
    return { blocked: true, reason: 'invalid_email', detail: 'Prospect email is missing or invalid.' };
  }

  if (isSuppressed(prospect, suppressions)) {
    return { blocked: true, reason: 'suppressed', detail: 'Prospect matches the outbound suppression list.' };
  }

  if (campaign.status !== 'active') {
    return { blocked: true, reason: 'campaign_not_active', detail: 'Campaign must be active before any outbound send can be queued.' };
  }

  if (campaign.approval_status !== 'approved') {
    return { blocked: true, reason: 'approval_required', detail: 'Campaign must be approved before outbound sending.' };
  }

  if (Number(campaign.daily_send_limit || 0) <= sentTodayCount) {
    return { blocked: true, reason: 'daily_limit_reached', detail: 'Campaign daily send limit has been reached.' };
  }

  if (prospect.fit_score !== undefined && Number(prospect.fit_score) < 50) {
    return { blocked: true, reason: 'low_fit_score', detail: 'Prospect fit score is below the outbound quality threshold.' };
  }

  return { blocked: false, detail: 'Prospect is eligible to be queued in dry-run mode.' };
}

export function createOutboundDryRun(input: OutboundAutomationStatusInput & { requestedBy?: string }): OutboundDryRun {
  const now = input.now || new Date();
  const statusReport = buildOutboundAutomationStatus({
    ...input,
    now,
    realSendsEnabled: false,
  });
  const sentToday = statusReport.deliverability.sentToday;
  const actions = input.prospects.map((prospect): OutboundDryRunAction => {
    const campaign = input.campaigns.find((candidate) => candidate.id === prospect.campaign_id);
    const block = shouldBlockOutboundSend({
      campaign,
      prospect,
      suppressions: input.suppressions,
      sentTodayCount: sentToday,
    });

    if (block.blocked) {
      return {
        action: 'block_send',
        campaign_id: campaign?.id || prospect.campaign_id,
        prospect_id: prospect.id,
        email: prospect.email,
        reason: block.reason,
        detail: block.detail,
      };
    }

    if (QUEUEABLE_PROSPECT_STATUSES.has(prospect.status)) {
      return {
        action: 'queue_email',
        campaign_id: campaign?.id,
        prospect_id: prospect.id,
        email: prospect.email,
        detail: 'Dry run would generate and queue a branded outbound email.',
      };
    }

    return {
      action: 'review_prospect',
      campaign_id: campaign?.id || prospect.campaign_id,
      prospect_id: prospect.id,
      email: prospect.email,
      reason: prospect.status,
      detail: 'Prospect is not in a queueable status.',
    };
  });

  return {
    run_id: `outbound-dry-run-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    mode: 'dry_run',
    requestedBy: input.requestedBy,
    status: statusReport.summary.blockers.length > 0 ? 'failed' : statusReport.summary.warnings.length > 0 ? 'warning' : 'passed',
    realSends: 0,
    generatedAt: now.toISOString(),
    summary: statusReport.summary,
    statusReport,
    actions,
  };
}

function buildSafetyChecks(input: {
  campaigns: OutboundCampaign[];
  prospects: OutboundProspect[];
  outboundEmails: OutboundEmail[];
  suppressions: SuppressionEntry[];
  campaignSummary: OutboundAutomationStatus['campaigns'];
  prospectSummary: OutboundAutomationStatus['prospects'];
  emailSummary: OutboundAutomationStatus['emails'];
  dailyLimit: number;
  dailyRemaining: number;
  realSendsEnabled: boolean;
}): OutboundAutomationStatus['safetyChecks'] {
  return [
    {
      id: 'prospect_import',
      label: 'Prospect import',
      status: input.prospects.length > 0 ? 'passed' : 'warning',
      detail: input.prospects.length > 0 ? 'Outbound prospects exist.' : 'No outbound prospects are currently imported.',
    },
    {
      id: 'prospect_enrichment',
      label: 'Prospect enrichment',
      status: input.prospects.some((prospect) => prospect.enrichment && Object.keys(prospect.enrichment).length > 0) ? 'passed' : 'warning',
      detail: input.prospects.some((prospect) => prospect.enrichment && Object.keys(prospect.enrichment).length > 0)
        ? 'At least one prospect has enrichment data.'
        : 'Prospect enrichment is not visible yet.',
    },
    {
      id: 'suppression_check',
      label: 'Suppression check',
      status: input.suppressions.length > 0 ? 'passed' : 'warning',
      detail: input.suppressions.length > 0
        ? 'Suppression list is available for outbound safety checks.'
        : 'Suppression list is empty; unsubscribes and bounces should be captured before live sending.',
    },
    {
      id: 'campaign_approval',
      label: 'Campaign approval',
      status: input.campaignSummary.active > 0 && input.campaignSummary.approved > 0 ? 'passed' : 'warning',
      detail: input.campaignSummary.active > 0 && input.campaignSummary.approved > 0
        ? 'At least one active campaign is approved.'
        : 'No active approved outbound campaign is ready.',
    },
    {
      id: 'email_generation',
      label: 'Email generation',
      status: input.emailSummary.draft + input.emailSummary.queued + input.emailSummary.sent > 0 ? 'passed' : 'warning',
      detail: input.emailSummary.draft + input.emailSummary.queued + input.emailSummary.sent > 0
        ? 'Outbound email records exist.'
        : 'No outbound email drafts or queued emails exist yet.',
    },
    {
      id: 'send_queue_safety',
      label: 'Send queue safety',
      status: input.realSendsEnabled && input.dailyLimit > 0 && input.dailyRemaining > 0 ? 'passed' : 'warning',
      detail: input.realSendsEnabled
        ? input.dailyRemaining > 0
          ? 'Real sends are enabled and daily sending capacity remains.'
          : 'Real sends are enabled but the daily send limit has been reached.'
        : 'Real outbound sends are disabled; dry-run mode is active.',
    },
    {
      id: 'reply_classification',
      label: 'Reply classification',
      status: input.emailSummary.replied > 0 || input.prospectSummary.replied > 0 ? 'passed' : 'warning',
      detail: input.emailSummary.replied > 0 || input.prospectSummary.replied > 0
        ? 'Outbound replies are visible for classification.'
        : 'No outbound replies have been classified yet.',
    },
    {
      id: 'meeting_handoff',
      label: 'Meeting handoff',
      status: input.prospectSummary.meetingBooked > 0 ? 'passed' : 'warning',
      detail: input.prospectSummary.meetingBooked > 0
        ? 'At least one outbound prospect has reached meeting handoff.'
        : 'No outbound prospects have reached meeting handoff yet.',
    },
    {
      id: 'manager_quality_review',
      label: 'Manager quality review',
      status: input.prospectSummary.readyToQueue > 0 || input.emailSummary.queued > 0 ? 'passed' : 'warning',
      detail: input.prospectSummary.readyToQueue > 0 || input.emailSummary.queued > 0
        ? 'Manager can review queueable outbound work.'
        : 'No queueable outbound work is ready for manager review.',
    },
  ];
}

function count<T>(items: T[], predicate: (item: T) => boolean) {
  return items.filter(predicate).length;
}

function isSameDay(value: string | undefined, now: Date) {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.toISOString().slice(0, 10) === now.toISOString().slice(0, 10);
}

function isValidEmail(email: string | undefined) {
  return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

function emailDomain(email: string | undefined) {
  return email?.split('@')[1]?.toLowerCase() || '';
}

function isSuppressed(prospect: OutboundProspect, suppressions: SuppressionEntry[]) {
  const email = prospect.email?.toLowerCase();
  const domain = emailDomain(email);
  return suppressions.some((entry) => {
    const suppressedEmail = entry.email?.toLowerCase();
    const suppressedDomain = entry.domain?.toLowerCase();
    return Boolean(
      (suppressedEmail && suppressedEmail === email) ||
      (suppressedDomain && suppressedDomain === domain) ||
      (entry.prospect_id && entry.prospect_id === prospect.id) ||
      (entry.lead_id && prospect.lead_id && entry.lead_id === prospect.lead_id)
    );
  });
}
