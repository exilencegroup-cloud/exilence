import { db, type AgentTask, type FollowUpTask, type Lead } from './database';
import { sendEmail as sendViaBrevo } from './brevoService';
import { sendEmailViaBrevoSmtp as sendViaBrevoSmtp } from './brevoSmtpService';
import { sendEmail as sendViaEmailService } from './emailService';
import { sendEmail as sendViaResend } from './resendService';
import type { BusinessOpportunity } from './businessOpportunityAgent';
import { evaluateBusinessOpportunitySendQuality } from './businessOpportunityQualityGate';
import { appBaseUrl, buildBrandedEmail, escapeHtml, type BrandedEmailCta, type BrandedEmailOutput } from './brandSystem';
import { composeFollowUpResponse } from './followUpResponseComposer';
import { isCoreOutboundOnlyMode } from './salesAutomationMode';
import {
  buildOpportunityJourneyContext,
  markJourneyFollowUpScheduled,
  markJourneyOutreachSent,
} from './unifiedRevenueJourney';
import {
  buildDefaultOutreachVariant,
  buildEventFingerprint,
  chooseFollowUpStyle,
  type OutreachVariantPolicy,
} from './outreachVariantPolicy';

export const BUSINESS_OPPORTUNITY_LIVE_SEND_ENV = 'BUSINESS_OPPORTUNITY_LIVE_SENDS';
const OPPORTUNITY_AGENT = 'business_opportunity_agent';
const OPPORTUNITY_ENTITY = 'business_opportunity';
const INBOUND_SALES_AGENT = 'inbound_sales_agent';
const BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE = 'business_opportunity_followup';
const DEFAULT_BUSINESS_OPPORTUNITY_FOLLOWUP_DELAY_HOURS = 72;
const DEFAULT_OUTREACH_PROVIDER = 'mock';

type OutreachPerformanceDb = typeof db & {
  outreachVariants?: {
    createOrGet(data: Record<string, any>): Promise<Record<string, any> | null>;
  };
  outboundEmailEvents?: {
    recordEvent(data: Record<string, any>): Promise<Record<string, any> | null>;
  };
};

type ReadyOutreachPerformanceDb = typeof db & {
  outreachVariants: {
    createOrGet(data: Record<string, any>): Promise<Record<string, any> | null>;
  };
  outboundEmailEvents: {
    recordEvent(data: Record<string, any>): Promise<Record<string, any> | null>;
  };
};

export class BusinessOpportunitySendError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = 'BusinessOpportunitySendError';
    this.statusCode = statusCode;
  }
}

export interface BusinessOpportunitySendResult {
  task: AgentTask;
  lead: Lead;
  sentAt: string;
  messageId?: string;
  emailLogId?: string;
  outboundEmailId?: string;
}

interface BusinessOpportunityMessageResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: string;
  renderedEmail?: BrandedEmailOutput;
}

function hasUnresolvedDeliveryAttempt(task: AgentTask) {
  return Boolean(task.output?.outreach_delivery_attempt?.started_at && !task.output?.sent_outreach);
}

async function assertRecipientNotSuppressed(to: string) {
  const email = normalizeOutboundEmailAddress(to);
  if (!email) return;
  const domain = email.split('@')[1] || '';
  const [emailSuppressions, domainSuppressions] = await Promise.all([
    db.suppressionList.list({ email, limit: 1 }),
    domain ? db.suppressionList.list({ domain, limit: 1 }) : Promise.resolve([]),
  ]);

  if (emailSuppressions.length || domainSuppressions.length) {
    throw new BusinessOpportunitySendError('Recipient is suppressed and cannot receive outbound email', 409);
  }
}

function normalizeOutboundEmailAddress(value: string) {
  return String(value || '').trim().toLowerCase();
}

export async function approveAndSendBusinessOpportunity(input: {
  taskId: string;
  approvedBy: string;
  approverEmail?: string | null;
  adminNotes?: string;
}): Promise<BusinessOpportunitySendResult> {
  assertLiveSendingAllowed();

  const task = await db.agentTasks.getById(input.taskId);
  if (!task) {
    throw new BusinessOpportunitySendError('Business opportunity task not found', 404);
  }

  if (task.agent_name !== OPPORTUNITY_AGENT || task.entity_type !== OPPORTUNITY_ENTITY) {
    throw new BusinessOpportunitySendError('Task is not a business opportunity', 400);
  }

  const opportunity = task.output?.opportunity as BusinessOpportunity | undefined;
  if (!opportunity) {
    throw new BusinessOpportunitySendError('Business opportunity payload is missing', 400);
  }

  if (task.output?.sent_outreach || opportunity.send_status === 'sent') {
    throw new BusinessOpportunitySendError('Business opportunity outreach was already sent', 409);
  }

  if (hasUnresolvedDeliveryAttempt(task)) {
    throw new BusinessOpportunitySendError(
      'Business opportunity outreach already has a delivery attempt. Review the task before retrying to avoid duplicate email.',
      409
    );
  }

  if (opportunity.fit_decision !== 'send_ready' || opportunity.send_status !== 'draft_ready_for_approval') {
    throw new BusinessOpportunitySendError('Business opportunity is not approved for sending', 409);
  }

  if (!opportunity.publicly_listed_business_email || !opportunity.proposal_outreach.to) {
    throw new BusinessOpportunitySendError('No public business email is available for sending', 409);
  }

  await assertRecipientNotSuppressed(opportunity.proposal_outreach.to);

  if (opportunity.safety_flags.length > 0) {
    throw new BusinessOpportunitySendError('Safety flags must be resolved before sending', 409);
  }

  const coreOutboundOnly = isCoreOutboundOnlyMode();
  const renderedEmail = buildOpportunityEmail(opportunity);
  const outreachCtas = buildBusinessOpportunityEmailCtas(opportunity);
  const outreachQuality = evaluateBusinessOpportunitySendQuality(
    buildBusinessOpportunityQualityInput(opportunity, renderedEmail, outreachCtas)
  );
  if (!outreachQuality.send_ready) {
    throw new BusinessOpportunitySendError(
      `Business opportunity outreach failed quality gate: ${outreachQuality.failures.join(', ')}`,
      409
    );
  }

  await db.leads.assertSalesChannelSchemaReady();
  if (!coreOutboundOnly) {
    await assertBusinessOpportunityFollowUpQueueReady();
  }

  const sentAt = new Date().toISOString();
  const deliveryAttempt = {
    started_at: sentAt,
    to: opportunity.proposal_outreach.to,
    subject: opportunity.proposal_outreach.subject,
    provider_attempt_started: true,
  };
  const lockedTask = await db.agentTasks.claimStatus(task.id, task.status, {
    status: 'running',
    output: {
      ...(task.output || {}),
      outreach_delivery_attempt: deliveryAttempt,
    },
    started_at: sentAt,
  });
  if (!lockedTask) {
    throw new BusinessOpportunitySendError(
      'Business opportunity outreach is already being processed. Refresh the task before retrying.',
      409
    );
  }
  const taskWithDeliveryAttempt = lockedTask;
  let emailResult: Awaited<ReturnType<typeof sendOpportunityEmail>>;
  try {
    emailResult = await sendOpportunityEmail(opportunity);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Email provider failed during outreach attempt';
    await db.agentTasks.update(task.id, {
      status: 'needs_review',
      error: message,
      output: {
        ...(taskWithDeliveryAttempt.output || {}),
        outreach_delivery_attempt: {
          ...deliveryAttempt,
          failed_at: new Date().toISOString(),
          error: message,
          requires_manual_review_before_retry: true,
        },
      },
      manager_decision: 'delivery_attempt_needs_review',
      requires_human_approval: true,
    });
    throw new BusinessOpportunitySendError(
      'Email provider failed during outreach attempt. Review the task before retrying to avoid duplicate email.',
      502
    );
  }

  if (!emailResult.success) {
    await db.agentTasks.update(task.id, {
      status: 'needs_review',
      error: emailResult.error || 'Email provider failed to send outreach',
      output: {
        ...(taskWithDeliveryAttempt.output || {}),
        outreach_delivery_attempt: {
          ...deliveryAttempt,
          failed_at: new Date().toISOString(),
          error: emailResult.error || 'Email provider failed to send outreach',
          requires_manual_review_before_retry: true,
        },
      },
      manager_decision: 'delivery_attempt_needs_review',
      requires_human_approval: true,
    });
    throw new BusinessOpportunitySendError(
      `${emailResult.error || 'Email provider failed to send outreach'} Review the task before retrying to avoid duplicate email.`,
      502
    );
  }

  const lead = await upsertLeadForOpportunity(opportunity, sentAt);
  const outreachVariant = await createOrGetOutreachVariant(
    opportunity.proposal_outreach.outreach_variant ||
    buildOpportunityVariant(opportunity, 1)
  );
  const variantId = outreachVariant?.id;
  const provider = emailResult.provider || DEFAULT_OUTREACH_PROVIDER;
  const outreachMetadata = {
    opportunity_id: opportunity.opportunity_id,
    source_run_id: opportunity.source_run_id,
    agent_name: OPPORTUNITY_AGENT,
    sequence_step: 1,
    outreach_variant: opportunity.proposal_outreach.outreach_variant,
    outreach_quality: outreachQuality,
    ctas: outreachCtas,
  };
  const emailLog = await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 1,
    subject: renderedEmail.subject,
    body: renderedEmail.html,
    status: 'sent',
    sent_at: sentAt,
    provider_message_id: emailResult.messageId,
    variant_id: variantId,
    metadata: outreachMetadata,
  });
  const outboundEmail = await db.outboundEmails.create({
    lead_id: lead.id,
    subject: renderedEmail.subject,
    body: renderedEmail.text,
    status: 'sent',
    provider_message_id: emailResult.messageId,
    sequence_step: 1,
    variant_id: variantId,
    agent_task_id: task.id,
    provider,
    metadata: outreachMetadata,
    sent_at: sentAt,
  });
  await recordOutboundSentEvent({
    outboundEmailId: outboundEmail.id,
    emailLogId: emailLog.id,
    leadId: lead.id,
    variantId,
    agentTaskId: task.id,
    provider,
    providerMessageId: emailResult.messageId,
    sentAt,
    metadata: outreachMetadata,
  });
  const followUpTask = coreOutboundOnly ? null : await scheduleBusinessOpportunityFollowUp(lead, opportunity, sentAt);

  const sentOpportunity: BusinessOpportunity = {
    ...opportunity,
    send_status: 'sent',
    handoff_status: 'reply_waiting',
    next_agent: coreOutboundOnly ? undefined : INBOUND_SALES_AGENT,
  };

  const updatedTask = await db.agentTasks.update(task.id, {
    status: 'completed',
    output: {
      ...(taskWithDeliveryAttempt.output || {}),
      opportunity: sentOpportunity,
      outreach_delivery_attempt: {
        ...deliveryAttempt,
        completed_at: sentAt,
        provider_message_id: emailResult.messageId,
      },
      sent_outreach: {
        approved_by: input.approvedBy,
        approver_email: input.approverEmail,
        admin_notes: input.adminNotes,
        sent_at: sentAt,
        provider_message_id: emailResult.messageId,
        variant_id: variantId,
        provider,
        lead_id: lead.id,
        email_log_id: emailLog.id,
        outbound_email_id: outboundEmail.id,
        follow_up_task_id: followUpTask?.id,
        journey_stage: coreOutboundOnly ? 'outreach_sent' : 'follow_up_scheduled',
        next_action: coreOutboundOnly ? 'manual_wait_for_reply' : 'send_follow_up',
        next_agent: coreOutboundOnly ? undefined : INBOUND_SALES_AGENT,
        outreach_quality: outreachQuality,
      },
    },
    manager_decision: coreOutboundOnly ? 'sent_manual_waiting_for_reply' : 'sent_waiting_for_reply',
    next_agent: coreOutboundOnly ? undefined : INBOUND_SALES_AGENT,
    requires_human_approval: false,
    completed_at: sentAt,
  });
  let finalLead = lead;
  try {
    const journeyLead = await markJourneyOutreachSent({
      lead,
      opportunity,
      sentAt,
      taskId: task.id,
      outboundEmailId: outboundEmail.id,
    });
    if (coreOutboundOnly) {
      finalLead = journeyLead || lead;
    } else {
      const followUpJourneyLead = await markJourneyFollowUpScheduled({
        lead: journeyLead || lead,
        opportunity,
        followUpTask,
      });
      finalLead = followUpJourneyLead || journeyLead || lead;
    }
  } catch (error) {
    console.error('Business opportunity journey update failed after send:', error);
    await db.agentTasks.update(task.id, {
      output: {
        ...((updatedTask || task).output || {}),
        journey_update_error: error instanceof Error ? error.message : 'Unknown journey update error',
      },
    });
  }

  return {
    task: updatedTask || task,
    lead: finalLead,
    sentAt,
    messageId: emailResult.messageId,
    emailLogId: emailLog.id,
    outboundEmailId: outboundEmail.id,
  };
}

export async function sendBusinessOpportunityFollowUpEmail(input: {
  lead: Lead;
  task: FollowUpTask;
}): Promise<{
  success: boolean;
  messageId?: string;
  error?: string;
  emailLogId?: string;
  outboundEmailId?: string;
  followUpComposer?: Record<string, any>;
}> {
  const sentAt = new Date().toISOString();
  const message = composeFollowUpResponse(input);
  const result = await sendBusinessOpportunityMessage({
    to: input.lead.email,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });
  const sequenceStep = Number(input.task.payload?.sequence_step || 2);
  const engagementState = normalizeEngagementState(input.task.payload?.engagement_state, input.lead.last_reply_at);
  const followUpStyle = chooseFollowUpStyle(engagementState);
  const outreachVariant = await createOrGetOutreachVariant({
    ...buildOpportunityVariantFromFollowUp(input.lead, input.task.payload || {}, sequenceStep),
    ...(input.task.payload?.outreach_variant || {}),
    sequence_step: sequenceStep,
    followup_style: followUpStyle,
    metadata: {
      ...((input.task.payload?.outreach_variant as any)?.metadata || {}),
      engagement_state: engagementState,
      follow_up_style: followUpStyle,
    },
  });
  const variantId = outreachVariant?.id || input.task.payload?.variant_id;
  const provider = result.provider || DEFAULT_OUTREACH_PROVIDER;
  const outreachMetadata = {
    opportunity_id: input.task.payload?.opportunity_id,
    source_run_id: input.task.payload?.source_run_id,
    engagement_state: engagementState,
    follow_up_style: followUpStyle,
    outreach_variant: input.task.payload?.outreach_variant,
    response_composer: message.audit,
  };

  const emailLog = await db.emailLogs.create({
    lead_id: input.lead.id,
    step_number: sequenceStep,
    subject: message.subject,
    body: message.html,
    status: result.success ? 'sent' : 'failed',
    sent_at: sentAt,
    provider_message_id: result.messageId,
    variant_id: variantId,
    metadata: outreachMetadata,
  });
  const outboundEmail = await db.outboundEmails.create({
    lead_id: input.lead.id,
    subject: message.subject,
    body: message.text,
    status: result.success ? 'sent' : 'failed',
    provider_message_id: result.messageId,
    sequence_step: sequenceStep,
    variant_id: variantId,
    agent_task_id: input.task.payload?._agent_task_id,
    provider,
    metadata: outreachMetadata,
    failure_reason: result.error,
    sent_at: result.success ? sentAt : undefined,
  });

  if (result.success) {
    await recordOutboundSentEvent({
      outboundEmailId: outboundEmail.id,
      emailLogId: emailLog.id,
      leadId: input.lead.id,
      variantId,
      agentTaskId: input.task.payload?._agent_task_id,
      provider,
      providerMessageId: result.messageId,
      sentAt,
      metadata: outreachMetadata,
    });
    await db.leads.update(input.lead.id, {
      last_email_sent_at: sentAt,
      current_email_step: Math.max(Number(input.lead.current_email_step || 1), sequenceStep),
    });
  }

  return {
    success: result.success,
    messageId: result.messageId,
    error: result.error,
    emailLogId: emailLog.id,
    outboundEmailId: outboundEmail.id,
    followUpComposer: message.audit,
  };
}

function assertLiveSendingAllowed() {
  if (process.env.NODE_ENV === 'production' && process.env[BUSINESS_OPPORTUNITY_LIVE_SEND_ENV] !== 'true') {
    throw new BusinessOpportunitySendError(
      `Live opportunity outreach is disabled. Set ${BUSINESS_OPPORTUNITY_LIVE_SEND_ENV}=true after reviewing sender limits and approval policy.`,
      409
    );
  }
}

async function upsertLeadForOpportunity(opportunity: BusinessOpportunity, sentAt: string) {
  const existing = await db.leads.getByEmail(opportunity.publicly_listed_business_email);
  const journeyContext = buildOpportunityJourneyContext(opportunity, sentAt);
  const solutionOpportunities = normalizeSolutionOpportunities(opportunity);
  const expectedOutcomes = uniqueStrings(solutionOpportunities.flatMap((solution) => solution.benefits));
  const technicalApproach = uniqueStrings(solutionOpportunities.flatMap((solution) => solution.implementation_ideas));
  const leadData = {
    name: opportunity.company_name,
    email: opportunity.publicly_listed_business_email,
    company: opportunity.company_name,
    country: opportunity.country,
    industry: opportunity.industry,
    status: 'contacted',
    source: 'business_opportunity_agent',
    score: Math.max(1, Math.min(10, Math.round(opportunity.confidence_score / 10))),
    main_problem: opportunity.detected_gaps.join(', '),
    current_email_step: 1,
    last_email_sent_at: sentAt,
    journey_stage: journeyContext.journey_stage,
    next_action: journeyContext.next_action,
    next_agent: journeyContext.next_agent,
    last_agent: journeyContext.last_agent,
    human_review_required: journeyContext.human_review_required,
    journey_context: journeyContext,
    strategy: {
      business_summary: opportunity.business_summary,
      company_research_summary: journeyContext.company_research_summary,
      source_website: opportunity.website,
      key_problems: opportunity.detected_gaps,
      recommended_services: journeyContext.recommended_services,
      recommended_systems: uniqueStrings(solutionOpportunities.map((solution) => solution.service)),
      solution_opportunities: solutionOpportunities,
      technical_approach: technicalApproach.length ? technicalApproach : [opportunity.recommended_solution],
      expected_outcomes: expectedOutcomes.length ? expectedOutcomes : ['Qualified reply or meeting from proposal-style outreach'],
      implementation_phases: ['Business review', 'Best-fit AI solution map', 'Approved outreach', 'Reply handoff'],
      success_metrics: ['Reply rate', 'meeting booked', 'qualified opportunity created', 'solution fit confirmed'],
      timeline: 'Initial audit first',
      estimated_investment: 'To be scoped after discovery',
      journey_context: journeyContext,
      journey_stage: journeyContext.journey_stage,
      next_action: journeyContext.next_action,
      next_agent: journeyContext.next_agent,
      last_agent: journeyContext.last_agent,
      human_review_required: journeyContext.human_review_required,
    },
  };

  if (existing) {
    return await db.leads.update(existing.id, leadData) || existing;
  }

  return db.leads.create(leadData);
}

async function sendOpportunityEmail(opportunity: BusinessOpportunity) {
  const email = buildOpportunityEmail(opportunity);

  const result = await sendBusinessOpportunityMessage({
    to: opportunity.proposal_outreach.to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  });

  return {
    ...result,
    renderedEmail: email,
  };
}

async function sendBusinessOpportunityMessage(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<BusinessOpportunityMessageResult> {
  const brevoFrom = process.env.BREVO_SENDER_EMAIL || process.env.OUTBOUND_EMAIL_FROM || 'exilencegroup@gmail.com';
  const resendFrom = process.env.RESEND_FROM_EMAIL || process.env.OUTBOUND_EMAIL_FROM || process.env.EMAIL_FROM || 'noreply@exilence.tech';
  const genericFrom = process.env.OUTBOUND_EMAIL_FROM || process.env.EMAIL_FROM || resendFrom;
  const replyTo = process.env.OUTBOUND_REPLY_TO || process.env.EMAIL_REPLY_TO || genericFrom;
  const providerErrors: string[] = [];
  const hasConfiguredProvider = Boolean(
    process.env.BREVO_API_KEY ||
    process.env.BREVO_SMTP_KEY ||
    process.env.RESEND_API_KEY ||
    process.env.EMAIL_API_KEY
  );

  if (process.env.BREVO_API_KEY) {
    const result = await sendViaBrevo({
      to: input.to,
      from: brevoFrom,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo,
    });

    if (result.success) return { ...result, provider: 'brevo' };
    providerErrors.push(`Brevo: ${result.error || 'unknown error'}`);
  }

  if (process.env.BREVO_SMTP_KEY) {
    const result = await sendViaBrevoSmtp({
      to: input.to,
      from: brevoFrom,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo,
    });

    if (result.success) return { ...result, provider: 'brevo_smtp' };
    providerErrors.push(`Brevo SMTP: ${result.error || 'unknown error'}`);
  }

  if (process.env.RESEND_API_KEY) {
    const result = await sendViaResend({
      to: input.to,
      from: resendFrom,
      subject: input.subject,
      text: input.text,
      html: input.html,
      replyTo,
    });

    if (result.success) return { ...result, provider: 'resend' };
    providerErrors.push(`Resend: ${result.error || 'unknown error'}`);
  }

  if (process.env.EMAIL_API_KEY) {
    const result = await sendViaEmailService({
      to: input.to,
      subject: input.subject,
      body: input.html,
      from: genericFrom,
      fromName: 'Exilence',
      html: true,
    });

    if (result.success) return { ...result, provider: 'email_service' };
    providerErrors.push(`Email service: ${result.error || 'unknown error'}`);
  }

  if (process.env.NODE_ENV !== 'production' && !hasConfiguredProvider) {
    return {
      success: true,
      messageId: `mock-business-opportunity-${Date.now()}`,
      provider: DEFAULT_OUTREACH_PROVIDER,
    };
  }

  return {
    success: false,
    error: providerErrors.length
      ? `All configured email providers failed. ${providerErrors.join(' | ')}`
      : 'No email provider is configured for live opportunity outreach',
  };
}

async function scheduleBusinessOpportunityFollowUp(
  lead: Lead,
  opportunity: BusinessOpportunity,
  sentAt: string
) {
  const delayHours = resolvePositiveNumber(
    process.env.BUSINESS_OPPORTUNITY_FOLLOWUP_DELAY_HOURS,
    DEFAULT_BUSINESS_OPPORTUNITY_FOLLOWUP_DELAY_HOURS
  );
  const dueAt = new Date(Date.now() + delayHours * 60 * 60 * 1000).toISOString();
  const outreachVariant = opportunity.proposal_outreach.outreach_variant || buildOpportunityVariant(opportunity, 1);
  const engagementState = normalizeEngagementState({
    opened: false,
    clicked: false,
    replied: false,
    state: 'no_open',
    first_sent_at: sentAt,
  });
  const followUpStyle = chooseFollowUpStyle(engagementState);
  const followUpPayload = {
    source: OPPORTUNITY_AGENT,
    opportunity_id: opportunity.opportunity_id,
    source_run_id: opportunity.source_run_id,
    first_sent_at: sentAt,
    sequence_step: 2,
    outreach_variant: outreachVariant,
    variant_id: (outreachVariant as any).id,
    engagement_state: engagementState,
    follow_up_style: followUpStyle,
    company_name: opportunity.company_name,
    website: opportunity.website,
    recommended_service: opportunity.recommended_service,
    recommended_solution: opportunity.recommended_solution,
    detected_gaps: opportunity.detected_gaps,
    solution_opportunities: opportunity.solution_opportunities,
    cta: opportunity.proposal_outreach.cta,
  };

  try {
    const pendingTasks = await db.followUpTasks.list({
      leadId: lead.id,
      status: 'pending',
      limit: 1000,
    });
    const existing = pendingTasks.find((task) =>
      task.type === BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE &&
      task.payload?.opportunity_id === opportunity.opportunity_id
    );

    if (existing) return existing;

    const followUpTask = await db.followUpTasks.create({
      lead_id: lead.id,
      type: BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE,
      status: 'pending',
      due_at: dueAt,
      reason: 'Business opportunity first outreach sent; follow up if there is no reply',
      payload: followUpPayload,
    });

    await logBusinessOpportunityFollowUpScheduled(lead, followUpTask, opportunity, dueAt, delayHours);
    return followUpTask;
  } catch (error) {
    console.error('Business opportunity follow-up table unavailable; using agent task fallback:', error);
  }

  const existingAgentTasks = await db.agentTasks.list({
    agentName: 'business_opportunity_followup_agent',
    entityType: BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE,
    entityId: opportunity.opportunity_id,
    status: 'pending',
    limit: 1,
  });
  const existingAgentTask = existingAgentTasks[0];

  if (existingAgentTask?.output?.follow_up_task) {
    return existingAgentTask.output.follow_up_task as FollowUpTask;
  }

  const fallbackTask = {
    id: `agent-followup-${opportunity.opportunity_id}`,
    lead_id: lead.id,
    type: BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE,
    status: 'pending',
    due_at: dueAt,
    reason: 'Business opportunity first outreach sent; follow up if there is no reply',
    payload: followUpPayload,
    attempts: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as FollowUpTask;

  const agentTask = await db.agentTasks.create({
    agent_name: 'business_opportunity_followup_agent',
    entity_type: BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE,
    entity_id: opportunity.opportunity_id,
    lead_id: lead.id,
    status: 'pending',
    input: {
      source: OPPORTUNITY_AGENT,
      opportunity_id: opportunity.opportunity_id,
      due_at: dueAt,
    },
    output: {
      follow_up_task: fallbackTask,
      queue_fallback: 'agent_tasks',
    },
    confidence: 1,
    quality_score: 1,
    quality_flags: ['follow_up_tasks_table_unavailable_agent_task_fallback'],
    manager_decision: 'scheduled_followup_via_agent_task_fallback',
    requires_human_approval: false,
  });
  const fallbackWithAgentId = {
    ...fallbackTask,
    id: agentTask.id,
    payload: {
      ...fallbackTask.payload,
      _agent_task_id: agentTask.id,
      _queue_fallback: 'agent_tasks',
    },
  } as FollowUpTask;

  await logBusinessOpportunityFollowUpScheduled(lead, fallbackWithAgentId, opportunity, dueAt, delayHours);
  return fallbackWithAgentId;
}

async function logBusinessOpportunityFollowUpScheduled(
  lead: Lead,
  followUpTask: FollowUpTask,
  opportunity: BusinessOpportunity,
  dueAt: string,
  delayHours: number
) {
  try {
    await db.activityLog.logLeadEvent(lead.id, 'business_opportunity_follow_up_scheduled', {
      task_id: followUpTask.id,
      opportunity_id: opportunity.opportunity_id,
      due_at: dueAt,
      delay_hours: delayHours,
    });
  } catch (error) {
    console.error('Business opportunity follow-up schedule log failed:', error);
  }
}

function buildOpportunityVariant(opportunity: BusinessOpportunity, sequenceStep: number): OutreachVariantPolicy {
  return buildDefaultOutreachVariant({
    agentName: OPPORTUNITY_AGENT,
    industry: opportunity.industry,
    country: opportunity.country,
    service: opportunity.recommended_service,
    campaign: opportunity.source_run_id,
    sequenceStep,
  });
}

function buildOpportunityVariantFromFollowUp(
  lead: Lead,
  payload: Record<string, any>,
  sequenceStep: number
): OutreachVariantPolicy {
  return buildDefaultOutreachVariant({
    agentName: OPPORTUNITY_AGENT,
    industry: lead.industry,
    country: lead.country,
    service: payload.recommended_service || firstValue(lead.strategy?.recommended_systems),
    campaign: payload.source_run_id,
    sequenceStep,
  });
}

function normalizeEngagementState(state?: Record<string, any>, lastReplyAt?: string | null) {
  const replied = Boolean(state?.replied || lastReplyAt);
  const clicked = Boolean(state?.clicked || state?.state === 'clicked_no_reply');
  const opened = Boolean(clicked || state?.opened || state?.state === 'opened_no_reply');
  const firstSentAt = state?.first_sent_at || state?.sent_at;
  const daysSinceSent = firstSentAt
    ? Math.max(0, Math.floor((Date.now() - new Date(firstSentAt).getTime()) / (1000 * 60 * 60 * 24)))
    : undefined;

  return {
    ...state,
    opened,
    clicked,
    replied,
    last_reply_at: lastReplyAt || state?.last_reply_at || null,
    daysSinceSent,
    state: replied
      ? 'replied'
      : clicked
        ? 'clicked_no_reply'
        : opened
          ? 'opened_no_reply'
          : 'no_open',
  };
}

async function createOrGetOutreachVariant(variant: Record<string, any>) {
  const performanceDb = db as OutreachPerformanceDb;
  if (!performanceDb.outreachVariants?.createOrGet) return null;
  return callCreateOrGetOutreachVariant(performanceDb as ReadyOutreachPerformanceDb, variant);
}

function callCreateOrGetOutreachVariant(db: ReadyOutreachPerformanceDb, variant: Record<string, any>) {
  return db.outreachVariants.createOrGet(variant);
}

async function recordOutboundSentEvent(input: {
  outboundEmailId?: string;
  emailLogId?: string;
  leadId?: string;
  variantId?: string;
  agentTaskId?: string;
  provider?: string;
  providerMessageId?: string;
  sentAt: string;
  metadata?: Record<string, any>;
}) {
  const performanceDb = db as OutreachPerformanceDb;
  if (!performanceDb.outboundEmailEvents?.recordEvent) return null;

  return callRecordOutboundEmailEvent(performanceDb as ReadyOutreachPerformanceDb, {
    outbound_email_id: input.outboundEmailId,
    email_log_id: input.emailLogId,
    lead_id: input.leadId,
    variant_id: input.variantId,
    agent_task_id: input.agentTaskId,
    provider: input.provider || DEFAULT_OUTREACH_PROVIDER,
    provider_message_id: input.providerMessageId,
    event_type: 'sent',
    event_time: input.sentAt,
    event_fingerprint: buildEventFingerprint({
      provider: input.provider || DEFAULT_OUTREACH_PROVIDER,
      providerMessageId: input.providerMessageId || input.outboundEmailId,
      eventType: 'sent',
      eventTime: input.sentAt,
    }),
    raw_payload: {
      ...(input.metadata || {}),
      sent_at: input.sentAt,
    },
  });
}

function callRecordOutboundEmailEvent(db: ReadyOutreachPerformanceDb, event: Record<string, any>) {
  return db.outboundEmailEvents.recordEvent(event);
}

export async function assertBusinessOpportunityFollowUpQueueReady() {
  try {
    await db.followUpTasks.list({ limit: 1 });
    return;
  } catch (error) {
    try {
      await db.agentTasks.list({ entityType: BUSINESS_OPPORTUNITY_FOLLOWUP_TYPE, limit: 1 });
      return;
    } catch {
      const message = error instanceof Error ? error.message : 'Unknown follow-up queue error';
      throw new BusinessOpportunitySendError(
        `follow_up_queue_unavailable: Outreach was not sent because no follow-up queue is available. ${message}`,
        503
      );
    }
  }
}

function buildBusinessOpportunityFollowUpMessage(lead: Lead, payload: Record<string, any>) {
  const company = lead.company || lead.name || 'your team';
  const service = String(payload.recommended_service || firstValue(lead.strategy?.recommended_systems) || 'AI growth system');
  const solution = String(payload.recommended_solution || firstValue(lead.strategy?.technical_approach) || 'a short AI growth audit');
  const benefits = Array.isArray(payload.solution_opportunities)
    ? uniqueStrings(payload.solution_opportunities.flatMap((solutionOpportunity: any) => solutionOpportunity?.benefits || []))
    : uniqueStrings(lead.strategy?.expected_outcomes || []);
  const cta = String(payload.cta || 'Request AI Growth Audit');
  const subject = `Quick follow-up for ${company}`;
  const text = [
    `Hi ${company} team,`,
    '',
    `Just following up on the AI growth opportunity note I sent around ${service}.`,
    '',
    `The practical first step I still think makes sense: ${solution}`,
    '',
    'Why it could be useful:',
    ...(benefits.length ? benefits.slice(0, 4).map((benefit) => `- ${benefit}`) : [
      '- Clarify the best first AI solution',
      '- Reduce repeated manual work',
      '- Create a clearer qualified-reply path',
    ]),
    '',
    'If it is not relevant right now, no worries. If it is useful, I can keep the first step light and send a short audit view first.',
    '',
    cta,
    '',
    'Best,',
    'Exilence',
  ].join('\n');
  const html = buildBusinessOpportunityFollowUpHtml({
    company,
    service,
    solution,
    benefits,
    cta,
    subject,
  });

  return { subject, text, html };
}

function buildBusinessOpportunityFollowUpHtml(input: {
  company: string;
  service: string;
  solution: string;
  benefits: string[];
  cta: string;
  subject: string;
}) {
  const benefits = input.benefits.length ? input.benefits.slice(0, 4) : [
    'Clarify the best first AI solution',
    'Reduce repeated manual work',
    'Create a clearer qualified-reply path',
  ];

  return buildBrandedEmail({
    subject: input.subject,
    title: `Quick follow-up for ${input.company}`,
    preheader: `A short follow-up on ${input.service} for ${input.company}.`,
    eyebrow: 'AI growth opportunity',
    recipientName: `${input.company} team`,
    bodyHtml: `
      <p>Just following up on the AI growth opportunity note I sent around <strong>${escapeHtml(input.service)}</strong>.</p>
      <div class="panel">
        <div class="section-label">Practical first step</div>
        <p>${escapeHtml(input.solution)}</p>
      </div>
      <div class="section-label">Why it could be useful</div>
      ${renderBenefits(benefits)}
      <p>If it is not relevant right now, no worries. If it is useful, I can keep the first step light and send a short audit view first.</p>
    `,
    cta: {
      label: input.cta,
      url: `${appBaseUrl().replace(/\/$/, '')}/contact`,
    },
    footerNote: 'You are receiving this because Exilence identified a public business opportunity that may be relevant to your team.',
  }).html;
}

function resolvePositiveNumber(value: unknown, fallback: number) {
  const numberValue = Number(value ?? fallback);
  if (!Number.isFinite(numberValue) || numberValue <= 0) return fallback;
  return Math.floor(numberValue);
}

function firstValue(values?: unknown) {
  return Array.isArray(values) && values.length ? String(values[0]) : '';
}

export function buildOpportunityEmail(opportunity: BusinessOpportunity): BrandedEmailOutput {
  const solutions = normalizeSolutionOpportunities(opportunity);
  const primary = solutions[0];
  const benefits = uniqueStrings(solutions.flatMap((solution) => solution.benefits)).slice(0, 6);
  const ctas = buildBusinessOpportunityEmailCtas(opportunity);
  const preview = primary
    ? `${primary.title} for ${opportunity.company_name}`
    : `AI growth opportunity for ${opportunity.company_name}`;

  return buildBrandedEmail({
    subject: opportunity.proposal_outreach.subject,
    title: `AI growth opportunities for ${opportunity.company_name}`,
    preheader: preview,
    eyebrow: 'Business opportunity review',
    recipientName: `${opportunity.company_name} team`,
    bodyHtml: `
      <p>I reviewed your public business presence and see a bigger opportunity than a normal website refresh or simple automation: an AI-assisted sales and discovery system that helps customers understand the offer, get answers faster, and move closer to buying.</p>

      <div class="panel">
        <div class="section-label">Best-fit opportunity</div>
        <h2>${escapeHtml(primary?.title || opportunity.recommended_service)}</h2>
        <p class="muted-note"><strong>Best-fit Exilence service:</strong> ${escapeHtml(opportunity.recommended_service)}</p>
        <p>${escapeHtml(primary?.rationale || opportunity.service_fit_reason)}</p>
      </div>

      <div class="section-label">Potential AI solutions</div>
      ${renderSolutionCards(solutions)}

      <div class="divider"></div>
      <div class="section-label">Potential benefits</div>
      ${renderBenefits(benefits)}

      <div class="panel">
        <p><strong>Practical first step:</strong> ${escapeHtml(opportunity.recommended_solution)}</p>
        <p class="muted-note">This is intentionally lightweight and based only on public business information. The first audit would confirm what is useful, what should stay manual, and which agent should be built first.</p>
      </div>
    `,
    cta: ctas.primary,
    secondaryCta: ctas.secondary,
    footerNote: 'Exilence builds AI websites, automated sales agents, automated marketing agents, autonomous agent systems, and decision intelligence systems.',
  });
}

export function buildOpportunityEmailHtml(opportunity: BusinessOpportunity) {
  return buildOpportunityEmail(opportunity).html;
}

export function buildBusinessOpportunityQualityInput(
  opportunity: BusinessOpportunity,
  renderedEmail: BrandedEmailOutput = buildOpportunityEmail(opportunity),
  ctas: { primary: BrandedEmailCta; secondary: BrandedEmailCta } = buildBusinessOpportunityEmailCtas(opportunity)
) {
  return {
    ...opportunity,
    proposal_outreach: {
      ...opportunity.proposal_outreach,
      body: renderedEmail.text,
      cta: `${ctas.primary.label} | ${ctas.secondary.label}`,
    },
  };
}

export function buildBusinessOpportunityEmailCtas(opportunity: BusinessOpportunity): {
  primary: BrandedEmailCta;
  secondary: BrandedEmailCta;
} {
  return {
    primary: {
      label: 'Book a Strategy Call',
      url: strategyCallBookingUrl(),
    },
    secondary: buildExploreServiceCta(opportunity),
  };
}

function strategyCallBookingUrl() {
  const configured = normalizeExternalCtaUrl(
    process.env.NEXT_PUBLIC_CALENDLY_URL ||
    process.env.CALENDLY_URL
  );
  return configured || `${appBaseUrl().replace(/\/$/, '')}/meet`;
}

function buildExploreServiceCta(opportunity: BusinessOpportunity): BrandedEmailCta {
  const serviceText = [
    opportunity.recommended_service,
    opportunity.service_fit_reason,
    opportunity.recommended_solution,
    ...normalizeSolutionOpportunities(opportunity).flatMap((solution) => [
      solution.service,
      solution.title,
      solution.rationale,
    ]),
  ].join(' ').toLowerCase();
  const matched = SERVICE_EXPLORE_CTA_RULES.find((rule) => rule.matches.some((term) => serviceText.includes(term)));
  const cta = matched || SERVICE_EXPLORE_CTA_RULES[SERVICE_EXPLORE_CTA_RULES.length - 1];

  return {
    label: cta.label,
    url: `${appBaseUrl().replace(/\/$/, '')}${cta.path}`,
  };
}

const SERVICE_EXPLORE_CTA_RULES = [
  {
    matches: ['sales', 'support', 'agent', 'appointment', 'qualification', 'crm'],
    label: 'Explore AI Sales Agents',
    path: '/services/ai-sales-support-operations-agents',
  },
  {
    matches: ['growth', 'marketing', 'revenue', 'campaign', 'conversion', 'retention'],
    label: 'Explore Growth Systems',
    path: '/services/ai-marketing-revenue-growth-systems',
  },
  {
    matches: ['automation', 'workflow', 'operations', 'process', 'manual work'],
    label: 'Explore AI Automation',
    path: '/services/ai-automation-workflow-systems',
  },
  {
    matches: ['analytics', 'decision', 'dashboard', 'reporting', 'forecast'],
    label: 'Explore Decision Systems',
    path: '/services/ai-analytics-decision-systems',
  },
  {
    matches: ['product', 'website', 'app', 'portal', 'ecommerce'],
    label: 'Explore AI Product Builds',
    path: '/services/ai-product-website-app-development',
  },
  {
    matches: ['strategy', 'roadmap', 'implementation', 'audit'],
    label: 'Explore AI Strategy',
    path: '/services/ai-strategy-implementation-roadmap',
  },
];

function normalizeExternalCtaUrl(value?: string) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    const url = new URL(candidate);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== 'https:') return '';
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.endsWith('.vercel.app') ||
      host === 'vercel.app' ||
      host === 'exilence.app' ||
      host.endsWith('.exilence.app')
    ) {
      return '';
    }
    return url.href;
  } catch {
    return '';
  }
}

function normalizeSolutionOpportunities(opportunity: BusinessOpportunity) {
  const solutions = Array.isArray(opportunity.solution_opportunities)
    ? opportunity.solution_opportunities
    : [];

  if (solutions.length) return solutions;

  return [{
    title: opportunity.recommended_service || 'AI opportunity audit',
    service: opportunity.recommended_service || 'Autonomous Agent Systems',
    priority: 'primary' as const,
    score: Math.max(1, Math.min(100, opportunity.confidence_score || 75)),
    rationale: opportunity.service_fit_reason || 'The business may have repeatable work that can be improved with a focused AI system.',
    benefits: [
      'Clarify the best first automation opportunity',
      'Reduce repeated manual work',
      'Create a safer handoff between AI and humans',
    ],
    implementation_ideas: [
      opportunity.recommended_solution || 'Start with a short audit, then build the first useful agent.',
    ],
  }];
}

function renderSolutionCards(solutions: ReturnType<typeof normalizeSolutionOpportunities>) {
  return solutions.slice(0, 4).map((solution) => `
    <div class="content-card">
      <div class="meta-line">${escapeHtml(solution.priority)} - ${escapeHtml(solution.service)} - ${solution.score}/100</div>
      <h3>${escapeHtml(solution.title)}</h3>
      <p>${escapeHtml(solution.implementation_ideas[0] || solution.rationale)}</p>
      <ul>
        ${solution.benefits.slice(0, 2).map((benefit) => `<li>${escapeHtml(benefit)}</li>`).join('')}
      </ul>
    </div>
  `).join('');
}

function renderBenefits(benefits: string[]) {
  const items = benefits.length ? benefits : [
    'Clarify the best first AI solution',
    'Reduce manual follow-up',
    'Create a qualified reply path',
  ];

  return `<ul>
    ${items.map((benefit) => `<li>${escapeHtml(benefit)}</li>`).join('')}
  </ul>`;
}

function uniqueStrings(values: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const normalized = value.trim();
    const key = normalized.toLowerCase();
    if (!normalized || seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }

  return result;
}
