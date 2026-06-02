import type { Contract, Lead } from './database';
import { db } from './database';
import { buildDocumentLink } from './documentTemplates';
import { buildBrandedEmail, escapeHtml } from './brandSystem';

export interface ContractDraft {
  subject: string;
  body: string;
}

export interface ContractRevisionResult {
  contract: Contract;
  lead: Lead;
  draft: ContractDraft;
  changeSummary: string;
}

function defaultDocumentUrl(contractId: string) {
  return buildDocumentLink('contracts', contractId, 'html');
}

export function buildPendingContractRecord(input: {
  leadId: string;
  quoteId?: string | null;
}) {
  const { leadId, quoteId } = input;

  return {
    lead_id: leadId,
    quote_id: quoteId || undefined,
    status: 'draft',
    approval_status: 'pending',
  } satisfies Partial<Contract>;
}

export function buildContractApprovalCommands(contractId: string) {
  return {
    approve: `/approve-contract ${contractId}`,
    reject: `/reject-contract ${contractId} Needs revisions`,
  };
}

export function buildContractSigningEmail(contract: Contract, lead: Lead, adminNotes?: string): ContractDraft {
  const additionalNotes = adminNotes || contract.admin_notes;
  const documentUrl = contract.document_url || defaultDocumentUrl(contract.id);
  const email = buildBrandedEmail({
    subject: 'Your Exilence agreement is ready to sign',
    title: 'Your agreement is ready for review',
    eyebrow: 'Contract signing',
    preheader: 'Review your agreement packet and complete the secure signature step.',
    recipientName: lead.name,
    bodyHtml: `
      <p>Thanks for accepting the Exilence proposal. Your agreement is ready for review and signature.</p>
      <p><a href="${escapeHtml(documentUrl)}">Review the agreement packet</a></p>
      <p>When you are ready, use the secure signing link to complete the signature step.</p>
      ${additionalNotes ? `<div class="panel"><p><strong>Additional notes:</strong> ${escapeHtml(additionalNotes)}</p></div>` : ''}
      <p>Once it is signed, we will start onboarding and share the implementation kickoff details.</p>
    `,
    cta: {
      label: 'Review agreement packet',
      url: documentUrl,
    },
    footerNote: 'This agreement is sent only after internal Exilence approval.',
  });

  return {
    subject: email.subject,
    body: email.html,
  };
}

export function buildContractSigningDraft(contract: Contract, lead: Lead, adminNotes?: string): ContractDraft {
  if (contract.contract_draft_subject && contract.contract_draft_body) {
    return {
      subject: contract.contract_draft_subject,
      body: contract.contract_draft_body,
    };
  }

  return buildContractSigningEmail(contract, lead, adminNotes);
}

function stripHtml(value: string) {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<li>/gi, '- ')
    .replace(/<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 3).trimEnd()}...`;
}

function insertRevisionInstruction(body: string, instruction: string) {
  const note = `<p><strong>Requested updates applied:</strong> ${instruction}</p>`;
  const marker = '<p>Best,<br>Exile<br>Exilence</p>';
  if (body.includes(marker)) {
    return body.replace(marker, `${note}\n      ${marker}`);
  }
  return `${body}\n${note}`;
}

function fallbackContractRevisionDraft(input: {
  currentDraft: ContractDraft;
  instruction: string;
}): { subject: string; body: string; changeSummary: string } {
  const { currentDraft, instruction } = input;
  const lowerInstruction = instruction.toLowerCase();

  const subject = lowerInstruction.includes('master services agreement')
    ? 'Your Exilence master services agreement is ready to sign'
    : currentDraft.subject;

  const body = insertRevisionInstruction(currentDraft.body, instruction);

  return {
    subject,
    body,
    changeSummary: 'Updated the contract signing draft with the requested revisions and re-queued it for approval.',
  };
}

async function generateContractRevisionDraft(input: {
  contract: Contract;
  lead: Lead;
  currentDraft: ContractDraft;
  instruction: string;
}) {
  const { contract, lead, currentDraft, instruction } = input;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return fallbackContractRevisionDraft({ currentDraft, instruction });
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'You revise contract signing email drafts for a B2B services company. Return JSON with keys subject, body, and changeSummary. Keep HTML paragraphs. Make only the requested changes while preserving a professional tone.',
          },
          {
            role: 'user',
            content: `Lead: ${lead.name} (${lead.company || lead.email})
Contract ID: ${contract.id}
Current subject: ${currentDraft.subject}
Current body:
${stripHtml(currentDraft.body)}

Requested changes:
${instruction}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed with ${response.status}`);
    }

    const data = await response.json();
    const rawContent = data?.choices?.[0]?.message?.content;
    if (!rawContent) {
      throw new Error('No revision content returned');
    }

    const parsed = JSON.parse(rawContent);
    if (!parsed.subject || !parsed.body) {
      throw new Error('Revision response missing subject or body');
    }

    return {
      subject: String(parsed.subject),
      body: String(parsed.body),
      changeSummary: String(parsed.changeSummary || 'Revised the contract signing draft.'),
    };
  } catch (error) {
    console.error('Contract revision fallback:', error);
    return fallbackContractRevisionDraft({ currentDraft, instruction });
  }
}

export function buildContractReviewPreview(contract: Contract, lead: Lead, adminNotes?: string) {
  const draft = buildContractSigningDraft(contract, lead, adminNotes);
  return {
    subject: draft.subject,
    documentUrl: contract.document_url || defaultDocumentUrl(contract.id),
    bodyPreview: truncate(stripHtml(draft.body), 360),
    summary: contract.admin_notes || 'Agreement packet prepared for signature review.',
    revisionNotes: contract.contract_revision_notes,
    changeSummary: contract.contract_change_summary,
  };
}

export async function reviseContractForApproval(input: {
  contractId: string;
  instruction: string;
  requestedBy: string;
  requesterEmail?: string | null;
  skipNotification?: boolean;
}) {
  const { contractId, instruction, requestedBy, requesterEmail, skipNotification } = input;
  const contract = await db.contracts.getById(contractId);
  if (!contract) {
    throw new Error('Contract not found');
  }

  if (!['pending', 'rejected', 'revision_requested'].includes(contract.approval_status || '')) {
    throw new Error('Contract is not ready for revision');
  }

  const lead = contract.lead_id ? await db.leads.getById(contract.lead_id) : null;
  if (!lead) {
    throw new Error('Lead not found');
  }

  const currentDraft = buildContractSigningDraft(contract, lead);
  const revision = await generateContractRevisionDraft({
    contract,
    lead,
    currentDraft,
    instruction,
  });

  const timestamp = new Date().toISOString();
  const updatedContract = await db.contracts.update(contractId, {
    approval_status: 'pending',
    approval_requested_at: timestamp,
    approval_decision_at: undefined,
    rejected_at: undefined,
    decline_reason: undefined,
    contract_revision_requested_at: timestamp,
    contract_revision_notes: instruction,
    contract_revision_version: Number(contract.contract_revision_version || 0) + 1,
    contract_change_summary: revision.changeSummary,
    contract_draft_subject: revision.subject,
    contract_draft_body: revision.body,
  });

  await db.activityLog.logLeadEvent(lead.id, 'contract_revised_for_approval', {
    contract_id: contract.id,
    quote_id: contract.quote_id,
    requested_by: requestedBy,
    requester_email: requesterEmail,
    instruction,
    change_summary: revision.changeSummary,
  });

  await db.analyticsEvents.create({
    event_name: 'contract_revised_for_approval',
    event_type: 'automation',
    data: {
      lead_id: lead.id,
      contract_id: contract.id,
      requested_by: requestedBy,
      change_summary: revision.changeSummary,
    },
  });

  if (!skipNotification) {
    const { notifyContractPendingApproval } = await import('./discordBotService');
    await notifyContractPendingApproval(lead.id, {
      contractId: contract.id,
      quoteId: contract.quote_id,
      generatedBy: requesterEmail || requestedBy,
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
    changeSummary: revision.changeSummary,
  } satisfies ContractRevisionResult;
}
