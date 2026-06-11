import { notifyContractSigned } from './discordBotService';
import { db, type Contract } from './database';
import { buildDocumentLink } from './documentTemplates';
import { sendEmail } from './emailService';
import { buildContractSigningDraft, buildPendingContractRecord } from './contractReview';
import { appBaseUrl as resolveAppBaseUrl, buildBrandedEmail } from './brandSystem';
import {
  buildImplementationChecklist,
  resolveProvisionalImplementationOwner,
  type DeliveryOwner,
} from './onboardingDeliveryOps';

function appBaseUrl() {
  return resolveAppBaseUrl();
}

function signingUrlFor(contractId: string) {
  return `${appBaseUrl()}/contact`;
}

function documentUrlFor(contractId: string) {
  return buildDocumentLink('contracts', contractId, 'html');
}

function contractPdfUrlFor(contractId: string) {
  return buildDocumentLink('contracts', contractId, 'pdf');
}

const CLOSED_CONTRACT_STATUSES = new Set(['signed', 'declined', 'cancelled', 'expired']);

type PendingContractOnboardingResult = {
  contractId: string;
  leadId?: string;
  status: 'sent' | 'failed' | 'skipped_duplicate' | 'skipped_missing_lead';
  message?: string;
};

type PendingContractOnboardingSummary = {
  success: boolean;
  source: string;
  reviewed: number;
  sent: number;
  failed: number;
  duplicatesSkipped: number;
  results: PendingContractOnboardingResult[];
};

function injectSigningLink(body: string, signingUrl: string) {
  const replacedBody = body.replace(
    /<a href="[^"]+">Review the agreement packet<\/a>/i,
    `<a href="${signingUrl}">Contact Exilence about your agreement</a>`
  );

  if (replacedBody.includes(signingUrl)) {
    return replacedBody;
  }

  const signingParagraph = `<p><a href="${signingUrl}">Contact Exilence about your agreement</a></p>`;
  const closingMarker = '<p>Best,<br>Exile<br>Exilence</p>';

  if (replacedBody.includes(closingMarker)) {
    return replacedBody.replace(closingMarker, `${signingParagraph}\n          ${closingMarker}`);
  }

  return `${replacedBody}\n${signingParagraph}`;
}

function hasBrandEmailShell(body: string) {
  return body.includes('class="shell"') && body.includes('EXILENCE');
}

function buildContractSigningSendEmail(input: {
  subject: string;
  body: string;
  leadName: string;
  signingUrl: string;
}) {
  const bodyWithSigningLink = injectSigningLink(input.body, input.signingUrl);
  if (hasBrandEmailShell(bodyWithSigningLink)) {
    return {
      subject: input.subject,
      body: bodyWithSigningLink,
    };
  }

  const email = buildBrandedEmail({
    subject: input.subject,
    title: 'Your agreement is ready for signature',
    eyebrow: 'Contract signing',
    preheader: 'Review and sign your Exilence agreement.',
    recipientName: input.leadName,
    bodyHtml: bodyWithSigningLink,
    cta: {
      label: 'Contact Exilence about your agreement',
      url: input.signingUrl,
    },
    footerNote: 'This agreement is sent only after internal Exilence approval.',
  });

  return {
    subject: email.subject,
    body: email.html,
  };
}

export function buildOnboardingStartedEmail(leadName: string) {
  return buildBrandedEmail({
    subject: 'Welcome to Exilence - onboarding has started',
    title: 'Onboarding has started',
    eyebrow: 'Customer onboarding',
    preheader: 'Your agreement is signed. Here is what happens next.',
    recipientName: leadName,
    bodyHtml: `
      <p>Your agreement is signed. Onboarding has started.</p>
      <p>Here is what happens next:</p>
      <ul>
        <li>We confirm the implementation owner and key stakeholders.</li>
        <li>We collect the required access, tools, and workflow context.</li>
        <li>We prepare the kickoff plan, success metrics, and delivery timeline.</li>
      </ul>
      <p>To keep things moving, please reply with:</p>
      <ul>
        <li>The best implementation contact and any stakeholders who should be included</li>
        <li>Any platform, tool, or access notes we should prepare for</li>
        <li>Any timing constraints we should account for before kickoff</li>
      </ul>
    `,
    footerNote: 'Sent automatically after the signed agreement starts onboarding.',
  });
}

function contractOnboardingTimestamp(contract: Contract) {
  const value = contract.signed_at || contract.onboarding_started_at || contract.updated_at || contract.created_at;
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function isPendingContractOnboarding(contract: Contract) {
  if (contract.status !== 'signed') return false;
  if (contract.onboarding_email_sent_at) return false;
  return !contract.onboarding_email_status || contract.onboarding_email_status === 'pending';
}

async function sendOnboardingStartedForContract(
  contract: Contract,
  options: { timestamp?: string; source: string }
): Promise<PendingContractOnboardingResult> {
  if (!contract.lead_id) {
    await db.contracts.update(contract.id, {
      onboarding_email_status: 'failed',
      delivery_status: 'missing_lead',
      delivery_status_updated_at: options.timestamp || new Date().toISOString(),
    });
    return {
      contractId: contract.id,
      status: 'skipped_missing_lead',
      message: 'Contract has no lead_id',
    };
  }

  const lead = await db.leads.getById(contract.lead_id);
  if (!lead) {
    await db.contracts.update(contract.id, {
      onboarding_email_status: 'failed',
      delivery_status: 'missing_lead',
      delivery_status_updated_at: options.timestamp || new Date().toISOString(),
    });
    return {
      contractId: contract.id,
      leadId: contract.lead_id,
      status: 'skipped_missing_lead',
      message: 'Lead not found',
    };
  }

  const timestamp = options.timestamp || new Date().toISOString();
  await db.leads.updateStatus(lead.id, 'customer');

  const email = buildOnboardingStartedEmail(lead.name);
  const result = await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.html,
    html: true,
    fromName: 'Exilence',
    metadata: {
      lead_id: lead.id,
      contract_id: contract.id,
      event: 'onboarding_started',
      source: options.source,
    },
  });

  await db.emailLogs.create({
    lead_id: lead.id,
    step_number: 0,
    subject: email.subject,
    body: email.html,
    status: result.success ? 'sent' : 'failed',
    sent_at: timestamp,
  });

  const readinessPatch = result.success
    ? buildOnboardingReadinessPatch(contract, lead, timestamp)
    : {};

  await db.contracts.update(contract.id, {
    onboarding_started_at: contract.onboarding_started_at || timestamp,
    onboarding_email_sent_at: result.success ? timestamp : undefined,
    onboarding_email_status: result.success ? 'sent' : 'failed',
    onboarding_handoff_status: contract.onboarding_handoff_status || 'pending',
    delivery_status: result.success ? 'onboarding_email_sent' : 'onboarding_email_failed',
    delivery_status_updated_at: timestamp,
    ...readinessPatch,
  });

  if (result.success) {
    const { scheduleOnboardingKickoffFollowUp } = await import('./salesFunnelAutomation');
    await scheduleOnboardingKickoffFollowUp(lead, {
      ...contract,
      status: 'signed',
      onboarding_started_at: contract.onboarding_started_at || timestamp,
    });
  }

  await db.analyticsEvents.create({
    event_name: 'onboarding_kickoff_email',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      contract_id: contract.id,
      quote_id: contract.quote_id,
      success: result.success,
      message_id: result.messageId,
      error: result.error,
      source: options.source,
    },
  });

  await db.activityLog.logLeadEvent(lead.id, 'onboarding_kickoff_email_sent', {
    contract_id: contract.id,
    quote_id: contract.quote_id,
    success: result.success,
    message_id: result.messageId,
    error: result.error,
    source: options.source,
  });

  return {
    contractId: contract.id,
    leadId: lead.id,
    status: result.success ? 'sent' : 'failed',
    message: result.success ? 'Onboarding email sent' : result.error || 'Onboarding email failed',
  };
}

function buildOnboardingReadinessPatch(contract: Contract, lead: Awaited<ReturnType<typeof db.leads.getById>>, timestamp: string) {
  if (!lead) return {};

  const owner = resolveContractImplementationOwner(contract);
  const patch: Partial<Contract> = {};

  if (!contract.implementation_owner_assigned_at) {
    patch.implementation_owner_id = owner.id;
    patch.implementation_owner_name = owner.name;
    patch.implementation_owner_email = owner.email || undefined;
    patch.implementation_owner_assigned_at = timestamp;
  }

  if (!Array.isArray(contract.implementation_checklist) || contract.implementation_checklist.length === 0) {
    patch.implementation_checklist = buildImplementationChecklist({
      contract,
      lead,
      owner,
      createdAt: timestamp,
    });
    patch.implementation_checklist_created_at = timestamp;
  }

  return patch;
}

function resolveContractImplementationOwner(contract: Contract): DeliveryOwner {
  if (contract.implementation_owner_id || contract.implementation_owner_name || contract.implementation_owner_email) {
    const fallbackOwner = resolveProvisionalImplementationOwner();
    return {
      id: contract.implementation_owner_id || fallbackOwner.id,
      name: contract.implementation_owner_name || fallbackOwner.name,
      email: contract.implementation_owner_email || fallbackOwner.email,
    };
  }

  return resolveProvisionalImplementationOwner();
}

export async function processPendingContractOnboarding(input: {
  limit?: number;
  source?: string;
} = {}): Promise<PendingContractOnboardingSummary> {
  const source = input.source || 'contract_onboarding_catchup';
  const limit = Math.max(1, Math.min(Number(input.limit || 10), 50));
  const contracts = (await db.contracts.getAll())
    .filter(isPendingContractOnboarding)
    .sort((a, b) => contractOnboardingTimestamp(b) - contractOnboardingTimestamp(a));
  const groups = new Map<string, Contract[]>();
  const results: PendingContractOnboardingResult[] = [];
  const timestamp = new Date().toISOString();

  for (const contract of contracts) {
    const key = contract.lead_id || `contract:${contract.id}`;
    groups.set(key, [...(groups.get(key) || []), contract]);
  }

  for (const group of groups.values()) {
    if (results.filter((result) => result.status === 'sent' || result.status === 'failed').length >= limit) {
      break;
    }

    const [contractToProcess, ...duplicates] = group;
    const result = await sendOnboardingStartedForContract(contractToProcess, { timestamp, source });
    results.push(result);

    for (const duplicate of duplicates) {
      await db.contracts.update(duplicate.id, {
        onboarding_email_status: 'skipped_duplicate',
        onboarding_handoff_status: 'superseded',
        delivery_status: 'superseded',
        delivery_status_updated_at: timestamp,
      });
      results.push({
        contractId: duplicate.id,
        leadId: duplicate.lead_id,
        status: 'skipped_duplicate',
        message: `Superseded by contract ${contractToProcess.id}`,
      });
    }
  }

  const sent = results.filter((result) => result.status === 'sent').length;
  const failed = results.filter((result) => result.status === 'failed' || result.status === 'skipped_missing_lead').length;
  const duplicatesSkipped = results.filter((result) => result.status === 'skipped_duplicate').length;

  await db.analyticsEvents.create({
    event_name: 'contract_onboarding_catchup_run',
    event_type: 'automation',
    data: {
      source,
      reviewed: contracts.length,
      sent,
      failed,
      duplicatesSkipped,
    },
  });

  return {
    success: failed === 0,
    source,
    reviewed: contracts.length,
    sent,
    failed,
    duplicatesSkipped,
    results,
  };
}

// Create contract from quote
export async function createContract(leadId: string, quoteId?: string): Promise<Contract | null> {
  try {
    const existingContracts = await db.contracts.getByLeadId(leadId);
    const reusableContract = existingContracts.find((contract) =>
      (!quoteId || contract.quote_id === quoteId) && !CLOSED_CONTRACT_STATUSES.has(contract.status)
    );
    if (reusableContract) return reusableContract;

    const contract = await db.contracts.create({
      ...buildPendingContractRecord({
        leadId,
        quoteId,
      }),
      approval_requested_at: new Date().toISOString(),
    });

    return await db.contracts.update(contract.id, {
      document_url: documentUrlFor(contract.id),
    }) || contract;
  } catch (error) {
    console.error('Create contract error:', error);
    return null;
  }
}

// Send contract for signing (DocuSign/HelloSign integration)
export async function sendForSigning(contractId: string): Promise<{ success: boolean; signingUrl?: string; error?: string }> {
  try {
    const contract = await db.contracts.getById(contractId);
    if (!contract) {
      return { success: false, error: 'Contract not found' };
    }

    if (contract.approval_status === 'pending') {
      return { success: false, error: 'Contract is still pending approval' };
    }

    if (contract.approval_status === 'rejected' || contract.approval_status === 'revision_requested') {
      return { success: false, error: 'Contract review was rejected' };
    }

    const signingUrl = contract.signing_url || signingUrlFor(contractId);
    const updated = await db.contracts.update(contractId, {
      status: 'pending',
      signing_url: signingUrl,
      document_url: contract.document_url || documentUrlFor(contractId),
      envelope_id: contract.envelope_id || `manual-${contractId}`,
    });

    const lead = contract.lead_id ? await db.leads.getById(contract.lead_id) : null;
    if (lead) {
      const draft = buildContractSigningDraft(contract, lead);
      const email = buildContractSigningSendEmail({
        subject: draft.subject,
        body: draft.body,
        leadName: lead.name,
        signingUrl,
      });

      const result = await sendEmail({
        to: lead.email,
        subject: email.subject,
        body: email.body,
        html: true,
        fromName: 'Exilence',
        metadata: {
          lead_id: lead.id,
          contract_id: contractId,
          quote_id: contract.quote_id,
          event: 'contract_sent',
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

      await db.leads.updateStatus(lead.id, 'contract_sent');
      await db.activityLog.logLeadEvent(lead.id, 'contract_sent', {
        contract_id: contractId,
        quote_id: contract.quote_id,
        signing_url: signingUrl,
        success: result.success,
        message_id: result.messageId,
        error: result.error,
      });
    }

    return {
      success: true,
      signingUrl: updated?.signing_url || signingUrl,
    };
  } catch (error) {
    console.error('Send for signing error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export async function approveContractForSigning(input: {
  contractId: string;
  approvedBy: string;
  approverEmail?: string | null;
  adminNotes?: string;
}) {
  const { contractId, approvedBy, approverEmail, adminNotes } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) {
    throw new Error('Contract not found');
  }

  if (contract.approval_status && contract.approval_status !== 'pending') {
    throw new Error('Contract is not pending approval');
  }

  const decisionAt = new Date().toISOString();
  const reviewedContract = await db.contracts.update(contractId, {
    approval_status: 'approved',
    approved_at: decisionAt,
    approved_by: approvedBy,
    approval_decision_at: decisionAt,
    admin_notes: adminNotes,
  });

  const signingResult = await sendForSigning(contractId);
  const activeContract = (await db.contracts.getById(contractId)) || reviewedContract || contract;

  if (contract.lead_id) {
    await db.activityLog.logLeadEvent(contract.lead_id, 'contract_approved_for_signing', {
      contract_id: contractId,
      quote_id: contract.quote_id,
      approved_by: approvedBy,
      approved_by_email: approverEmail,
      admin_notes: adminNotes,
      signing_url: signingResult.signingUrl,
      success: signingResult.success,
      error: signingResult.error,
    });
  }

  return {
    contract: activeContract,
    signingResult,
  };
}

export async function rejectContractReview(input: {
  contractId: string;
  rejectedBy: string;
  rejectorEmail?: string | null;
  reason?: string;
  adminNotes?: string;
}) {
  const { contractId, rejectedBy, rejectorEmail, reason, adminNotes } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) {
    throw new Error('Contract not found');
  }

  if (contract.approval_status !== 'pending') {
    throw new Error('Contract is not pending approval');
  }

  const decisionAt = new Date().toISOString();
  const updatedContract = await db.contracts.update(contractId, {
    approval_status: 'rejected',
    rejected_at: decisionAt,
    approval_decision_at: decisionAt,
    admin_notes: adminNotes || reason,
    decline_reason: reason,
  });

  if (contract.lead_id) {
    await db.activityLog.logLeadEvent(contract.lead_id, 'contract_review_rejected', {
      contract_id: contractId,
      quote_id: contract.quote_id,
      rejected_by: rejectedBy,
      rejected_by_email: rejectorEmail,
      reason,
      admin_notes: adminNotes,
    });
  }

  return updatedContract;
}

// Handle contract signed webhook
export async function handleContractSigned(contractId: string, envelopeId?: string): Promise<boolean> {
  try {
    const contract = await db.contracts.getById(contractId);
    if (!contract) return false;

    const timestamp = new Date().toISOString();
    await db.contracts.update(contractId, {
      status: 'signed',
      signed_at: timestamp,
      envelope_id: envelopeId || contract.envelope_id,
      onboarding_started_at: timestamp,
    });

    if (contract.lead_id) {
      await db.leads.updateStatus(contract.lead_id, 'customer');
      await db.activityLog.logLeadEvent(contract.lead_id, 'contract_signed', {
        contract_id: contractId,
        quote_id: contract.quote_id,
        envelope_id: envelopeId || contract.envelope_id,
        onboarding_started_at: timestamp,
      });

      await sendOnboardingStartedForContract(
        { ...contract, id: contractId, status: 'signed', signed_at: timestamp, onboarding_started_at: timestamp },
        { timestamp, source: 'contract_signed_webhook' }
      );

      notifyContractSigned(contract.lead_id, {
        contractId,
        quoteId: contract.quote_id,
        envelopeId: envelopeId || contract.envelope_id,
      }).catch((err: Error) => {
        console.error('Failed to send contract signed notification:', err);
      });
    }

    return true;
  } catch (error) {
    console.error('Contract signing error:', error);
    return false;
  }
}

// Handle contract declined
export async function handleContractDeclined(contractId: string, reason?: string): Promise<boolean> {
  try {
    const contract = await db.contracts.getById(contractId);
    if (!contract) return false;

    const timestamp = new Date().toISOString();
    await db.contracts.update(contractId, {
      status: 'declined',
      declined_at: timestamp,
      decline_reason: reason,
    });

    if (contract.lead_id) {
      await db.activityLog.logLeadEvent(contract.lead_id, 'contract_declined', {
        contract_id: contractId,
        quote_id: contract.quote_id,
        reason,
      });
    }

    return true;
  } catch (error) {
    console.error('Contract declined error:', error);
    return false;
  }
}

// Generate contract PDF (placeholder - implement with PDF library)
export async function generateContractPDF(contractId: string): Promise<string | null> {
  try {
    return contractPdfUrlFor(contractId);
  } catch (error) {
    console.error('Generate contract PDF error:', error);
    return null;
  }
}
