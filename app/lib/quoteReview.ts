import { db, type Lead, type Quote } from './database';
import { sendEmail } from './emailService';
import { generateQuote } from './quoteService';
import { cancelPendingFollowUpTasks, scheduleQuoteFollowUp } from './salesFunnelAutomation';
import { appBaseUrl, buildBrandedEmail, escapeHtml, formatCurrencyUsd } from './brandSystem';

type GeneratedQuoteShape = Pick<
  Quote,
  'title' | 'description' | 'items' | 'subtotal' | 'discount' | 'tax' | 'total' | 'notes'
>;

export interface QuoteRevisionDraft extends GeneratedQuoteShape {}

export function buildPendingQuoteRecord(input: {
  leadId: string;
  meetingId?: string | null;
  createdBy?: string | null;
  validUntil: string;
  generatedQuote: GeneratedQuoteShape;
}) {
  const { leadId, meetingId, createdBy, validUntil, generatedQuote } = input;

  return {
    lead_id: leadId,
    meeting_id: meetingId || undefined,
    title: generatedQuote.title,
    description: generatedQuote.description,
    items: generatedQuote.items,
    subtotal: generatedQuote.subtotal,
    discount: generatedQuote.discount,
    tax: generatedQuote.tax,
    total: generatedQuote.total,
    notes: generatedQuote.notes,
    status: 'draft',
    approval_status: 'pending',
    valid_until: validUntil,
    created_by: createdBy || undefined,
  } satisfies Partial<Quote>;
}

export function buildQuoteApprovalCommands(quoteId: string) {
  return {
    approve: `/approve-quote ${quoteId}`,
    reject: `/reject-quote ${quoteId} Needs revisions`,
  };
}

function currentQuoteDraft(quote: Quote): QuoteRevisionDraft {
  return {
    title: quote.title,
    description: quote.description,
    items: Array.isArray(quote.items) ? quote.items : [],
    subtotal: Number(quote.subtotal || 0),
    discount: Number(quote.discount || 0),
    tax: Number(quote.tax || 0),
    total: Number(quote.total || 0),
    notes: quote.notes,
  };
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 3).trimEnd()}...`;
}

function itemSummary(items: any[]) {
  if (!items.length) return 'No line items';
  return items
    .slice(0, 4)
    .map((item) => `${item.name || 'Item'}${item.quantity ? ` x${item.quantity}` : ''}`)
    .join(', ');
}

function extractTitleFromInstruction(instruction: string) {
  const patterns = [
    /rename (?:the )?(?:proposal|quote)?\s*(?:to|as)\s+(.+?)(?:,| and |$)/i,
    /call (?:it|the proposal|the quote)\s+(.+?)(?:,| and |$)/i,
    /title (?:it|the proposal|the quote)\s+(.+?)(?:,| and |$)/i,
  ];

  for (const pattern of patterns) {
    const match = instruction.match(pattern);
    if (match?.[1]) {
      return match[1].trim().replace(/^["']|["']$/g, '');
    }
  }

  return null;
}

function fallbackQuoteRevisionDraft(input: {
  currentDraft: QuoteRevisionDraft;
  instruction: string;
}): { draft: QuoteRevisionDraft; changeSummary: string } {
  const { currentDraft, instruction } = input;
  const nextTitle = extractTitleFromInstruction(instruction);
  const nextDescription = instruction.toLowerCase().includes('shorter')
    ? `Refined proposal summary: ${instruction}`
    : currentDraft.description || `Refined proposal summary: ${instruction}`;
  const nextNotes = [currentDraft.notes, `Requested updates applied: ${instruction}`]
    .filter(Boolean)
    .join('\n\n');

  return {
    draft: {
      ...currentDraft,
      title: nextTitle || currentDraft.title,
      description: nextDescription,
      notes: nextNotes,
    },
    changeSummary: 'Updated the proposal draft with the requested revisions and re-queued it for approval.',
  };
}

async function generateQuoteRevisionDraft(input: {
  lead: Lead;
  quote: Quote;
  currentDraft: QuoteRevisionDraft;
  instruction: string;
}) {
  const { lead, quote, currentDraft, instruction } = input;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return fallbackQuoteRevisionDraft({ currentDraft, instruction });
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
              'You revise B2B AI services proposal drafts. Return JSON with title, description, items, subtotal, discount, tax, total, notes, and changeSummary. Keep structure valid. Preserve pricing unless the instruction explicitly changes scope or amounts.',
          },
          {
            role: 'user',
            content: `Lead: ${lead.name} (${lead.company || lead.email})
Quote ID: ${quote.id}
Current draft:
${JSON.stringify(currentDraft, null, 2)}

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
    if (!parsed.title || !Array.isArray(parsed.items)) {
      throw new Error('Revision response missing title or items');
    }

    return {
      draft: {
        title: String(parsed.title),
        description: String(parsed.description || ''),
        items: parsed.items,
        subtotal: Number(parsed.subtotal ?? currentDraft.subtotal),
        discount: Number(parsed.discount ?? currentDraft.discount),
        tax: Number(parsed.tax ?? currentDraft.tax),
        total: Number(parsed.total ?? currentDraft.total),
        notes: parsed.notes ? String(parsed.notes) : currentDraft.notes,
      },
      changeSummary: String(parsed.changeSummary || 'Revised the proposal draft.'),
    };
  } catch (error) {
    console.error('Quote revision fallback:', error);
    return fallbackQuoteRevisionDraft({ currentDraft, instruction });
  }
}

export function buildQuoteReviewPreview(quote: Quote, lead?: Lead | null) {
  const draft = currentQuoteDraft(quote);
  return {
    title: draft.title,
    amountLabel: `$${Number(draft.total || 0).toLocaleString()}`,
    itemsLabel: itemSummary(draft.items),
    validUntilLabel: quote.valid_until || 'N/A',
    summary: draft.description || quote.notes || `Proposal draft for ${lead?.name || 'lead'}`,
    bodyPreview: truncate((draft.notes || draft.description || '').trim(), 360),
    revisionNotes: quote.quote_revision_notes,
    changeSummary: quote.quote_change_summary,
  };
}

export function buildProposalDeliveryEmail(lead: Lead, quote: Quote, quoteUrl: string) {
  const total = Number(quote.total || quote.amount || 0);
  const validUntil = quote.valid_until
    ? new Date(quote.valid_until).toLocaleDateString()
    : 'the proposal expiry date';

  return buildBrandedEmail({
    subject: `Your Exilence AI proposal - ${formatCurrencyUsd(total)}`,
    title: 'Your AI implementation proposal is ready',
    eyebrow: 'Proposal delivery',
    preheader: `Review the scope, investment, and next steps for ${lead.company || 'your team'}.`,
    recipientName: lead.name,
    bodyHtml: `
      <p>Thank you for meeting with us. Based on our discussion, we prepared a tailored proposal for your AI implementation.</p>
      <div class="panel">
        <p><strong>${escapeHtml(quote.title || 'Exilence AI Implementation Proposal')}</strong></p>
        <p><strong>Total investment:</strong> ${escapeHtml(formatCurrencyUsd(total))}</p>
        <p><strong>Valid until:</strong> ${escapeHtml(validUntil)}</p>
      </div>
      <p>Please review the scope, commercial structure, and next steps. If anything needs adjusting, reply to this email and we will refine it before moving forward.</p>
      <p>This proposal is valid for 14 days unless a different validity window is listed in the proposal.</p>
    `,
    cta: {
      label: 'View full proposal',
      url: quoteUrl,
    },
    footerNote: 'Prepared after approval through the Exilence proposal review workflow.',
  });
}

export async function createPendingQuoteForReview(input: {
  leadId: string;
  meetingId?: string | null;
  createdBy?: string | null;
  transcript?: string;
  validityDays?: number;
}) {
  const { leadId, meetingId, createdBy, transcript, validityDays = 14 } = input;
  const lead = await db.leads.getById(leadId);
  if (!lead) {
    return { lead: null, quote: null, generatedQuote: null, validUntil: null };
  }

  const generatedQuote = await generateQuote(leadId, transcript);
  if (!generatedQuote) {
    return { lead, quote: null, generatedQuote: null, validUntil: null };
  }

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + validityDays);

  const quote = await db.quotes.create(
    buildPendingQuoteRecord({
      leadId,
      meetingId: meetingId || undefined,
      createdBy,
      validUntil: validUntil.toISOString(),
      generatedQuote,
    })
  );

  return {
    lead,
    quote,
    generatedQuote,
    validUntil: validUntil.toISOString(),
  };
}

export async function approveQuoteForDelivery(input: {
  quoteId: string;
  approvedBy: string;
  approverEmail?: string | null;
  adminNotes?: string;
}) {
  const { quoteId, approvedBy, approverEmail, adminNotes } = input;
  const quote = await db.quotes.getById(quoteId);
  if (!quote) {
    throw new Error('Quote not found');
  }

  const lead = await db.leads.getById(quote.lead_id);
  if (!lead) {
    throw new Error('Lead not found');
  }

  if (quote.approval_status && quote.approval_status !== 'pending') {
    throw new Error('Quote is not pending approval');
  }

  const updatedQuote = await db.quotes.approveAndSend(quoteId, adminNotes);
  const sentQuote = updatedQuote || quote;

  await db.leads.updateStatus(quote.lead_id, 'quote_sent');
  await db.activityLog.logLeadEvent(quote.lead_id, 'quote_approved_and_sent', {
    quote_id: quoteId,
    total: quote.total,
    approved_by: approvedBy,
    approved_by_email: approverEmail,
    admin_notes: adminNotes,
  });

  await scheduleQuoteFollowUp(lead, sentQuote, 'quote_sent_followup');

  const quoteUrl = `${appBaseUrl().replace(/\/$/, '')}/quote/${quoteId}`;
  const email = buildProposalDeliveryEmail(lead, sentQuote, quoteUrl);

  await sendEmail({
    to: lead.email,
    subject: email.subject,
    body: email.html,
    html: true,
    fromName: 'Exilence',
  });

  return {
    lead,
    quote: sentQuote,
  };
}

export async function reviseQuoteForApproval(input: {
  quoteId: string;
  instruction: string;
  requestedBy: string;
  requesterEmail?: string | null;
  skipNotification?: boolean;
}) {
  const { quoteId, instruction, requestedBy, requesterEmail, skipNotification } = input;
  const quote = await db.quotes.getById(quoteId);
  if (!quote) {
    throw new Error('Quote not found');
  }

  if (!['pending', 'rejected', 'revision_requested'].includes(quote.approval_status || '')) {
    throw new Error('Quote is not ready for revision');
  }

  const lead = await db.leads.getById(quote.lead_id);
  if (!lead) {
    throw new Error('Lead not found');
  }

  const currentDraft = currentQuoteDraft(quote);
  const revision = await generateQuoteRevisionDraft({
    lead,
    quote,
    currentDraft,
    instruction,
  });

  const timestamp = new Date().toISOString();
  const updatedQuote = await db.quotes.update(quoteId, {
    ...revision.draft,
    status: 'draft',
    approval_status: 'pending',
    approved_at: undefined,
    sent_at: undefined,
    quote_revision_requested_at: timestamp,
    quote_revision_notes: instruction,
    quote_revision_version: Number(quote.quote_revision_version || 0) + 1,
    quote_change_summary: revision.changeSummary,
  });

  await db.activityLog.logLeadEvent(quote.lead_id, 'quote_revised_for_approval', {
    quote_id: quote.id,
    requested_by: requestedBy,
    requester_email: requesterEmail,
    instruction,
    change_summary: revision.changeSummary,
  });

  await db.analyticsEvents.create({
    event_name: 'quote_revised_for_approval',
    event_type: 'automation',
    data: {
      lead_id: quote.lead_id,
      quote_id: quote.id,
      requested_by: requestedBy,
      change_summary: revision.changeSummary,
    },
  });

  if (!skipNotification) {
    const { notifyNewProposalPending } = await import('./discordBotService');
    await notifyNewProposalPending(quote.lead_id, {
      quoteId: quote.id,
      total: revision.draft.total,
      itemCount: revision.draft.items.length,
      validUntil: quote.valid_until,
      generatedBy: requesterEmail || requestedBy,
      revisionNotes: instruction,
      changeSummary: revision.changeSummary,
    });
  }

  return {
    lead,
    quote: updatedQuote || quote,
    changeSummary: revision.changeSummary,
  };
}

export async function rejectPendingQuoteReview(input: {
  quoteId: string;
  rejectedBy: string;
  rejectorEmail?: string | null;
  reason?: string;
  adminNotes?: string;
}) {
  const { quoteId, rejectedBy, rejectorEmail, reason, adminNotes } = input;
  const quote = await db.quotes.getById(quoteId);
  if (!quote) {
    throw new Error('Quote not found');
  }

  if (quote.approval_status !== 'pending') {
    throw new Error('Can only reject pending quotes');
  }

  const updatedQuote = await db.quotes.update(quoteId, {
    approval_status: 'rejected',
    admin_notes: adminNotes || reason,
    rejection_reason: reason,
    rejected_at: new Date().toISOString(),
  });

  await db.activityLog.logLeadEvent(quote.lead_id, 'quote_rejected_by_admin', {
    quote_id: quoteId,
    total: quote.total,
    rejected_by: rejectedBy,
    rejected_by_email: rejectorEmail,
    reason,
    admin_notes: adminNotes,
  });

  await cancelPendingFollowUpTasks(quote.lead_id, ['quote_sent_followup', 'quote_viewed_followup']);

  return updatedQuote;
}
