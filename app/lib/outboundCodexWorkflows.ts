import type {
  AgentTask,
  OutboundCampaign,
  OutboundProspect,
} from './database';
import type { LeadDiscoveryRow, LeadDiscoveryRunSummary } from './leadDiscoveryStorage';
import type { OutboundCampaignPreset } from './outboundCampaignPresets';

export const CODEX_OUTBOUND_WORKFLOW_AGENTS = [
  'outbound_prospect_enrichment_agent',
  'outbound_campaign_angle_agent',
  'cold_email_quality_review_agent',
] as const;

export type CodexOutboundWorkflowAgent = (typeof CODEX_OUTBOUND_WORKFLOW_AGENTS)[number];
export type CodexOutboundWorkflowTaskPayload =
  Partial<AgentTask> & Pick<AgentTask, 'agent_name' | 'entity_type' | 'entity_id'>;

export interface ColdEmailDraftReview {
  status: 'completed' | 'needs_review';
  score: number;
  flags: string[];
  wordCount: number;
  maxWords: number;
  managerDecision: 'approved_for_draft_queue' | 'review_before_send';
  requiresHumanApproval: boolean;
  checks: {
    hasSubject: boolean;
    hasBody: boolean;
    hasQuestion: boolean;
    hasCompanyContext: boolean;
    avoidsRiskyClaims: boolean;
    withinWordLimit: boolean;
  };
}

export function buildProspectEnrichmentTask(input: {
  prospect: Partial<OutboundProspect> & Pick<OutboundProspect, 'email'>;
  campaign?: Partial<OutboundCampaign> | null;
  sourceTaskId?: string;
  completedAt?: string;
}): CodexOutboundWorkflowTaskPayload {
  const completedAt = input.completedAt || new Date().toISOString();
  const prospect = input.prospect;
  const campaign = input.campaign || null;
  const missingFields = prospectMissingFields(prospect);
  const flags = buildProspectQualityFlags(prospect, missingFields);
  const score = scoreProspectEnrichment(prospect, missingFields);
  const entityId = text(prospect.id || prospect.email || prospect.company || 'unknown-prospect');

  return {
    agent_name: 'outbound_prospect_enrichment_agent',
    entity_type: 'outbound_prospect',
    entity_id: entityId,
    lead_id: prospect.lead_id,
    status: flags.length ? 'needs_review' : 'completed',
    input: {
      workflow_stage: 'prospect_enrichment',
      campaign_id: campaign?.id,
      prospect_id: prospect.id,
      email: prospect.email,
      source_task_id: input.sourceTaskId,
    },
    output: {
      workflow: {
        stage: 'prospect_enrichment',
        next_agent: 'outbound_campaign_angle_agent',
      },
      enrichment_brief: {
        fit_summary: buildProspectFitSummary(prospect, campaign),
        known_fields: knownProspectFields(prospect),
        missing_fields: missingFields,
        email_domain: emailDomain(prospect.email),
        company: prospect.company || '',
        title: prospect.title || '',
        fit_score: prospect.fit_score ?? null,
        enrichment: prospect.enrichment || {},
        recommended_next_step: flags.length
          ? 'Review missing prospect context before generating a campaign angle.'
          : 'Use this enrichment context for campaign angle generation.',
      },
    },
    confidence: score,
    quality_score: score,
    quality_flags: flags,
    manager_decision: flags.length
      ? 'review_missing_prospect_context'
      : 'ready_for_campaign_angle_generation',
    next_agent: 'outbound_campaign_angle_agent',
    requires_human_approval: flags.length > 0,
    created_by_agent_task_id: input.sourceTaskId,
    completed_at: completedAt,
  };
}

export function buildCampaignAngleGenerationTask(input: {
  campaign: Partial<OutboundCampaign> & Pick<OutboundCampaign, 'name'>;
  preset?: OutboundCampaignPreset;
  prospects?: OutboundProspect[];
  leadDiscoveryRows?: LeadDiscoveryRow[];
  sourceTaskId?: string;
  completedAt?: string;
}): CodexOutboundWorkflowTaskPayload {
  const completedAt = input.completedAt || new Date().toISOString();
  const campaign = input.campaign;
  const preset = input.preset;
  const rows = input.leadDiscoveryRows || [];
  const primaryAngle = text(
    campaign.message_angle ||
    preset?.messageAngle ||
    mostCommonText(rows.map((row) => row.suggested_exilence_offer_angle)) ||
    `Position ${campaign.name} around a specific AI automation audit.`
  );
  const audience = text(campaign.audience || preset?.audience || mostCommonText(rows.map((row) => row.industry)) || 'Outbound prospects');
  const offer = text(campaign.offer || preset?.offer || 'AI automation audit');
  const painPoints = uniqueList([
    ...(campaign.pain_points || []),
    ...(preset?.painPoints || []),
    ...rows.map((row) => row.fit_rationale).filter(Boolean).slice(0, 3),
  ]);
  const targetRoles = uniqueList([
    ...(campaign.target_roles || []),
    ...(preset?.targetRoles || []),
  ]);
  const proofPoints = uniqueList([
    offer,
    ...painPoints.slice(0, 3),
    primaryAngle,
  ]).filter((item) => item.length > 0);
  const flags = buildCampaignAngleFlags({ primaryAngle, audience, offer, prospects: input.prospects, rows });
  const score = scoreCampaignAngle({ primaryAngle, audience, offer, painPoints, targetRoles, flags });
  const entityId = text(campaign.id || campaign.name || 'outbound-campaign-angle');

  return {
    agent_name: 'outbound_campaign_angle_agent',
    entity_type: 'outbound_campaign',
    entity_id: entityId,
    status: flags.length ? 'needs_review' : 'completed',
    input: {
      workflow_stage: 'campaign_angle_generation',
      campaign_id: campaign.id,
      campaign_preset_id: campaign.campaign_preset_id || preset?.id,
      source_task_id: input.sourceTaskId,
      prospect_count: input.prospects?.length || 0,
      lead_discovery_row_count: rows.length,
    },
    output: {
      workflow: {
        stage: 'campaign_angle_generation',
        next_agent: 'cold_email_quality_review_agent',
      },
      campaign_angle: {
        primary_angle: primaryAngle,
        audience,
        offer,
        industry: campaign.industry || preset?.industry || mostCommonText(rows.map((row) => row.industry)),
        target_roles: targetRoles,
        pain_points: painPoints,
        proof_points: proofPoints,
        sample_prospects: sampleProspects(input.prospects || []),
        sample_lead_discovery_rows: sampleLeadDiscoveryRows(rows),
      },
    },
    confidence: score,
    quality_score: score,
    quality_flags: flags,
    manager_decision: flags.length ? 'review_campaign_angle' : 'ready_for_cold_email_generation',
    next_agent: 'cold_email_quality_review_agent',
    requires_human_approval: flags.length > 0,
    created_by_agent_task_id: input.sourceTaskId,
    completed_at: completedAt,
  };
}

export function buildLeadDiscoveryCodexWorkflowTasks(input: {
  runId: string;
  rows: LeadDiscoveryRow[];
  summary?: LeadDiscoveryRunSummary;
  sourceTaskId?: string;
  completedAt?: string;
}): CodexOutboundWorkflowTaskPayload[] {
  const completedAt = input.completedAt || new Date().toISOString();
  const rowFlags = leadDiscoveryWorkflowFlags(input.rows);
  const confidence = input.summary?.averageConfidence
    ? Math.max(0.2, Math.min(1, input.summary.averageConfidence / 100))
    : input.rows.length
      ? 0.72
      : 0.25;
  const enrichmentTask: CodexOutboundWorkflowTaskPayload = {
    agent_name: 'outbound_prospect_enrichment_agent',
    entity_type: 'lead_discovery_run',
    entity_id: input.runId,
    status: rowFlags.length ? 'needs_review' : 'completed',
    input: {
      workflow_stage: 'prospect_enrichment',
      run_id: input.runId,
      source_task_id: input.sourceTaskId,
      row_count: input.rows.length,
    },
    output: {
      workflow: {
        stage: 'prospect_enrichment',
        next_agent: 'outbound_campaign_angle_agent',
      },
      enrichment_brief: {
        summary: input.summary,
        rows_ready_for_enrichment: sampleLeadDiscoveryRows(input.rows, 10),
        recommended_next_step: rowFlags.length
          ? 'Review lead discovery gaps before campaign import.'
          : 'Convert discovered rows into outbound prospects or campaign-specific drafts.',
      },
    },
    confidence,
    quality_score: confidence,
    quality_flags: rowFlags,
    manager_decision: rowFlags.length
      ? 'review_lead_discovery_enrichment'
      : 'ready_for_campaign_angle_generation',
    next_agent: 'outbound_campaign_angle_agent',
    requires_human_approval: rowFlags.length > 0,
    created_by_agent_task_id: input.sourceTaskId,
    completed_at: completedAt,
  };

  const angleTask = buildCampaignAngleGenerationTask({
    campaign: {
      id: input.runId,
      name: mostCommonText(input.rows.map((row) => row.recommended_campaign)) || 'Lead Discovery Campaign Angles',
      audience: mostCommonText(input.rows.map((row) => row.industry)) || 'Lead discovery prospects',
      offer: mostCommonText(input.rows.map((row) => row.suggested_exilence_offer_angle)) || 'AI automation audit',
      industry: mostCommonText(input.rows.map((row) => row.industry)),
      message_angle: mostCommonText(input.rows.map((row) => row.suggested_exilence_offer_angle)),
    },
    leadDiscoveryRows: input.rows,
    sourceTaskId: input.sourceTaskId,
    completedAt,
  });

  return [
    enrichmentTask,
    {
      ...angleTask,
      entity_type: 'lead_discovery_run',
      entity_id: input.runId,
    },
  ];
}

export function reviewColdEmailDraft(input: {
  type: 'cold' | 'followup' | 'reply' | string;
  subject?: string;
  body?: string;
  leadData?: Record<string, any>;
  context?: string;
}): ColdEmailDraftReview {
  const subject = text(input.subject);
  const body = stripHtml(text(input.body));
  const leadData = input.leadData || {};
  const company = text(leadData.company || leadData.recipientCompany);
  const maxWords = input.type === 'cold' ? 200 : 150;
  const wordCount = countWords(body);
  const riskyClaims = detectRiskyClaims(`${subject} ${body}`);
  const checks = {
    hasSubject: subject.length > 0,
    hasBody: body.length > 0,
    hasQuestion: /\?/.test(body),
    hasCompanyContext: Boolean(company && new RegExp(escapeRegex(company), 'i').test(body)),
    avoidsRiskyClaims: riskyClaims.length === 0,
    withinWordLimit: wordCount > 0 && wordCount <= maxWords,
  };
  const flags: string[] = [];

  if (!checks.hasSubject) flags.push('Draft is missing a subject.');
  if (!checks.hasBody) flags.push('Draft body is empty.');
  if (!checks.hasQuestion) flags.push('Draft should end with or include a clear engagement question.');
  if (!checks.hasCompanyContext) flags.push('Draft does not visibly use company-specific context.');
  if (!checks.withinWordLimit) flags.push(`Draft word count is ${wordCount}; expected ${maxWords} words or fewer.`);
  if (riskyClaims.length) flags.push(`Draft includes risky claim language: ${riskyClaims.join(', ')}.`);

  const score = Math.max(0.2, roundScore(1 - (flags.length * 0.14)));

  return {
    status: flags.length ? 'needs_review' : 'completed',
    score,
    flags,
    wordCount,
    maxWords,
    managerDecision: flags.length ? 'review_before_send' : 'approved_for_draft_queue',
    requiresHumanApproval: flags.length > 0,
    checks,
  };
}

export function buildColdEmailQualityReviewTask(input: {
  review: ColdEmailDraftReview;
  type: 'cold' | 'followup' | 'reply' | string;
  subject?: string;
  body?: string;
  leadData?: Record<string, any>;
  prospectId?: string;
  leadId?: string;
  campaignId?: string;
  sourceTaskId?: string;
  completedAt?: string;
}): CodexOutboundWorkflowTaskPayload {
  const completedAt = input.completedAt || new Date().toISOString();
  const leadData = input.leadData || {};
  const entityId = text(
    input.prospectId ||
    input.leadId ||
    leadData.id ||
    leadData.email ||
    leadData.company ||
    'cold-email-draft'
  );

  return {
    agent_name: 'cold_email_quality_review_agent',
    entity_type: 'cold_email_draft',
    entity_id: entityId,
    lead_id: input.leadId || leadData.id,
    status: input.review.status,
    input: {
      workflow_stage: 'cold_email_quality_review',
      type: input.type,
      campaign_id: input.campaignId,
      prospect_id: input.prospectId,
      source_task_id: input.sourceTaskId,
    },
    output: {
      workflow: {
        stage: 'cold_email_quality_review',
        next_agent: input.review.status === 'completed' ? 'send_queue_safety' : 'manager_quality_review',
      },
      review: input.review,
      draft: {
        subject: text(input.subject),
        body_preview: stripHtml(text(input.body)).slice(0, 600),
        lead_company: text(leadData.company || leadData.recipientCompany),
        lead_email: text(leadData.email || leadData.recipientEmail),
      },
    },
    confidence: input.review.score,
    quality_score: input.review.score,
    quality_flags: input.review.flags,
    manager_decision: input.review.managerDecision,
    requires_human_approval: input.review.requiresHumanApproval,
    created_by_agent_task_id: input.sourceTaskId,
    completed_at: completedAt,
  };
}

export async function recordCodexOutboundWorkflowTasks(
  tasks: CodexOutboundWorkflowTaskPayload[],
  options: { suppressErrors?: boolean } = { suppressErrors: true }
) {
  const created: AgentTask[] = [];

  for (const task of tasks) {
    try {
      const { db } = await import('./database');
      created.push(await db.agentTasks.create(task));
    } catch (error) {
      if (options.suppressErrors === false) throw error;
      console.error('Codex outbound workflow task recording failed:', error);
    }
  }

  return created;
}

function prospectMissingFields(prospect: Partial<OutboundProspect>) {
  const missing: string[] = [];
  if (!isValidEmail(prospect.email)) missing.push('valid business email');
  if (!text(prospect.company)) missing.push('company');
  if (!text(prospect.title)) missing.push('role/title');
  if (!prospect.enrichment || Object.keys(prospect.enrichment).length === 0) missing.push('enrichment details');
  return missing;
}

function buildProspectQualityFlags(prospect: Partial<OutboundProspect>, missingFields: string[]) {
  const flags: string[] = [];
  if (missingFields.length) flags.push(`Missing prospect context: ${missingFields.join(', ')}.`);
  if (Number.isFinite(Number(prospect.fit_score)) && Number(prospect.fit_score) < 50) {
    flags.push('Prospect fit score is below the outbound quality threshold.');
  }
  return flags;
}

function scoreProspectEnrichment(prospect: Partial<OutboundProspect>, missingFields: string[]) {
  let score = 0.35;
  if (isValidEmail(prospect.email)) score += 0.2;
  if (text(prospect.company)) score += 0.15;
  if (text(prospect.title)) score += 0.1;
  if (prospect.enrichment && Object.keys(prospect.enrichment).length > 0) score += 0.1;
  if (Number(prospect.fit_score || 0) >= 50) score += 0.1;
  score -= missingFields.length * 0.04;
  return Math.max(0.2, Math.min(1, roundScore(score)));
}

function buildProspectFitSummary(prospect: Partial<OutboundProspect>, campaign?: Partial<OutboundCampaign> | null) {
  const company = text(prospect.company) || 'Unknown company';
  const title = text(prospect.title) || 'unknown role';
  const campaignName = text(campaign?.name) || 'the outbound campaign';
  const fit = Number.isFinite(Number(prospect.fit_score)) ? ` Fit score: ${prospect.fit_score}.` : '';
  return `${company} (${title}) is mapped to ${campaignName}.${fit}`;
}

function knownProspectFields(prospect: Partial<OutboundProspect>) {
  return ['email', 'company', 'title', 'website', 'linkedin_url', 'fit_score', 'enrichment']
    .filter((key) => {
      const value = (prospect as Record<string, any>)[key];
      if (value == null) return false;
      if (typeof value === 'string') return value.trim().length > 0;
      if (typeof value === 'object') return Object.keys(value).length > 0;
      return true;
    });
}

function buildCampaignAngleFlags(input: {
  primaryAngle: string;
  audience: string;
  offer: string;
  prospects?: OutboundProspect[];
  rows?: LeadDiscoveryRow[];
}) {
  const flags: string[] = [];
  if (!input.primaryAngle) flags.push('Campaign angle is missing.');
  if (!input.audience) flags.push('Campaign audience is missing.');
  if (!input.offer) flags.push('Campaign offer is missing.');
  if (!input.prospects?.length && !input.rows?.length) {
    flags.push('Campaign angle has no prospect or lead discovery examples attached.');
  }
  return flags;
}

function scoreCampaignAngle(input: {
  primaryAngle: string;
  audience: string;
  offer: string;
  painPoints: string[];
  targetRoles: string[];
  flags: string[];
}) {
  let score = 0.45;
  if (input.primaryAngle) score += 0.2;
  if (input.audience) score += 0.1;
  if (input.offer) score += 0.1;
  if (input.painPoints.length >= 2) score += 0.08;
  if (input.targetRoles.length >= 2) score += 0.07;
  score -= input.flags.length * 0.12;
  return Math.max(0.2, Math.min(1, roundScore(score)));
}

function leadDiscoveryWorkflowFlags(rows: LeadDiscoveryRow[]) {
  const flags: string[] = [];
  const missingEmail = rows.filter((row) => !row.publicly_listed_business_email).length;
  const missingAngle = rows.filter((row) => !row.suggested_exilence_offer_angle && !row.recommended_campaign).length;
  const lowConfidence = rows.filter((row) => row.confidence_score < 50).length;

  if (!rows.length) flags.push('No lead discovery rows are available for outbound workflow tasks.');
  if (missingEmail) flags.push(`${missingEmail} lead discovery row(s) are missing a public business email.`);
  if (missingAngle) flags.push(`${missingAngle} lead discovery row(s) are missing a suggested campaign angle.`);
  if (lowConfidence) flags.push(`${lowConfidence} lead discovery row(s) have confidence below 50.`);

  return flags;
}

function sampleProspects(prospects: OutboundProspect[]) {
  return prospects.slice(0, 5).map((prospect) => ({
    id: prospect.id,
    email: prospect.email,
    company: prospect.company,
    title: prospect.title,
    fit_score: prospect.fit_score,
  }));
}

function sampleLeadDiscoveryRows(rows: LeadDiscoveryRow[], limit = 5) {
  return rows.slice(0, limit).map((row) => ({
    company_name: row.company_name,
    website: row.website,
    industry: row.industry,
    email: row.publicly_listed_business_email,
    campaign: row.recommended_campaign,
    angle: row.suggested_exilence_offer_angle,
    confidence_score: row.confidence_score,
  }));
}

function detectRiskyClaims(value: string) {
  const matches = value.match(/\b(guarantee|guaranteed|100%|risk-free|risk free|instant results|fully replace|promise)\b/gi);
  return uniqueList(matches || []).slice(0, 5);
}

function mostCommonText(values: Array<string | undefined>) {
  const counts = new Map<string, number>();
  values.map(text).filter(Boolean).forEach((value) => {
    counts.set(value, (counts.get(value) || 0) + 1);
  });
  return [...counts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0] || '';
}

function uniqueList(values: Array<string | undefined | null>) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    const normalized = text(value);
    if (!normalized || seen.has(normalized.toLowerCase())) continue;
    seen.add(normalized.toLowerCase());
    result.push(normalized);
  }
  return result;
}

function emailDomain(email?: string) {
  return text(email).split('@')[1]?.toLowerCase() || '';
}

function isValidEmail(email?: string) {
  return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

function countWords(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function stripHtml(value: string) {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}

function roundScore(value: number) {
  return Math.round(value * 100) / 100;
}
