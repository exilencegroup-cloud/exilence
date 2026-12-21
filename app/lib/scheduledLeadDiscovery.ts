import { db, type AgentTask } from './database';
import { createBusinessOpportunityTasks } from './businessOpportunityAgent';
import {
  buildLeadDiscoveryQualityFlags,
  normalizeLeadDiscoveryRows,
  summarizeLeadDiscoveryRows,
  type LeadDiscoveryRow,
} from './leadDiscoveryStorage';
import {
  buildLeadDiscoveryCodexWorkflowTasks,
  recordCodexOutboundWorkflowTasks,
} from './outboundCodexWorkflows';
import { getOutboundCampaignPreset, listOutboundCampaignPresets, type OutboundCampaignPreset } from './outboundCampaignPresets';
import { searchLeadsByCompany, searchLeadsByDomain, type SkrappLead } from './skrappService';

const LEAD_DISCOVERY_AGENT = 'lead_discovery_agent';
const LEAD_DISCOVERY_ENTITY = 'lead_discovery';
const DEFAULT_SCHEDULED_LIMIT = 25;
const DEFAULT_OPENAI_LEAD_DISCOVERY_MODEL = 'gpt-4.1-mini';
const DEFAULT_OPENAI_DAILY_SEARCH_LIMIT = 25;
const MAX_OPENAI_DAILY_SEARCH_LIMIT = 50;
const OPENAI_DISCOVERY_BATCH_SIZE = 10;
const MAX_OPENAI_DISCOVERY_BATCHES = 5;
const DEFAULT_OPENAI_DISCOVERY_TIMEOUT_MS = 35_000;
const OPENAI_DISCOVERY_CANDIDATE_MULTIPLIER = 4;
const MAX_OPENAI_DISCOVERY_CANDIDATES_PER_BATCH = 30;
const OPENAI_CONTACT_PAGE_VERIFY_CONCURRENCY = 6;
const OPENAI_CONTACT_PAGE_FETCH_TIMEOUT_MS = 6_000;
const DEFAULT_OPENAI_MARKETS = ['United States', 'United Kingdom', 'Canada', 'Australia', 'India'];
const PERSONAL_EMAIL_DOMAINS = new Set([
  'aol.com',
  'gmail.com',
  'googlemail.com',
  'hotmail.com',
  'icloud.com',
  'live.com',
  'mail.com',
  'me.com',
  'msn.com',
  'outlook.com',
  'proton.me',
  'protonmail.com',
  'yahoo.com',
  'ymail.com',
]);
const GENERIC_BUSINESS_EMAIL_LOCAL_PARTS = new Set([
  'admin',
  'bookings',
  'business',
  'contact',
  'customerservice',
  'enquiries',
  'hello',
  'info',
  'inquiries',
  'inquiry',
  'office',
  'partnerships',
  'sales',
  'service',
  'support',
  'team',
]);
const BLOCKED_DISCOVERY_EMAIL_LOCAL_PARTS = new Set([
  'career',
  'careers',
  'cv',
  'hr',
  'hiring',
  'job',
  'jobs',
  'press',
  'privacy',
  'recruiting',
  'recruitment',
  'resume',
  'resumes',
  'talent',
]);

export interface ScheduledLeadDiscoveryResult {
  success: boolean;
  run_id: string;
  generated_at: string;
  source: 'vercel_cron_sales_channel';
  source_type: 'rows_json' | 'skrapp' | 'google_places' | 'source_url' | 'openai_web_search' | 'none';
  stored: number;
  task_id?: string;
  status?: string;
  error?: string;
  summary?: ReturnType<typeof summarizeLeadDiscoveryRows>;
  opportunities?: Awaited<ReturnType<typeof createBusinessOpportunityTasks>> | null;
  downstream_errors?: Array<{ stage: string; error: string }>;
}

interface ScheduledSkrappQuery {
  domain?: string;
  company?: string;
  limit?: number;
  country?: string;
  industry?: string;
  source_url?: string;
  public_contact_route?: string;
  recommended_campaign?: string;
  fit_rationale?: string;
  suggested_exilence_offer_angle?: string;
  campaignPresetId?: string;
  campaign_preset_id?: string;
}

interface OpenAiDiscoveryBatch {
  preset: OutboundCampaignPreset;
  limit: number;
}

export async function runScheduledLeadDiscoveryImport(options: {
  now?: Date;
  source?: 'vercel_cron_sales_channel';
} = {}): Promise<ScheduledLeadDiscoveryResult> {
  const generatedAt = (options.now || new Date()).toISOString();
  const runId = `sales-channel-lead-discovery-${istDateKey(options.now || new Date())}`;
  const base = {
    run_id: runId,
    generated_at: generatedAt,
    source: 'vercel_cron_sales_channel' as const,
  };

  try {
    const configured = await loadConfiguredLeadDiscoveryRows({
      runId,
      runDate: generatedAt,
    });

    if (configured.sourceType === 'none') {
      const task = await recordScheduledLeadDiscoveryFailure({
        runId,
        generatedAt,
        managerDecision: 'lead_discovery_source_not_configured',
        error: 'No scheduled lead discovery source is configured',
        qualityFlags: [
          'No scheduled lead discovery source is configured. Configure LEAD_DISCOVERY_CRON_ROWS_JSON, LEAD_DISCOVERY_CRON_SKRAPP_QUERIES_JSON, LEAD_DISCOVERY_CRON_SOURCE_URL, SALES_CHANNEL_SKRAPP_QUERIES, or enable LEAD_DISCOVERY_CRON_OPENAI_ENABLED with OPENAI_API_KEY.',
        ],
      });

      return {
        ...base,
        success: false,
        source_type: 'none',
        stored: 0,
        task_id: task.id,
        status: task.status,
        error: 'No scheduled lead discovery source is configured',
      };
    }

    const rows = normalizeLeadDiscoveryRows({
      rows: configured.rows,
      runId,
      runDate: generatedAt,
    });
    const summary = summarizeLeadDiscoveryRows(rows);
    const qualityFlags = buildLeadDiscoveryQualityFlags(rows);
    const qualityScore = summary.totalRows
      ? Math.max(0.2, Math.min(1, summary.averageConfidence / 100))
      : 0.2;
    const completedAt = new Date().toISOString();
    const task = await upsertScheduledLeadDiscoveryTask({
      agent_name: LEAD_DISCOVERY_AGENT,
      entity_type: LEAD_DISCOVERY_ENTITY,
      entity_id: runId,
      status: summary.totalRows > 0 ? 'completed' : 'needs_review',
      input: {
        source: 'vercel_cron_sales_channel',
        source_type: configured.sourceType,
        submitted_rows: configured.rows.length,
      },
      output: {
        run_id: runId,
        run_date: generatedAt,
        summary,
        rows,
      },
      confidence: qualityScore,
      quality_score: qualityScore,
      quality_flags: qualityFlags,
      manager_decision: qualityFlags.length > 0
        ? 'stored_with_quality_warnings'
        : 'ready_for_campaign_review',
      requires_human_approval: false,
      completed_at: completedAt,
    });

    if (rows.length > 0) {
      await recordCodexOutboundWorkflowTasks(buildLeadDiscoveryCodexWorkflowTasks({
        runId,
        rows,
        summary,
        sourceTaskId: task.id,
        completedAt,
      }));
    }

    const downstreamErrors: Array<{ stage: string; error: string }> = [];
    let opportunities: ScheduledLeadDiscoveryResult['opportunities'] = null;

    if (rows.length > 0) {
      try {
        opportunities = await createBusinessOpportunityTasks(rows, {
          runId,
          sourceTaskId: task.id,
        });
      } catch (error) {
        downstreamErrors.push({
          stage: 'opportunity_import',
          error: error instanceof Error ? error.message : 'Unknown opportunity import error',
        });
      }
    }

    if (downstreamErrors.length > 0) {
      await db.agentTasks.update(task.id, {
        status: 'needs_review',
        output: {
          ...(task.output || {}),
          downstream_errors: downstreamErrors,
        },
        quality_flags: [
          ...(task.quality_flags || []),
          ...downstreamErrors.map((error) => `${error.stage}: ${error.error}`),
        ],
        manager_decision: 'stored_with_downstream_errors',
      });
    }

    return {
      ...base,
      success: rows.length > 0 && downstreamErrors.length === 0,
      source_type: configured.sourceType,
      stored: rows.length,
      task_id: task.id,
      status: downstreamErrors.length > 0 ? 'needs_review' : task.status,
      summary,
      opportunities,
      downstream_errors: downstreamErrors,
      error: rows.length > 0 ? undefined : 'Scheduled lead discovery source returned zero rows',
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Scheduled lead discovery failed';
    const task = await recordScheduledLeadDiscoveryFailure({
      runId,
      generatedAt,
      managerDecision: 'lead_discovery_source_failed',
      error: message,
      qualityFlags: [`Scheduled lead discovery source failed: ${message}`],
    });

    return {
      ...base,
      success: false,
      source_type: 'none',
      stored: 0,
      task_id: task.id,
      status: task.status,
      error: message,
    };
  }
}

async function loadConfiguredLeadDiscoveryRows(input: {
  runId: string;
  runDate: string;
}): Promise<{
  sourceType: ScheduledLeadDiscoveryResult['source_type'];
  rows: any[];
}> {
  const rowsJson = process.env.LEAD_DISCOVERY_CRON_ROWS_JSON;
  if (rowsJson?.trim()) {
    return {
      sourceType: 'rows_json',
      rows: parseRowsJson(rowsJson),
    };
  }

  const skrappQueriesJson =
    process.env.LEAD_DISCOVERY_CRON_SKRAPP_QUERIES_JSON ||
    process.env.SALES_CHANNEL_SKRAPP_QUERIES;
  if (skrappQueriesJson?.trim()) {
    const queries = parseSkrappQueries(skrappQueriesJson);
    const rows = await loadSkrappRows(queries, input);
    return {
      sourceType: 'skrapp',
      rows,
    };
  }

  // Keep the active campaign runnable after deployment even when optional
  // query configuration is absent. A configured query still takes priority.
  if (process.env.SKRAPP_API_KEY) {
    const rows = await loadSkrappRows([
      { company: 'recruitment agency', country: 'UK', industry: 'Recruitment / Staffing', limit: 10, campaign_preset_id: 'recruitment_staffing' },
      { company: 'staffing agency', country: 'US', industry: 'Recruitment / Staffing', limit: 10, campaign_preset_id: 'recruitment_staffing' },
      { company: 'recruitment agency', country: 'Canada', industry: 'Recruitment / Staffing', limit: 10, campaign_preset_id: 'recruitment_staffing' },
      { company: 'staffing agency', country: 'Australia', industry: 'Recruitment / Staffing', limit: 10, campaign_preset_id: 'recruitment_staffing' },
    ], input);
    return { sourceType: 'skrapp', rows };
  }

  if (process.env.GOOGLE_MAPS_API_KEY) {
    return {
      sourceType: 'google_places',
      rows: await loadGooglePlacesRows(input),
    };
  }

  const sourceUrl = process.env.LEAD_DISCOVERY_CRON_SOURCE_URL;
  if (sourceUrl?.trim()) {
    return {
      sourceType: 'source_url',
      rows: await fetchRowsFromSource(sourceUrl.trim()),
    };
  }

  if (isEnabled(process.env.LEAD_DISCOVERY_CRON_OPENAI_ENABLED)) {
    return {
      sourceType: 'openai_web_search',
      rows: await loadOpenAiWebSearchRows(input),
    };
  }

  return {
    sourceType: 'none',
    rows: [],
  };
}

async function loadGooglePlacesRows(input: { runId: string; runDate: string }) {
  const queries = [
    ['recruitment agency', 'UK'],
    ['staffing agency', 'United States'],
    ['recruitment agency', 'Canada'],
    ['staffing agency', 'Australia'],
  ];
  const rows: any[] = [];
  for (const [term, country] of queries) {
    const response = await fetch(`https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(`${term} ${country}`)}&key=${encodeURIComponent(process.env.GOOGLE_MAPS_API_KEY || '')}`);
    if (!response.ok) throw new Error(`Google Places request failed: ${response.status}`);
    const payload = await response.json() as { status?: string; results?: Array<Record<string, any>> };
    if (payload.status && !['OK', 'ZERO_RESULTS'].includes(payload.status)) throw new Error(`Google Places returned ${payload.status}`);
    for (const place of payload.results || []) {
      const website = typeof place.website === 'string' ? place.website : '';
      const company = typeof place.name === 'string' ? place.name : '';
      if (!company) continue;
      rows.push({
        run_date: input.runDate,
        run_id: input.runId,
        company_name: company,
        website,
        country,
        industry: 'Recruitment / Staffing',
        source_url: typeof place.url === 'string' ? place.url : website,
        public_contact_route: website,
        publicly_listed_business_email: '',
        business_summary: typeof place.formatted_address === 'string' ? place.formatted_address : '',
        fit_rationale: 'Google Business listing matched the active recruitment and staffing campaign.',
        suggested_exilence_offer_angle: 'Free Recruitment Workflow Audit focused on inquiry response and manual follow-up.',
        confidence_score: 55,
        risk_notes: 'Company discovered from Google Business listing; a public business email still needs to be found and verified.',
        recommended_campaign: 'recruitment_staffing',
      });
    }
  }
  const verifiedRows = await mapWithConcurrency(
    rows,
    OPENAI_CONTACT_PAGE_VERIFY_CONCURRENCY,
    (row) => verifyOpenAiLeadDiscoveryEmail(row)
  );
  return verifiedRows.filter((row) => Boolean(
    row.publicly_listed_business_email && emailDomainMatchesWebsite(row)
  ));
}

function parseRowsJson(raw: string) {
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed?.rows)) return parsed.rows;
  if (Array.isArray(parsed?.adminRecord?.rows)) return parsed.adminRecord.rows;
  throw new Error('LEAD_DISCOVERY_CRON_ROWS_JSON must be a JSON array or an object with rows');
}

function parseSkrappQueries(raw: string): ScheduledSkrappQuery[] {
  const parsed = JSON.parse(raw);
  const queries: unknown[] = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.queries) ? parsed.queries : [];

  if (!queries.length) {
    throw new Error('LEAD_DISCOVERY_CRON_SKRAPP_QUERIES_JSON must include at least one query');
  }

  const normalized: ScheduledSkrappQuery[] = queries.map((query) => {
    const value = query && typeof query === 'object' ? query as Record<string, unknown> : {};
    return {
      ...value,
      domain: text(value.domain),
      company: text(value.company),
    };
  });

  return normalized.filter((query) => Boolean(query.domain || query.company));
}

async function loadSkrappRows(
  queries: ScheduledSkrappQuery[],
  input: { runId: string; runDate: string }
) {
  const rows: any[] = [];

  for (const query of queries) {
    const limit = clampLimit(query.limit);
    const result = query.domain
      ? await searchLeadsByDomain(query.domain, limit)
      : await searchLeadsByCompany(query.company || '', limit);

    rows.push(...result.data.map((lead) => mapSkrappLeadToLeadDiscoveryRow(lead, query, input)));
  }

  return rows;
}

function mapSkrappLeadToLeadDiscoveryRow(
  lead: SkrappLead,
  query: ScheduledSkrappQuery,
  input: { runId: string; runDate: string }
): Partial<LeadDiscoveryRow> {
  const preset = getOutboundCampaignPreset(query.campaignPresetId || query.campaign_preset_id);
  const domain = query.domain || emailDomain(lead.email);
  const website = domain ? normalizeUrl(domain) : '';
  const company = text(lead.company || query.company || domain);
  const title = text(lead.position);

  return {
    run_date: input.runDate,
    run_id: input.runId,
    company_name: company,
    website,
    country: text(query.country),
    industry: text(query.industry || preset?.industry),
    source_url: normalizeUrl(query.source_url || website || lead.linkedin_url),
    public_contact_route: normalizeUrl(query.public_contact_route || website),
    publicly_listed_business_email: lead.email,
    public_company_social_url: normalizeUrl(lead.linkedin_url),
    fit_rationale: text(query.fit_rationale) ||
      `${company || 'This business'} has a public business contact for ${title || 'a relevant operator'} that can be assessed for AI sales, marketing, or operations automation fit.`,
    suggested_exilence_offer_angle: text(query.suggested_exilence_offer_angle || preset?.messageAngle) ||
      'Start with a lightweight AI automation audit focused on visible revenue, support, and operations workflows.',
    confidence_score: lead.confidence_score ?? 70,
    risk_notes: 'Skrapp contact data with company context and a public business email.',
    recommended_campaign: text(query.recommended_campaign || preset?.id) || 'scheduled_skrapp_discovery',
    status: 'discovered',
  };
}

async function loadOpenAiWebSearchRows(input: {
  runId: string;
  runDate: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey?.trim()) {
    throw new Error('OPENAI_API_KEY is required when LEAD_DISCOVERY_CRON_OPENAI_ENABLED is true');
  }

  const limit = clampOpenAiDailyLimit(process.env.LEAD_DISCOVERY_DAILY_SEARCH_LIMIT);
  const model = text(process.env.LEAD_DISCOVERY_OPENAI_MODEL) || DEFAULT_OPENAI_LEAD_DISCOVERY_MODEL;
  const markets = parseCsv(process.env.LEAD_DISCOVERY_CRON_MARKETS, DEFAULT_OPENAI_MARKETS);
  const batches = buildOpenAiDiscoveryBatches({
    runDate: input.runDate,
    targetLimit: limit,
  });
  const rows: Partial<LeadDiscoveryRow>[] = [];
  const seen = new Set<string>();
  const errors: string[] = [];

  const batchResults = await Promise.allSettled(
    batches.map((batch) =>
      loadOpenAiWebSearchBatchRows({
        apiKey: apiKey.trim(),
        model,
        runDate: input.runDate,
        markets,
        batch,
        rowInput: input,
      })
    )
  );

  batchResults.forEach((result, index) => {
    const batch = batches[index];
    if (result.status === 'rejected') {
      errors.push(`${batch?.preset.id || 'unknown'}: ${result.reason instanceof Error ? result.reason.message : 'OpenAI batch failed'}`);
      return;
    }

    const batchRows = result.value;
    for (const row of batchRows) {
      const key = uniqueOpenAiLeadKey(row);
      if (!key || seen.has(key)) continue;

      seen.add(key);
      rows.push(row);
      if (!(rows.length < limit)) break;
    }
  });

  if (!rows.length && errors.length) {
    throw new Error(`OpenAI lead discovery failed across all batches: ${errors.join(' | ').slice(0, 700)}`);
  }

  return rows.slice(0, limit);
}

async function loadOpenAiWebSearchBatchRows(input: {
  apiKey: string;
  model: string;
  runDate: string;
  markets: string[];
  batch: OpenAiDiscoveryBatch;
  rowInput: { runId: string; runDate: string };
}) {
  const candidateLimit = openAiCandidateLimit(input.batch.limit);
  const maxOutputTokens = Math.max(3500, Math.min(7000, candidateLimit * 450));
  const prompt = buildOpenAiLeadDiscoveryPrompt({
    runDate: input.runDate,
    limit: input.batch.limit,
    candidateLimit,
    markets: input.markets,
    batch: input.batch,
  });

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${input.apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: input.model,
      input: prompt,
      tools: [
        {
          type: 'web_search',
          search_context_size: 'low',
        },
      ],
      tool_choice: 'auto',
      max_output_tokens: maxOutputTokens,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(resolveOpenAiDiscoveryTimeoutMs()),
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(`OpenAI lead discovery returned HTTP ${response.status}: ${responseText.slice(0, 500)}`);
  }

  const payload = responseText ? JSON.parse(responseText) : null;
  const outputText = extractOpenAiResponseText(payload);
  const parsed = parseOpenAiLeadDiscoveryJson(outputText);

  return validateOpenAiLeadDiscoveryRows(parsed?.rows, input.rowInput);
}

function buildOpenAiLeadDiscoveryPrompt(input: {
  runDate: string;
  limit: number;
  candidateLimit: number;
  markets: string[];
  batch: OpenAiDiscoveryBatch;
}) {
  const preset = input.batch.preset;
  const targetMarkets = preset.targetMarkets?.length ? preset.targetMarkets : input.markets;
  const fallbackCampaigns = rotateOpenAiCampaignTargets(input.runDate)
    .slice(0, 5)
    .map((candidate) => ({
      id: candidate.id,
      industry: candidate.industry,
      audience: candidate.audience,
      offer: candidate.offer,
      pain_points: candidate.painPoints,
      search_terms: candidate.defaultSearchTerms,
    }));
  const campaignBrief = {
    id: preset.id,
    industry: preset.industry,
    audience: preset.audience,
    offer: preset.offer,
    message_angle: preset.messageAngle,
    search_terms: preset.defaultSearchTerms,
    pain_points: preset.painPoints,
    target_markets: preset.targetMarkets,
    company_size: preset.companySize,
  };

  return [
    'You are Exilence lead discovery research for a live outbound automation.',
    `Find at least ${input.candidateLimit} current candidate companies; the system will keep up to ${input.limit} rows after independent public email verification.`,
    `Run date: ${input.runDate}.`,
    `Target markets: ${targetMarkets.join(', ')}.`,
    `Primary campaign target: ${JSON.stringify(campaignBrief)}.`,
    `High-yield fallback campaign targets, if the primary campaign has weak public email coverage: ${JSON.stringify(fallbackCampaigns)}.`,
    '',
    'Rules:',
    '- Use web search to find public company websites and public contact pages only.',
    '- Prioritize contact pages that are likely to publish a generic business email such as info@, hello@, contact@, sales@, support@, team@, office@, enquiries@, or partnerships@.',
    '- If a generic business email is visible on the public source page, include it. If not visible, leave publicly_listed_business_email blank but still include the best contact page URL so the verifier can inspect it.',
    '- The email domain should match the website domain. If it does not, leave publicly_listed_business_email blank.',
    '- Prefer SMB and mid-market businesses that are reachable buyers; avoid very large enterprise brands unless a public business inquiry mailbox is clearly listed.',
    '- Use the campaign offer and pain points to write a practical, business-specific fit_rationale and suggested_exilence_offer_angle.',
    '- Never guess an email. Leave publicly_listed_business_email blank when no public business email is visible.',
    '- Do not include personal inbox providers, private addresses, or scraped-only contacts.',
    '- source_url must be the public page that supports the company/contact context; prefer the contact page over a homepage.',
    '- public_contact_route should be a contact page URL when available, otherwise the website URL.',
    '- confidence_score should be 75 or higher only when website/contact route and business email are both public-source supported.',
    '- risk_notes should be empty for normal public business sources; include a concise risk only for concrete issues.',
    '',
    'Return JSON only in this exact shape:',
    JSON.stringify({
      rows: [
        {
          company_name: 'Company name',
          website: 'https://example.com',
          country: 'United States',
          industry: preset.industry,
          employee_range: preset.companySize || '10-100 employees',
          contact_name: 'Contact name when publicly available',
          job_title: 'Founder or Operations Manager',
          source_url: 'https://example.com/contact',
          public_contact_route: 'https://example.com/contact',
          publicly_listed_business_email: 'hello@example.com',
          public_company_social_url: 'https://www.linkedin.com/company/example',
          fit_rationale: 'One sentence on why the business is a fit.',
          suggested_exilence_offer_angle: 'One sentence outreach angle.',
          confidence_score: 82,
          risk_notes: '',
          recommended_campaign: preset.id,
          status: 'discovered',
        },
      ],
    }),
  ].join('\n');
}

function openAiCandidateLimit(targetLimit: number) {
  return Math.max(
    targetLimit,
    Math.min(MAX_OPENAI_DISCOVERY_CANDIDATES_PER_BATCH, targetLimit * OPENAI_DISCOVERY_CANDIDATE_MULTIPLIER)
  );
}

function buildOpenAiDiscoveryBatches(input: {
  runDate: string;
  targetLimit: number;
}): OpenAiDiscoveryBatch[] {
  const requestedPresetId = text(process.env.LEAD_DISCOVERY_CAMPAIGN_PRESET_ID);
  const allPresets = rotateOpenAiCampaignTargets(input.runDate);
  const requestedPreset = requestedPresetId ? getOutboundCampaignPreset(requestedPresetId) : undefined;
  const presets = requestedPreset ? [requestedPreset] : allPresets;
  const batchCount = Math.min(
    MAX_OPENAI_DISCOVERY_BATCHES,
    presets.length,
    Math.ceil(input.targetLimit / OPENAI_DISCOVERY_BATCH_SIZE)
  );
  let remaining = input.targetLimit;

  return presets.slice(0, batchCount).map((preset) => {
    const limit = Math.min(OPENAI_DISCOVERY_BATCH_SIZE, remaining);
    remaining = Math.max(0, remaining - limit);

    return {
      preset,
      limit,
    };
  }).filter((batch) => batch.limit > 0);
}

function rotateOpenAiCampaignTargets(runDate: string) {
  const presets = listOutboundCampaignPresets();
  if (!presets.length) return [];

  const dayNumber = Math.floor(new Date(runDate).getTime() / 86_400_000);
  const start = Number.isFinite(dayNumber) ? Math.abs(dayNumber) % presets.length : 0;
  return presets.map((_, offset) => presets[(start + offset) % presets.length]).filter(Boolean);
}

function extractOpenAiResponseText(payload: any) {
  if (typeof payload?.output_text === 'string') return payload.output_text;

  const parts: string[] = [];
  const output = Array.isArray(payload?.output) ? payload.output : [];
  for (const item of output) {
    const content = Array.isArray(item?.content) ? item.content : [];
    for (const entry of content) {
      if (typeof entry?.text === 'string') parts.push(entry.text);
      if (typeof entry?.content === 'string') parts.push(entry.content);
    }
  }

  return parts.join('\n').trim();
}

function parseOpenAiLeadDiscoveryJson(outputText: string) {
  if (!outputText) {
    throw new Error('OpenAI lead discovery returned no text output');
  }

  try {
    return JSON.parse(outputText);
  } catch {
    const match = outputText.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('OpenAI lead discovery did not return JSON');
    return JSON.parse(match[0]);
  }
}

function clampOpenAiDailyLimit(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_OPENAI_DAILY_SEARCH_LIMIT;
  return Math.min(Math.max(Math.floor(parsed), 1), MAX_OPENAI_DAILY_SEARCH_LIMIT);
}

function resolveOpenAiDiscoveryTimeoutMs() {
  const parsed = Number(process.env.LEAD_DISCOVERY_OPENAI_REQUEST_TIMEOUT_MS);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_OPENAI_DISCOVERY_TIMEOUT_MS;
  return Math.min(Math.max(Math.floor(parsed), 10_000), 45_000);
}

function clampScoreValue(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 70;
  return Math.min(Math.max(Math.round(parsed), 0), 100);
}

async function validateOpenAiLeadDiscoveryRows(
  rows: unknown,
  input: { runId: string; runDate: string }
): Promise<Partial<LeadDiscoveryRow>[]> {
  if (!Array.isArray(rows)) return [];

  const accepted: Partial<LeadDiscoveryRow>[] = [];
  const mappedRows = rows
    .map((row) => mapOpenAiLeadDiscoveryRow(row, input))
    .filter((row) => Boolean(row.company_name && row.website && row.source_url && row.public_contact_route));
  const verifiedRows = await mapWithConcurrency(
    mappedRows,
    OPENAI_CONTACT_PAGE_VERIFY_CONCURRENCY,
    (row) => verifyOpenAiLeadDiscoveryEmail(row)
  );

  for (const verified of verifiedRows) {
    if (!verified.publicly_listed_business_email || !emailDomainMatchesWebsite(verified)) continue;

    accepted.push(verified);
  }

  return accepted;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workerCount = Math.max(1, Math.min(concurrency, items.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index], index);
    }
  });

  await Promise.all(workers);
  return results;
}

function mapOpenAiLeadDiscoveryRow(
  row: unknown,
  input: { runId: string; runDate: string }
): Partial<LeadDiscoveryRow> {
  const value = row && typeof row === 'object' ? row as Record<string, unknown> : {};
  const email = normalizeBusinessEmail(value.publicly_listed_business_email || value.business_email || value.email);
  const contactName = text(value.contact_name || value.contactName || value.person_name || value.personName);
  const jobTitle = text(value.job_title || value.jobTitle || value.position || value.title);
  const website = normalizeUrl(value.website);
  const sourceUrl = normalizeUrl(value.source_url || value.sourceUrl || value.public_contact_route || website);
  const contactRoute = normalizeUrl(value.public_contact_route || value.publicContactRoute || sourceUrl || website);
  const confidence = clampScoreValue(value.confidence_score ?? value.confidenceScore);
  const sourceBackedConfidence = email && sourceUrl && contactRoute
    ? Math.max(confidence, 75)
    : Math.min(confidence, 74);

  return {
    run_date: input.runDate,
    run_id: input.runId,
    company_name: text(value.company_name || value.companyName),
    website,
    country: text(value.country),
    industry: text(value.industry),
    source_url: sourceUrl,
    public_contact_route: contactRoute,
    publicly_listed_business_email: email,
    contact_name: contactName,
    job_title: jobTitle,
    public_company_social_url: normalizeUrl(value.public_company_social_url || value.social_url || value.linkedin_url),
    fit_rationale: text(value.fit_rationale || value.fitRationale),
    suggested_exilence_offer_angle: text(value.suggested_exilence_offer_angle || value.offer_angle),
    confidence_score: sourceBackedConfidence,
    risk_notes: sanitizeOpenAiRiskNotes(value.risk_notes || value.riskNotes),
    recommended_campaign: text(value.recommended_campaign || value.recommendedCampaign) || 'openai_web_search',
    status: text(value.status) || 'discovered',
  };
}

async function verifyOpenAiLeadDiscoveryEmail(row: Partial<LeadDiscoveryRow>): Promise<Partial<LeadDiscoveryRow>> {
  if (
    row.publicly_listed_business_email &&
    emailDomainMatchesWebsite(row) &&
    isGenericBusinessEmail(row.publicly_listed_business_email)
  ) {
    return {
      ...row,
      confidence_score: Math.max(clampScoreValue(row.confidence_score), 78),
      risk_notes: sanitizeOpenAiRiskNotes(row.risk_notes),
    };
  }

  const verified = await findPublicDecisionMakerEmail(row) || await findPublicGenericBusinessEmail(row);
  if (!verified) return row;

  return {
    ...row,
    source_url: verified.sourceUrl || row.source_url,
    public_contact_route: verified.sourceUrl || row.public_contact_route,
    publicly_listed_business_email: verified.email,
    confidence_score: Math.max(clampScoreValue(row.confidence_score), 78),
    risk_notes: '',
  };
}

async function findPublicDecisionMakerEmail(row: Partial<LeadDiscoveryRow>) {
  const websiteDomain = domainFromUrl(row.website);
  if (!websiteDomain) return null;
  const urls = uniqueStrings([row.source_url, row.public_contact_route, row.website].map((value) => normalizeUrl(value)));
  for (const url of urls) {
    const body = await fetchPublicContactPageText(url);
    if (!body) continue;
    const email = extractNamedBusinessEmail(body, websiteDomain);
    if (email) return { email, sourceUrl: url };
  }
  return null;
}

async function findPublicGenericBusinessEmail(row: Partial<LeadDiscoveryRow>) {
  const websiteDomain = domainFromUrl(row.website);
  if (!websiteDomain) return null;

  const urls = uniqueStrings([
    row.source_url,
    row.public_contact_route,
    row.website,
  ].map((value) => normalizeUrl(value)));

  for (const url of urls) {
    const body = await fetchPublicContactPageText(url);
    if (!body) continue;

    const email = extractBestGenericBusinessEmail(body, websiteDomain);
    if (email) return { email, sourceUrl: url };
  }

  return null;
}

async function fetchPublicContactPageText(url: string) {
  if (!url) return '';

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5',
        'user-agent': 'ExilenceLeadDiscovery/1.0 (+https://exilence.tech)',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(OPENAI_CONTACT_PAGE_FETCH_TIMEOUT_MS),
    });
    if (!response.ok) return '';

    return (await response.text()).slice(0, 350_000);
  } catch {
    return '';
  }
}

function extractBestGenericBusinessEmail(body: string, websiteDomain: string) {
  const matches = body.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || [];
  const normalized = uniqueStrings(matches.map((email) => normalizeBusinessEmail(decodeEmailCandidate(email))));

  return normalized.find((email) => {
    if (!email) return false;
    if (!isGenericBusinessEmail(email)) return false;

    const candidateDomain = emailDomain(email).toLowerCase();
    return (
      candidateDomain === websiteDomain ||
      candidateDomain.endsWith(`.${websiteDomain}`) ||
      websiteDomain.endsWith(`.${candidateDomain}`)
    );
  }) || '';
}

function extractNamedBusinessEmail(body: string, websiteDomain: string) {
  const emails = uniqueStrings((body.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []).map((email) => normalizeBusinessEmail(email)));
  const roleEvidence = /founder|owner|director|head of recruitment|recruitment manager|operations manager|managing director/i.test(body);
  if (!roleEvidence) return '';
  return emails.find((email) => {
    const local = email.split('@')[0]?.toLowerCase() || '';
    return email && emailDomain(email).toLowerCase() === websiteDomain &&
      !isGenericBusinessEmail(email) && !['careers', 'jobs', 'hr', 'press', 'privacy'].includes(local);
  }) || '';
}

function decodeEmailCandidate(value: string) {
  return value
    .replace(/^mailto:/i, '')
    .replace(/%40/gi, '@')
    .replace(/&#64;/gi, '@')
    .replace(/&commat;/gi, '@')
    .replace(/[?].*$/, '')
    .trim();
}

function isGenericBusinessEmail(email: string) {
  const localPart = email.split('@')[0]?.toLowerCase().replace(/[^a-z]/g, '') || '';
  if (!localPart || BLOCKED_DISCOVERY_EMAIL_LOCAL_PARTS.has(localPart)) return false;
  return GENERIC_BUSINESS_EMAIL_LOCAL_PARTS.has(localPart);
}

function normalizeBusinessEmail(value: unknown) {
  const email = text(value).toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return '';

  const domain = emailDomain(email).toLowerCase();
  if (!domain || PERSONAL_EMAIL_DOMAINS.has(domain)) return '';

  return email;
}

function emailDomainMatchesWebsite(row: Partial<LeadDiscoveryRow>) {
  const emailDomainValue = emailDomain(row.publicly_listed_business_email).toLowerCase();
  const websiteDomain = domainFromUrl(row.website);

  if (!emailDomainValue || !websiteDomain) return false;
  return (
    emailDomainValue === websiteDomain ||
    emailDomainValue.endsWith(`.${websiteDomain}`) ||
    websiteDomain.endsWith(`.${emailDomainValue}`)
  );
}

function uniqueOpenAiLeadKey(row: Partial<LeadDiscoveryRow>) {
  return [
    domainFromUrl(row.website),
    emailDomain(row.publicly_listed_business_email).toLowerCase(),
    text(row.publicly_listed_business_email).toLowerCase(),
    text(row.company_name).toLowerCase(),
  ].filter(Boolean).join('|');
}

function domainFromUrl(value: unknown) {
  const url = normalizeUrl(value);
  if (!url) return '';

  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return text(value).toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
}

function appendRiskNote(existing: unknown, note: string) {
  const current = text(existing);
  return current ? `${current}; ${note}` : note;
}

function sanitizeOpenAiRiskNotes(value: unknown) {
  const notes = text(value);
  if (!notes) return '';
  return notes
    .replace(/\b(verify|confirm|validate|validation)\b/gi, 'source-check')
    .replace(/\s+/g, ' ')
    .slice(0, 240);
}

function parseCsv(raw: unknown, fallback: string[]) {
  const values = text(raw)
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  return values.length ? values : fallback;
}

function uniqueStrings(values: unknown[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const normalized = text(value);
    const key = normalized.toLowerCase();
    if (!normalized || seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }

  return result;
}

function isEnabled(value: unknown) {
  return ['1', 'true', 'yes', 'on'].includes(text(value).toLowerCase());
}

async function fetchRowsFromSource(sourceUrl: string) {
  const headers: Record<string, string> = {
    accept: 'application/json',
  };
  const secret = process.env.LEAD_DISCOVERY_CRON_SOURCE_SECRET;
  if (secret?.trim()) {
    headers.authorization = `Bearer ${secret.trim()}`;
    headers['x-automation-secret'] = secret.trim();
  }

  const response = await fetch(sourceUrl, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  const textBody = await response.text();

  if (!response.ok) {
    throw new Error(`Lead discovery source returned HTTP ${response.status}: ${textBody.slice(0, 500)}`);
  }

  const parsed = textBody ? JSON.parse(textBody) : null;
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed?.rows)) return parsed.rows;
  if (Array.isArray(parsed?.data)) return parsed.data;
  if (Array.isArray(parsed?.adminRecord?.rows)) return parsed.adminRecord.rows;
  throw new Error('Lead discovery source response must be a JSON array or include rows/data');
}

async function recordScheduledLeadDiscoveryFailure(input: {
  runId: string;
  generatedAt: string;
  managerDecision: string;
  error: string;
  qualityFlags: string[];
}) {
  const task = await upsertScheduledLeadDiscoveryTask({
    agent_name: LEAD_DISCOVERY_AGENT,
    entity_type: LEAD_DISCOVERY_ENTITY,
    entity_id: input.runId,
    status: 'needs_review',
    input: {
      source: 'vercel_cron_sales_channel',
      source_type: 'none',
    },
    output: {
      run_id: input.runId,
      run_date: input.generatedAt,
      summary: summarizeLeadDiscoveryRows([]),
      rows: [],
    },
    confidence: 0.2,
    quality_score: 0.2,
    quality_flags: input.qualityFlags,
    manager_decision: input.managerDecision,
    requires_human_approval: true,
    error: input.error,
    completed_at: undefined,
  });

  return task;
}

async function upsertScheduledLeadDiscoveryTask(
  taskPayload: Parameters<typeof db.agentTasks.create>[0]
): Promise<AgentTask> {
  const existing = await db.agentTasks.list({
    agentName: taskPayload.agent_name,
    entityType: taskPayload.entity_type,
    entityId: taskPayload.entity_id,
    limit: 1,
  });

  if (existing[0]?.id) {
    const updated = await db.agentTasks.update(existing[0].id, taskPayload);
    return updated || existing[0];
  }

  return db.agentTasks.create(taskPayload);
}

function istDateKey(now: Date) {
  const shifted = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}

function clampLimit(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_SCHEDULED_LIMIT;
  return Math.min(Math.max(Math.floor(parsed), 1), 100);
}

function normalizeUrl(value: unknown) {
  const url = text(value);
  if (!url) return '';
  return /^https?:\/\//i.test(url) ? url : url.includes('.') ? `https://${url}` : url;
}

function emailDomain(email?: string) {
  return text(email).split('@')[1] || '';
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : value == null ? '' : String(value).trim();
}
