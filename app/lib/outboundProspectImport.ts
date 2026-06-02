import { db, type OutboundCampaign, type OutboundProspect, type SuppressionEntry } from './database';
import {
  buildCampaignNameFromPreset,
  getOutboundCampaignPreset,
  type OutboundCampaignPreset,
} from './outboundCampaignPresets';
import {
  buildCampaignAngleGenerationTask,
  buildProspectEnrichmentTask,
  recordCodexOutboundWorkflowTasks,
} from './outboundCodexWorkflows';
import { searchLeadsByCompany, searchLeadsByDomain } from './skrappService';

export interface SkrappOutboundLead {
  email: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  confidence_score?: number;
  position?: string;
  linkedin_url?: string;
}

export interface SkrappImportSkippedLead {
  email?: string;
  reason: 'duplicate' | 'suppressed' | 'invalid_email';
  detail: string;
}

export interface SkrappImportPlan {
  toCreate: Array<Partial<OutboundProspect> & Pick<OutboundProspect, 'email'>>;
  skipped: SkrappImportSkippedLead[];
  summary: {
    found: number;
    imported: number;
    skipped: number;
  };
}

export interface ImportSkrappProspectsInput {
  campaignId?: string;
  campaignName?: string;
  campaignPresetId?: string;
  domain?: string;
  company?: string;
  limit?: number;
  requestedBy?: string;
}

export interface ImportSkrappProspectsResult {
  campaign: OutboundCampaign;
  source: 'skrapp';
  query: {
    domain?: string;
    company?: string;
    limit: number;
  };
  found: number;
  imported: number;
  skipped: SkrappImportSkippedLead[];
  prospects: OutboundProspect[];
}

export function mapSkrappLeadToOutboundProspect(
  lead: SkrappOutboundLead,
  campaignId: string,
  importedAt = new Date().toISOString(),
  preset?: OutboundCampaignPreset
): Partial<OutboundProspect> & Pick<OutboundProspect, 'email'> {
  const fitScore = calculateOutboundFitScore(lead);
  return {
    campaign_id: campaignId,
    email: normalizeEmail(lead.email),
    first_name: lead.first_name || undefined,
    last_name: lead.last_name || undefined,
    company: lead.company || undefined,
    title: lead.position || undefined,
    linkedin_url: lead.linkedin_url || undefined,
    source: 'skrapp',
    status: fitScore >= 50 ? 'qualified' : 'imported',
    fit_score: fitScore,
    enrichment: {
      source: 'skrapp',
      campaign_preset_id: preset?.id,
      industry: preset?.industry,
      message_angle: preset?.messageAngle,
      offer: preset?.offer,
      confidence_score: lead.confidence_score ?? null,
      imported_at: importedAt,
      raw: lead,
    },
  };
}

export function prepareSkrappProspectImport(input: {
  campaign: OutboundCampaign;
  leads: SkrappOutboundLead[];
  existingProspects: OutboundProspect[];
  suppressions: SuppressionEntry[];
  importedAt?: string;
  preset?: OutboundCampaignPreset;
}): SkrappImportPlan {
  const importedAt = input.importedAt || new Date().toISOString();
  const seen = new Set(input.existingProspects.map((prospect) => normalizeEmail(prospect.email)).filter(Boolean));
  const suppressionEmails = new Set(input.suppressions.map((entry) => normalizeEmail(entry.email)).filter(Boolean));
  const suppressionDomains = new Set(input.suppressions.map((entry) => entry.domain?.toLowerCase()).filter(Boolean) as string[]);
  const toCreate: SkrappImportPlan['toCreate'] = [];
  const skipped: SkrappImportSkippedLead[] = [];

  for (const lead of input.leads) {
    const email = normalizeEmail(lead.email);
    const domain = emailDomain(email);

    if (!isValidEmail(email)) {
      skipped.push({ email: lead.email, reason: 'invalid_email', detail: 'Skrapp returned an invalid or missing email.' });
      continue;
    }

    if (seen.has(email)) {
      skipped.push({ email, reason: 'duplicate', detail: 'Prospect already exists in this outbound campaign.' });
      continue;
    }

    if (suppressionEmails.has(email) || (domain && suppressionDomains.has(domain))) {
      skipped.push({ email, reason: 'suppressed', detail: 'Prospect matches the suppression list.' });
      continue;
    }

    const prospect = mapSkrappLeadToOutboundProspect(lead, input.campaign.id, importedAt, input.preset);
    toCreate.push(prospect);
    seen.add(email);
  }

  return {
    toCreate,
    skipped,
    summary: {
      found: input.leads.length,
      imported: toCreate.length,
      skipped: skipped.length,
    },
  };
}

export async function importSkrappProspectsForCampaign(input: ImportSkrappProspectsInput): Promise<ImportSkrappProspectsResult> {
  const limit = clampLimit(input.limit);
  const preset = getOutboundCampaignPreset(input.campaignPresetId);
  const campaign = await resolveCampaign(input);
  const searchResult = input.domain
    ? await searchLeadsByDomain(input.domain, limit)
    : await searchLeadsByCompany(input.company || campaign.name, limit);
  const existingProspects = await db.outboundProspects.list({ campaignId: campaign.id, limit: 2000 });
  const suppressions = await db.suppressionList.list({ limit: 2000 });
  const plan = prepareSkrappProspectImport({
    campaign,
    leads: searchResult.data,
    existingProspects,
    suppressions,
    preset,
  });
  const created: OutboundProspect[] = [];

  for (const prospect of plan.toCreate) {
    created.push(await db.outboundProspects.create(prospect));
  }

  const completedAt = new Date().toISOString();
  const importTask = await db.agentTasks.create({
    agent_name: 'outbound_skrapp_import_agent',
    entity_type: 'outbound_campaign',
    entity_id: campaign.id,
    status: plan.skipped.length > 0 ? 'needs_review' : 'completed',
    input: {
      source: 'skrapp',
      campaign_preset_id: preset?.id,
      domain: input.domain,
      company: input.company,
      limit,
      requested_by: input.requestedBy,
    },
    output: {
      found: searchResult.total ?? searchResult.data.length,
      imported: created.length,
      skipped: plan.skipped,
    },
    quality_score: created.length > 0 ? 0.86 : 0.55,
    quality_flags: plan.skipped.map((item) => `${item.reason}: ${item.email || 'unknown'}`),
    manager_decision: 'imported_to_outbound_dry_run',
    requires_human_approval: false,
    completed_at: completedAt,
  });

  await recordCodexOutboundWorkflowTasks([
    ...created.map((prospect) => buildProspectEnrichmentTask({
      prospect,
      campaign,
      sourceTaskId: importTask.id,
      completedAt,
    })),
    buildCampaignAngleGenerationTask({
      campaign,
      preset,
      prospects: created,
      sourceTaskId: importTask.id,
      completedAt,
    }),
  ]);

  return {
    campaign,
    source: 'skrapp',
    query: {
      domain: input.domain,
      company: input.company,
      limit,
    },
    found: searchResult.total ?? searchResult.data.length,
    imported: created.length,
    skipped: plan.skipped,
    prospects: created,
  };
}

async function resolveCampaign(input: ImportSkrappProspectsInput): Promise<OutboundCampaign> {
  if (input.campaignId) {
    const existing = await db.outboundCampaigns.getById(input.campaignId);
    if (!existing) {
      throw new Error('Outbound campaign not found');
    }
    return existing;
  }

  const preset = getOutboundCampaignPreset(input.campaignPresetId);
  const presetName = input.campaignPresetId ? buildCampaignNameFromPreset(input.campaignPresetId) : undefined;
  const name = (input.campaignName || preset?.name || presetName || input.company || input.domain || 'Skrapp Outbound Campaign').trim();
  const campaigns = await db.outboundCampaigns.list({ limit: 1000 });
  const existing = campaigns.find((campaign) => campaign.name.toLowerCase() === name.toLowerCase());
  if (existing) return existing;

  return db.outboundCampaigns.create({
    name,
    status: 'draft',
    approval_status: 'pending',
    audience: preset?.audience || input.company || input.domain || 'Skrapp imported prospects',
    offer: preset?.offer,
    industry: preset?.industry,
    campaign_preset_id: preset?.id,
    target_roles: preset?.targetRoles,
    pain_points: preset?.painPoints,
    message_angle: preset?.messageAngle,
    source: 'skrapp',
    daily_send_limit: 0,
  });
}

function calculateOutboundFitScore(lead: SkrappOutboundLead) {
  let score = Math.max(0, Math.min(Number(lead.confidence_score ?? 60), 100));
  const position = (lead.position || '').toLowerCase();

  if (/\b(founder|ceo|owner|president)\b/.test(position)) score += 5;
  else if (/\b(cto|coo|cmo|vp|head)\b/.test(position)) score += 3;
  else if (/\b(director|manager|lead)\b/.test(position)) score += 1;

  return Math.max(0, Math.min(Math.round(score), 100));
}

function clampLimit(limit?: number) {
  if (!Number.isFinite(limit)) return 25;
  return Math.min(Math.max(Math.floor(Number(limit)), 1), 100);
}

function normalizeEmail(email?: string) {
  return (email || '').trim().toLowerCase();
}

function emailDomain(email?: string) {
  return normalizeEmail(email).split('@')[1] || '';
}

function isValidEmail(email?: string) {
  return Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}
