import crypto from 'node:crypto';
import { db } from './database';

export const LINKEDIN_INTENT_POST_DISCOVERY_AGENT = 'linkedin_intent_post_discovery_agent';
export const LINKEDIN_INTENT_POST_DISCOVERY_RUN_ENTITY = 'linkedin_intent_post_discovery_run';
export const LINKEDIN_INTENT_POST_ENTITY = 'linkedin_intent_post';

const DEFAULT_MODEL = 'gpt-4.1-mini';
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 25;
const DEFAULT_TIMEOUT_MS = 35_000;
const DEFAULT_MARKETS = ['United States', 'United Kingdom', 'Australia', 'United Arab Emirates', 'Canada', 'Europe'];
const MARKET_ALIASES: Record<string, string[]> = {
  'United States': ['united states', 'usa', 'u.s.', 'us', 'america', 'new york', 'california', 'texas', 'florida'],
  'United Kingdom': ['united kingdom', 'uk', 'u.k.', 'england', 'scotland', 'wales', 'northern ireland', 'london'],
  Australia: ['australia', 'australian', 'sydney', 'melbourne', 'brisbane', 'perth'],
  'United Arab Emirates': ['united arab emirates', 'uae', 'u.a.e.', 'dubai', 'abu dhabi', 'sharjah'],
  Canada: ['canada', 'canadian', 'toronto', 'vancouver', 'montreal'],
  Europe: [
    'europe',
    'european union',
    'eu',
    'germany',
    'france',
    'netherlands',
    'spain',
    'italy',
    'ireland',
    'sweden',
    'denmark',
    'norway',
    'finland',
    'switzerland',
    'belgium',
    'austria',
    'poland',
    'portugal',
  ],
};

const BUYER_INTENT_PATTERNS = [
  /\b(we|i|our company|my company|team)\s+(are\s+)?(looking|searching|seeking)\s+for\b/i,
  /\b(we|i|our company|my company|team)\s+need(s|ed)?\b/i,
  /\bcan anyone recommend\b/i,
  /\brecommend(?:ations)?\s+(for|on)\b/i,
  /\bdevelopment partner\b/i,
  /\bsoftware development services\b/i,
  /\boutsourced development team\b/i,
  /\bmvp development\b/i,
  /\bapp development agency\b/i,
  /\bweb development agency\b/i,
];

const SERVICE_INTENT_PATTERNS = [
  /\bdevelopment\b/i,
  /\bsoftware\b/i,
  /\bapp\b/i,
  /\bweb\b/i,
  /\bmvp\b/i,
  /\btech(nology)? partner\b/i,
  /\bagency\b/i,
  /\boutsourced\b/i,
];

const REJECTED_INTENT_PATTERNS = [
  /\bwe specialize\b/i,
  /\bwe build\b/i,
  /\bwe help\b/i,
  /\bour services\b/i,
  /\bservices include\b/i,
  /\bwe offer\b/i,
  /\bpartner you can trust\b/i,
  /\btrusted partner\b/i,
  /\bhire us\b/i,
  /\bbook a call\b/i,
  /\bcontact us\b/i,
  /\bwe are hiring\b/i,
  /\bhiring\b/i,
  /\bjob(s)?\b/i,
  /\bcareer(s)?\b/i,
  /\bvacanc(y|ies)\b/i,
  /\bsenior sales executive\b/i,
  /\bcourse\b/i,
  /\btraining\b/i,
];
const INTENT_PHRASES = [
  'looking for development partner',
  'looking for development agency',
  'need a development partner',
  'need a development agency',
  'looking for app development agency',
  'looking for web development agency',
  'need software development services',
  'recommend a development agency',
  'recommend a software agency',
  'looking for MVP development',
  'looking for a tech partner',
  'need an outsourced development team',
];

export interface LinkedInIntentPostDiscoveryOptions {
  runId?: string;
  limit?: number;
  markets?: string[];
  query?: string;
  dryRun?: boolean;
  now?: Date;
}

export interface LinkedInIntentPost {
  post_url: string;
  poster_name: string;
  poster_profile_url?: string;
  company_name?: string;
  company_url?: string;
  market: string;
  intent_phrase: string;
  post_excerpt: string;
  posted_at?: string;
  source_url: string;
  confidence_score: number;
  risk_notes?: string;
}

export interface LinkedInIntentPostDiscoveryResult {
  success: boolean;
  run_id: string;
  generated_at: string;
  agent_name: typeof LINKEDIN_INTENT_POST_DISCOVERY_AGENT;
  dry_run: boolean;
  markets: string[];
  limit: number;
  found: number;
  stored: number;
  posts: LinkedInIntentPost[];
  task_id?: string;
  error?: string;
}

export async function runLinkedInIntentPostDiscovery(
  options: LinkedInIntentPostDiscoveryOptions = {}
): Promise<LinkedInIntentPostDiscoveryResult> {
  const generatedAt = (options.now || new Date()).toISOString();
  const runId = options.runId || `linkedin-intent-post-discovery-${istDateKey(options.now || new Date())}`;
  const limit = clampLimit(options.limit);
  const markets = normalizeMarkets(options.markets);
  const dryRun = options.dryRun === true;

  const task = await db.agentTasks.create({
    agent_name: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
    entity_type: LINKEDIN_INTENT_POST_DISCOVERY_RUN_ENTITY,
    entity_id: runId,
    status: 'running',
    input: {
      limit,
      markets,
      query: options.query,
      dry_run: dryRun,
      source: 'openai_web_search_public_linkedin_results',
    },
    output: {
      run_id: runId,
      generated_at: generatedAt,
      phase: 'started',
    },
    confidence: 0.5,
    quality_score: 0.5,
    quality_flags: ['linkedin_intent_post_discovery_started'],
    manager_decision: 'linkedin_intent_post_discovery_running',
    requires_human_approval: false,
    started_at: generatedAt,
  });

  try {
    const posts = await discoverPostsWithOpenAi({
      limit,
      markets,
      query: options.query,
      runDate: generatedAt,
    });
    const stored = dryRun ? 0 : await storeDiscoveredPostTasks({ runId, parentTaskId: task.id, posts });
    const success = posts.length > 0;
    const result: LinkedInIntentPostDiscoveryResult = {
      success,
      run_id: runId,
      generated_at: generatedAt,
      agent_name: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
      dry_run: dryRun,
      markets,
      limit,
      found: posts.length,
      stored,
      posts,
      task_id: task.id,
      error: success ? undefined : 'No matching public LinkedIn intent posts were found',
    };

    await db.agentTasks.update(task.id, {
      status: success ? 'completed' : 'needs_review',
      output: result,
      confidence: posts.length ? averageScore(posts) / 100 : 0.2,
      quality_score: posts.length ? averageScore(posts) / 100 : 0.2,
      quality_flags: posts.length ? [] : ['no_public_linkedin_intent_posts_found'],
      manager_decision: posts.length ? 'public_linkedin_intent_posts_found' : 'no_public_linkedin_intent_posts_found',
      completed_at: new Date().toISOString(),
    });

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'LinkedIn intent post discovery failed';
    const result: LinkedInIntentPostDiscoveryResult = {
      success: false,
      run_id: runId,
      generated_at: generatedAt,
      agent_name: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
      dry_run: dryRun,
      markets,
      limit,
      found: 0,
      stored: 0,
      posts: [],
      task_id: task.id,
      error: message,
    };

    await db.agentTasks.update(task.id, {
      status: 'failed',
      error: message,
      output: result,
      confidence: 0.1,
      quality_score: 0.1,
      quality_flags: [`linkedin_intent_post_discovery_failed: ${message.slice(0, 300)}`],
      manager_decision: 'linkedin_intent_post_discovery_failed',
      completed_at: new Date().toISOString(),
    });

    return result;
  }
}

async function discoverPostsWithOpenAi(input: {
  limit: number;
  markets: string[];
  query?: string;
  runDate: string;
}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');

  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.LINKEDIN_INTENT_POST_DISCOVERY_MODEL || DEFAULT_MODEL,
      input: buildPrompt(input),
      tools: [
        {
          type: 'web_search',
          search_context_size: 'medium',
        },
      ],
      tool_choice: 'auto',
      max_output_tokens: Math.max(3500, Math.min(7000, input.limit * 500)),
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(resolveTimeoutMs()),
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new Error(`OpenAI LinkedIn intent post discovery returned HTTP ${response.status}: ${responseText.slice(0, 500)}`);
  }

  const payload = responseText ? JSON.parse(responseText) : null;
  const outputText = extractOpenAiResponseText(payload);
  const citedLinkedInUrls = extractOpenAiCitedLinkedInUrls(payload);
  const parsed = parseJson(outputText);
  return validatePosts(parsed?.posts, input.markets, citedLinkedInUrls).slice(0, input.limit);
}

function buildPrompt(input: { limit: number; markets: string[]; query?: string; runDate: string }) {
  return [
    'You are an Exilence public intent-post discovery agent.',
    'Find public, indexed LinkedIn posts where the author/company appears to be asking for a software development partner, development agency, MVP/app/web development, or outsourced development services.',
    'Use web search only. Do not require login, do not scrape private LinkedIn pages, and do not infer hidden profile data.',
    `Run date: ${input.runDate}.`,
    `Target markets: ${input.markets.join(', ')}.`,
    `Return up to ${input.limit} high-intent posts.`,
    input.query ? `Additional user query: ${input.query}.` : '',
    '',
    'Search intent phrases:',
    ...INTENT_PHRASES.map((phrase) => `- ${phrase}`),
    '',
    'Rules:',
    '- post_url must be the exact public LinkedIn post URL visible from search results. Do not invent, shorten, or use placeholder activity IDs.',
    '- Include poster_profile_url only when it is publicly visible in the search result/source.',
    '- Include company_url only when the company page or website is publicly visible.',
    '- market must be one of the target markets or a specific country/region inside them.',
    '- The post must be from a buyer/requester, not from a development agency promoting its own services.',
    '- The excerpt must show direct buying intent such as asking for recommendations, looking for a partner, or needing development services.',
    '- post_excerpt must be a short paraphrase or snippet showing the buying intent. Do not copy long post text.',
    '- confidence_score should reflect intent strength and source clarity.',
    '- Exclude job seekers, hiring posts, spam, training/course posts, and generic agency self-promotion.',
    '- Return review-ready leads only; this agent does not send messages.',
    '',
    'Return JSON only in this exact shape:',
    JSON.stringify({
      posts: [
        {
          post_url: 'Exact cited LinkedIn post URL from web search annotations',
          poster_name: 'Person or company name',
          poster_profile_url: 'https://www.linkedin.com/in/example',
          company_name: 'Company name if visible',
          company_url: 'https://www.linkedin.com/company/example',
          market: 'United States',
          intent_phrase: 'looking for development partner',
          post_excerpt: 'Short evidence of the development-partner request.',
          posted_at: '2026-06-24',
          source_url: 'Exact cited LinkedIn post URL from web search annotations',
          confidence_score: 82,
          risk_notes: '',
        },
      ],
    }),
  ].filter(Boolean).join('\n');
}

async function storeDiscoveredPostTasks(input: {
  runId: string;
  parentTaskId: string;
  posts: LinkedInIntentPost[];
}) {
  let stored = 0;
  for (const post of input.posts) {
    await db.agentTasks.create({
      agent_name: LINKEDIN_INTENT_POST_DISCOVERY_AGENT,
      entity_type: LINKEDIN_INTENT_POST_ENTITY,
      entity_id: linkedInPostEntityId(post.post_url),
      status: 'needs_review',
      input: {
        run_id: input.runId,
        source: 'public_linkedin_intent_post',
      },
      output: {
        run_id: input.runId,
        post,
      },
      confidence: post.confidence_score / 100,
      quality_score: post.confidence_score / 100,
      quality_flags: post.risk_notes ? [post.risk_notes] : [],
      manager_decision: 'review_public_linkedin_intent_post',
      next_agent: 'manual_review',
      requires_human_approval: true,
      created_by_agent_task_id: input.parentTaskId,
      completed_at: new Date().toISOString(),
    });
    stored += 1;
  }
  return stored;
}

function validatePosts(
  value: unknown,
  markets: string[] = DEFAULT_MARKETS,
  citedLinkedInUrls: Set<string> = new Set()
): LinkedInIntentPost[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const posts: LinkedInIntentPost[] = [];

  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const postUrl = normalizeLinkedInUrl(row.post_url || row.postUrl || row.source_url);
    if (!postUrl || seen.has(postUrl)) continue;
    const sourceUrl = normalizeLinkedInUrl(row.source_url || row.sourceUrl || postUrl) || postUrl;
    if (!isCitedLinkedInUrl(postUrl, sourceUrl, citedLinkedInUrls)) continue;
    const posterName = text(row.poster_name || row.posterName || row.author_name || row.authorName);
    const excerpt = text(row.post_excerpt || row.postExcerpt || row.intent_evidence || row.intentEvidence);
    const market = text(row.market || row.country || row.region);
    if (!posterName || !excerpt || !market) continue;
    if (!isAllowedMarket(market, markets)) continue;
    if (!hasBuyerIntent(excerpt, text(row.intent_phrase || row.intentPhrase))) continue;
    if (isRejectedIntent(excerpt, posterName, text(row.company_name || row.companyName))) continue;

    seen.add(postUrl);
    posts.push({
      post_url: postUrl,
      poster_name: posterName,
      poster_profile_url: normalizeLinkedInUrl(row.poster_profile_url || row.posterProfileUrl || row.author_url || row.authorUrl) || undefined,
      company_name: text(row.company_name || row.companyName) || undefined,
      company_url: normalizeCompanyUrl(row.company_url || row.companyUrl) || undefined,
      market,
      intent_phrase: text(row.intent_phrase || row.intentPhrase) || 'development partner request',
      post_excerpt: excerpt.slice(0, 500),
      posted_at: text(row.posted_at || row.postedAt) || undefined,
      source_url: sourceUrl,
      confidence_score: clampScore(row.confidence_score || row.confidenceScore),
      risk_notes: text(row.risk_notes || row.riskNotes) || undefined,
    });
  }

  return posts.sort((a, b) => b.confidence_score - a.confidence_score);
}

function normalizeLinkedInUrl(value: unknown) {
  const raw = text(value);
  if (!raw) return '';
  if (isPlaceholderLinkedInUrl(raw)) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host !== 'linkedin.com') return '';
    if (!isAllowedLinkedInPath(url.pathname)) return '';
    url.hash = '';
    url.search = '';
    return url.href;
  } catch {
    return '';
  }
}

function isAllowedLinkedInPath(pathname: string) {
  return /^\/(posts|feed\/update|in|company|pulse)\//i.test(pathname);
}

function isPlaceholderLinkedInUrl(raw: string) {
  const normalized = raw.toLowerCase();
  const shortActivityId = normalized.match(/activity[-_:](\d+)/);
  return (
    normalized.includes('/example') ||
    normalized.includes('{real') ||
    normalized.includes('exact cited') ||
    normalized.includes('activity-123') ||
    normalized.includes('activity_123') ||
    normalized.includes('0123456789012345') ||
    normalized.includes('urn:li:activity:123') ||
    Boolean(shortActivityId && shortActivityId[1].length < 15)
  );
}

function isCitedLinkedInUrl(postUrl: string, sourceUrl: string, citedLinkedInUrls: Set<string>) {
  if (citedLinkedInUrls.size === 0) return false;
  return citedLinkedInUrls.has(postUrl) || citedLinkedInUrls.has(sourceUrl);
}

function isAllowedMarket(market: string, targetMarkets: string[]) {
  const normalized = market.toLowerCase();
  const aliases = targetMarkets.flatMap((target) => MARKET_ALIASES[target] || [target.toLowerCase()]);
  return aliases.some((alias) => normalized === alias || normalized.includes(alias));
}

function hasBuyerIntent(excerpt: string, intentPhrase: string) {
  const textToCheck = `${excerpt} ${intentPhrase}`;
  return (
    BUYER_INTENT_PATTERNS.some((pattern) => pattern.test(textToCheck)) &&
    SERVICE_INTENT_PATTERNS.some((pattern) => pattern.test(textToCheck))
  );
}

function isRejectedIntent(excerpt: string, posterName: string, companyName?: string) {
  const textToCheck = `${excerpt} ${posterName} ${companyName || ''}`;
  return REJECTED_INTENT_PATTERNS.some((pattern) => pattern.test(textToCheck));
}

function normalizeCompanyUrl(value: unknown) {
  const raw = text(value);
  if (!raw) return '';
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.hash = '';
    return url.href;
  } catch {
    return '';
  }
}

function linkedInPostEntityId(postUrl: string) {
  return `linkedin-intent-post-${crypto.createHash('sha256').update(postUrl).digest('hex').slice(0, 24)}`;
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

function extractOpenAiCitedLinkedInUrls(payload: unknown) {
  const urls = new Set<string>();
  const visit = (value: unknown, key = '') => {
    if (!value) return;
    if (typeof value === 'string') {
      if (/url|uri|href/i.test(key)) {
        const normalized = normalizeLinkedInUrl(value);
        if (normalized) urls.add(normalized);
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item) => visit(item, key));
      return;
    }
    if (typeof value === 'object') {
      for (const [childKey, childValue] of Object.entries(value as Record<string, unknown>)) {
        visit(childValue, childKey);
      }
    }
  };

  visit(payload);
  return urls;
}

function parseJson(outputText: string) {
  if (!outputText) throw new Error('OpenAI LinkedIn intent post discovery returned no text output');
  try {
    return JSON.parse(outputText);
  } catch {
    const match = outputText.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('OpenAI LinkedIn intent post discovery did not return JSON');
    return JSON.parse(match[0]);
  }
}

function normalizeMarkets(markets?: string[]) {
  const values = Array.isArray(markets) ? markets.map(text).filter(Boolean) : [];
  return values.length ? values.slice(0, 10) : DEFAULT_MARKETS;
}

function clampLimit(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_LIMIT;
  return Math.min(Math.max(Math.floor(parsed), 1), MAX_LIMIT);
}

function clampScore(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 70;
  return Math.min(Math.max(Math.round(parsed), 0), 100);
}

function resolveTimeoutMs() {
  const parsed = Number(process.env.LINKEDIN_INTENT_POST_DISCOVERY_TIMEOUT_MS);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_TIMEOUT_MS;
  return Math.min(Math.max(Math.floor(parsed), 10_000), 50_000);
}

function averageScore(posts: LinkedInIntentPost[]) {
  if (!posts.length) return 0;
  return Math.round(posts.reduce((sum, post) => sum + post.confidence_score, 0) / posts.length);
}

function text(value: unknown) {
  return String(value || '').replace(/\s+/g, ' ').trim();
}

function istDateKey(date: Date) {
  const shifted = new Date(date.getTime() + 330 * 60 * 1000);
  return shifted.toISOString().slice(0, 10);
}
