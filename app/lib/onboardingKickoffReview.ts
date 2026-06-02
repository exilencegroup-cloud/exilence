import type { Contract, Lead } from './database';
import { db } from './database';
import { sendEmail } from './emailService';
import { buildImplementationChecklist, resolveImplementationOwner } from './onboardingDeliveryOps';
import { buildBrandedEmail, escapeHtml } from './brandSystem';
import { recordOnboardingChecklistGeneration } from './agentOrchestrator';

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;

export interface KickoffPlanDraft {
  subject: string;
  body: string;
}

export interface KickoffPlanRevisionResult {
  contract: Contract;
  lead: Lead;
  draft: KickoffPlanDraft;
  recipients: string[];
  changeSummary: string;
}

export function buildKickoffApprovalCommands(contractId: string) {
  return {
    approve: `/approve-kickoff ${contractId}`,
    reject: `/reject-kickoff ${contractId} Needs kickoff edits`,
  };
}

function dedupeEmails(emails: string[]) {
  const unique = new Set<string>();
  for (const email of emails) {
    const normalized = email.trim().toLowerCase();
    if (normalized) unique.add(normalized);
  }
  return Array.from(unique);
}

export function buildKickoffPlanRecipients(lead: Lead, stakeholderEmails: string[] = []) {
  return dedupeEmails([lead.email, ...stakeholderEmails]);
}

function extractEmailsFromText(value: string) {
  return dedupeEmails(value.match(EMAIL_PATTERN) || []);
}

export function buildKickoffStakeholderEmail(contract: Contract, lead: Lead, adminNotes?: string): KickoffPlanDraft {
  const summary =
    contract.onboarding_handoff_summary ||
    'We have the implementation handoff details and are ready to move into kickoff planning.';
  const additionalNotes = adminNotes || contract.kickoff_plan_admin_notes;
  const email = buildBrandedEmail({
    subject: `Exilence kickoff plan for ${lead.company || lead.name}`,
    title: 'Implementation kickoff plan',
    eyebrow: 'Customer handoff',
    preheader: 'The onboarding handoff is complete and kickoff planning is ready.',
    recipientName: `${lead.name} and team`,
    bodyHtml: `
      <p>Thanks for sharing the onboarding details. We are ready to move into implementation kickoff.</p>
      <div class="panel">
        <p><strong>Handoff recap:</strong> ${escapeHtml(summary)}</p>
      </div>
      <p>Here is the kickoff plan from our side:</p>
      <ul>
        <li>Confirm the implementation owner, stakeholders, and working cadence</li>
        <li>Validate access and environment readiness before build work starts</li>
        <li>Lock the kickoff agenda, success metrics, timeline, and delivery checkpoints</li>
      </ul>
      ${additionalNotes ? `<div class="panel"><p><strong>Additional notes:</strong> ${escapeHtml(additionalNotes)}</p></div>` : ''}
      <p>Reply-all if anything should change before we schedule the kickoff working session.</p>
    `,
    footerNote: 'Sent after Exilence approval of the customer handoff and kickoff plan.',
  });

  return {
    subject: email.subject,
    body: email.html,
  };
}

export function buildKickoffPlanDraft(contract: Contract, lead: Lead, adminNotes?: string): KickoffPlanDraft {
  if (contract.kickoff_plan_draft_subject && contract.kickoff_plan_draft_body) {
    return {
      subject: contract.kickoff_plan_draft_subject,
      body: contract.kickoff_plan_draft_body,
    };
  }

  return buildKickoffStakeholderEmail(contract, lead, adminNotes);
}

function hasBrandEmailShell(body: string) {
  return body.includes('class="shell"') && body.includes('EXILENCE');
}

function buildKickoffDeliveryEmail(draft: KickoffPlanDraft, lead: Lead) {
  if (hasBrandEmailShell(draft.body)) {
    return draft;
  }

  const email = buildBrandedEmail({
    subject: draft.subject,
    title: 'Implementation kickoff plan',
    eyebrow: 'Customer handoff',
    recipientName: `${lead.name} and team`,
    bodyHtml: draft.body,
    footerNote: 'Sent after Exilence approval of the customer handoff and kickoff plan.',
  });

  return {
    subject: email.subject,
    body: email.html,
  };
}

function stripHtml(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/div>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+\n/g, '\n')
    .replace(/\n\s+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 3).trimEnd()}...`;
}

function insertRevisionInstruction(body: string, instruction: string) {
  const note = `<p><strong>Revision focus:</strong> ${instruction}</p>`;
  const marker = '<p>Reply-all if anything should change before we schedule the kickoff working session.</p>';

  if (body.includes(marker)) {
    return body.replace(marker, `${note}${marker}`);
  }

  return `${body}\n${note}`;
}

function fallbackKickoffRevisionDraft(input: {
  currentDraft: KickoffPlanDraft;
  instruction: string;
}) {
  const { currentDraft, instruction } = input;
  return {
    subject: currentDraft.subject,
    body: insertRevisionInstruction(currentDraft.body, instruction),
    changeSummary: `Applied requested changes: ${truncate(instruction, 140)}`,
    recipientEmails: extractEmailsFromText(instruction),
  };
}

async function generateKickoffRevisionDraft(input: {
  contract: Contract;
  lead: Lead;
  currentDraft: KickoffPlanDraft;
  instruction: string;
}) {
  const { contract, lead, currentDraft, instruction } = input;
  const openaiKey = process.env.OPENAI_API_KEY;
  if (!openaiKey) {
    return fallbackKickoffRevisionDraft({ currentDraft, instruction });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You revise stakeholder-facing kickoff emails for Exilence.

Return JSON only in this format:
{
  "subject": "updated subject",
  "body": "<html email body>",
  "changeSummary": "one sentence summary of what changed"
}

Rules:
- Keep the tone professional and concise.
- Preserve HTML paragraphs and list formatting.
- Apply the requested changes directly to the draft, not as commentary about the draft.
- Do not invent new stakeholders or email addresses.
- If the instruction mentions a stakeholder without an email address, adjust the copy but do not add them to recipients.
- Keep the message approval-ready.`,
          },
          {
            role: 'user',
            content: `Lead name: ${lead.name}
Lead company: ${lead.company || 'N/A'}
Current recipients: ${(contract.kickoff_plan_recipient_emails || [lead.email]).join(', ')}
Onboarding summary: ${contract.onboarding_handoff_summary || 'N/A'}

Current subject:
${currentDraft.subject}

Current body:
${currentDraft.body}

Requested changes:
${instruction}`,
          },
        ],
        temperature: 0.2,
        max_tokens: 1200,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON in revision response');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    if (!parsed.subject || !parsed.body) {
      throw new Error('Incomplete revision response');
    }

    return {
      subject: String(parsed.subject),
      body: String(parsed.body),
      changeSummary: String(parsed.changeSummary || `Applied requested changes: ${truncate(instruction, 140)}`),
      recipientEmails: extractEmailsFromText(instruction),
    };
  } catch (error) {
    console.error('Kickoff plan revision fallback:', error);
    return fallbackKickoffRevisionDraft({ currentDraft, instruction });
  }
}

export function buildKickoffReviewPreview(contract: Contract, lead: Lead, adminNotes?: string) {
  const recipients = buildKickoffPlanRecipients(lead, contract.kickoff_plan_recipient_emails || []);
  const email = buildKickoffDeliveryEmail(buildKickoffPlanDraft(contract, lead, adminNotes), lead);
  const bodyPreview = truncate(stripHtml(email.body), 360);

  return {
    subject: email.subject,
    recipients,
    recipientsLabel: recipients.join(', '),
    summary: contract.onboarding_handoff_summary || 'Implementation handoff complete',
    bodyPreview,
    revisionNotes: contract.kickoff_plan_revision_notes,
    changeSummary: contract.kickoff_plan_change_summary,
  };
}

export async function reviseKickoffPlanForApproval(input: {
  contractId: string;
  instruction: string;
  requestedBy: string;
  requesterEmail?: string | null;
  skipNotification?: boolean;
}) {
  const { contractId, instruction, requestedBy, requesterEmail, skipNotification } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) throw new Error('Contract not found');
  if (!['pending_approval', 'revision_requested', 'rejected'].includes(contract.kickoff_plan_status || '')) {
    throw new Error('Kickoff plan is not ready for revision');
  }

  const lead = contract.lead_id ? await db.leads.getById(contract.lead_id) : null;
  if (!lead) throw new Error('Lead not found');

  const currentDraft = buildKickoffPlanDraft(contract, lead);
  const revision = await generateKickoffRevisionDraft({
    contract,
    lead,
    currentDraft,
    instruction,
  });
  const recipients = buildKickoffPlanRecipients(lead, [
    ...(contract.kickoff_plan_recipient_emails || []),
    ...revision.recipientEmails,
  ]);
  const timestamp = new Date().toISOString();
  const updatedContract = await db.contracts.update(contractId, {
    kickoff_plan_status: 'pending_approval',
    kickoff_plan_requested_at: timestamp,
    kickoff_plan_revision_requested_at: timestamp,
    kickoff_plan_revision_notes: instruction,
    kickoff_plan_revision_version: Number(contract.kickoff_plan_revision_version || 0) + 1,
    kickoff_plan_change_summary: revision.changeSummary,
    kickoff_plan_draft_subject: revision.subject,
    kickoff_plan_draft_body: revision.body,
    kickoff_plan_recipient_emails: recipients,
    kickoff_plan_last_error: undefined,
  });

  await db.activityLog.logLeadEvent(lead.id, 'kickoff_plan_revised', {
    contract_id: contract.id,
    requested_by: requestedBy,
    requester_email: requesterEmail,
    instruction,
    change_summary: revision.changeSummary,
    recipients,
  });

  await db.analyticsEvents.create({
    event_name: 'kickoff_plan_revised',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      contract_id: contract.id,
      requested_by: requestedBy,
      change_summary: revision.changeSummary,
      recipients,
    },
  });

  if (!skipNotification) {
    const { notifyKickoffPlanPendingApproval } = await import('./discordBotService');
    await notifyKickoffPlanPendingApproval(lead.id, {
      contractId: contract.id,
      quoteId: contract.quote_id,
      recipients,
      summary: contract.onboarding_handoff_summary,
      revisionNotes: instruction,
      changeSummary: revision.changeSummary,
    });
  }

  return {
    contract: updatedContract || contract,
    lead,
    draft: {
      subject: revision.subject,
      body: revision.body,
    },
    recipients,
    changeSummary: revision.changeSummary,
  } satisfies KickoffPlanRevisionResult;
}

export async function approveKickoffPlanForDelivery(input: {
  contractId: string;
  approvedBy: string;
  approverEmail?: string | null;
  adminNotes?: string;
}) {
  const { contractId, approvedBy, approverEmail, adminNotes } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) throw new Error('Contract not found');
  if (contract.kickoff_plan_status !== 'pending_approval') {
    throw new Error('Kickoff plan is not pending approval');
  }

  const lead = contract.lead_id ? await db.leads.getById(contract.lead_id) : null;
  if (!lead) throw new Error('Lead not found');

  const recipients = buildKickoffPlanRecipients(lead, contract.kickoff_plan_recipient_emails || []);
  const email = buildKickoffPlanDraft(contract, lead, adminNotes);
  const result = await sendEmail({
    to: recipients,
    subject: email.subject,
    body: email.body,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      contract_id: contract.id,
      event: 'kickoff_plan_sent',
    },
  });

  const timestamp = new Date().toISOString();
  const deliveryOwner = resolveImplementationOwner({ approvedBy, approverEmail });
  const implementationChecklist =
    contract.implementation_checklist && contract.implementation_checklist.length > 0
      ? contract.implementation_checklist
      : buildImplementationChecklist({
          contract,
          lead,
          owner: deliveryOwner,
          createdAt: timestamp,
        });
  const updatedContract = await db.contracts.update(contractId, {
    kickoff_plan_status: result.success ? 'sent' : 'approved',
    kickoff_plan_approved_at: timestamp,
    kickoff_plan_approved_by: approvedBy,
    kickoff_plan_sent_at: result.success ? timestamp : undefined,
    kickoff_plan_admin_notes: adminNotes || contract.kickoff_plan_admin_notes,
    kickoff_plan_last_error: result.success ? undefined : result.error,
    kickoff_plan_recipient_emails: recipients,
    implementation_owner_id: contract.implementation_owner_id || deliveryOwner.id,
    implementation_owner_name: contract.implementation_owner_name || deliveryOwner.name,
    implementation_owner_email: contract.implementation_owner_email || deliveryOwner.email || undefined,
    implementation_owner_assigned_at: contract.implementation_owner_assigned_at || timestamp,
    implementation_checklist: implementationChecklist,
    implementation_checklist_created_at: contract.implementation_checklist_created_at || timestamp,
    kickoff_meeting_status: contract.kickoff_meeting_status || 'pending_schedule',
    kickoff_meeting_requested_at: contract.kickoff_meeting_requested_at || timestamp,
    delivery_status: result.success ? 'kickoff_sent' : 'kickoff_delivery_failed',
    delivery_status_updated_at: timestamp,
  });

  await db.activityLog.logLeadEvent(lead.id, 'kickoff_plan_review_approved', {
    contract_id: contract.id,
    approved_by: approvedBy,
    approved_by_email: approverEmail,
    admin_notes: adminNotes,
    recipients,
    implementation_owner_id: deliveryOwner.id,
    implementation_owner_name: deliveryOwner.name,
    kickoff_meeting_status: contract.kickoff_meeting_status || 'pending_schedule',
    implementation_checklist_items: implementationChecklist.length,
    success: result.success,
    error: result.error,
  });

  await db.analyticsEvents.create({
    event_name: 'kickoff_plan_delivery',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      contract_id: contract.id,
      approved_by: approvedBy,
      recipients,
      success: result.success,
      error: result.error,
    },
  });

  await db.analyticsEvents.create({
    event_name: 'delivery_handoff_prepared',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      contract_id: contract.id,
      implementation_owner_id: deliveryOwner.id,
      implementation_owner_name: deliveryOwner.name,
      implementation_owner_email: deliveryOwner.email,
      implementation_checklist_items: implementationChecklist.length,
      kickoff_meeting_status: contract.kickoff_meeting_status || 'pending_schedule',
      delivery_status: result.success ? 'kickoff_sent' : 'kickoff_delivery_failed',
      success: result.success,
    },
  });

  try {
    await recordOnboardingChecklistGeneration({
      contract: updatedContract || contract,
      lead,
      owner: deliveryOwner,
      checklist: implementationChecklist,
      source: 'kickoff_plan_approval',
    });
  } catch (error) {
    console.error('Onboarding checklist agent task failed:', error);
  }

  return {
    contract: updatedContract || contract,
    lead,
    recipients,
    sendResult: result,
  };
}

export async function rejectKickoffPlanReview(input: {
  contractId: string;
  rejectedBy: string;
  rejectorEmail?: string | null;
  reason?: string;
  adminNotes?: string;
}) {
  const { contractId, rejectedBy, rejectorEmail, reason, adminNotes } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) throw new Error('Contract not found');
  if (contract.kickoff_plan_status !== 'pending_approval') {
    throw new Error('Kickoff plan is not pending approval');
  }

  const timestamp = new Date().toISOString();
  const updatedContract = await db.contracts.update(contractId, {
    kickoff_plan_status: 'revision_requested',
    kickoff_plan_rejected_at: timestamp,
    kickoff_plan_admin_notes: adminNotes || reason || contract.kickoff_plan_admin_notes,
  });

  if (contract.lead_id) {
    await db.activityLog.logLeadEvent(contract.lead_id, 'kickoff_plan_review_rejected', {
      contract_id: contract.id,
      rejected_by: rejectedBy,
      rejected_by_email: rejectorEmail,
      reason,
      admin_notes: adminNotes,
    });
  }

  return updatedContract;
}
