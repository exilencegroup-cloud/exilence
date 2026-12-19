import { blogPosts } from '../data/blogPosts';
import { caseStudiesData } from '../data/caseStudyData';
import { aiGuidePages, allIndustrySolutionPages } from '../data/seoLandingPages';
import { db, type AgentTask } from './database';

export const SEO_INTELLIGENCE_AGENT = 'seo_intelligence_orchestrator';
export const SEO_KEYWORD_DISCOVERY_AGENT = 'seo_keyword_discovery_agent';
export const SEO_COMPETITOR_GAP_AGENT = 'seo_competitor_gap_agent';
export const SEO_TOPIC_SCORING_AGENT = 'seo_topic_scoring_agent';
export const SEO_SEARCH_CONSOLE_AGENT = 'seo_search_console_agent';
export const SEO_PERFORMANCE_LEARNING_AGENT = 'seo_performance_learning_agent';
export const SEO_CONTENT_REFRESH_AGENT = 'seo_content_refresh_agent';
export const SEO_BROKEN_LINK_AGENT = 'seo_broken_link_monitor_agent';
export const SEO_TECHNICAL_CRAWL_AGENT = 'seo_technical_crawl_agent';
export const SEO_INDEXING_AGENT = 'seo_indexing_submission_agent';

export const SEO_RUN_ENTITY = 'seo_intelligence_run';
export const SEO_TOPIC_ENTITY = 'seo_topic';
export const SEO_PAGE_ENTITY = 'seo_page_snapshot';
export const SEO_ISSUE_ENTITY = 'seo_issue';
export const SEO_RECOMMENDATION_ENTITY = 'seo_recommendation';
export const SEO_INDEXING_ENTITY = 'seo_indexing_item';
export const SEO_TECHNICAL_CRAWL_ENTITY = 'seo_technical_crawl_snapshot';

const BASE_URL = 'https://exilence.tech';

type SearchIntent = 'transactional' | 'commercial' | 'informational' | 'navigational';
type SeoPriority = 'critical' | 'high' | 'medium' | 'low';

export interface SeoTopic {
  id: string;
  topic: string;
  keyword: string;
  intent: SearchIntent;
  difficulty: 'low' | 'medium' | 'high';
  opportunity_score: number;
  business_value: number;
  status: 'pending' | 'selected' | 'rejected' | 'completed';
  source: string;
  recommended_content_type: 'blog' | 'service_page' | 'industry_page' | 'case_study' | 'guide';
  reason: string;
  target_url?: string;
  related_pages: string[];
  created_at: string;
  updated_at: string;
}

export interface SeoIssue {
  id: string;
  title: string;
  url: string;
  severity: SeoPriority;
  category: 'broken_link' | 'metadata' | 'content_refresh' | 'indexing' | 'search_console' | 'internal_linking' | 'technical_crawl';
  status: 'open' | 'resolved' | 'ignored';
  details: string;
  evidence?: Record<string, unknown>;
  detected_at: string;
}

export interface SeoRecommendation {
  id: string;
  title: string;
  priority: SeoPriority;
  category: 'keyword' | 'content_gap' | 'refresh' | 'technical' | 'internal_linking' | 'performance';
  summary: string;
  action: string;
  target_url?: string;
  expected_impact: string;
  created_at: string;
}

export interface SeoPageSnapshot {
  url: string;
  title: string;
  kind: string;
  primary_keyword?: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number | null;
  last_seen_at: string;
  needs_refresh: boolean;
}

export interface SeoDashboard {
  score: number;
  latest_run: ReturnType<typeof formatRunTask> | null;
  stats: {
    pending_topics: number;
    high_priority_topics: number;
    open_issues: number;
    critical_issues: number;
    pages_tracked: number;
    recommendations: number;
    search_console_connected: boolean;
  };
  topics: SeoTopic[];
  issues: SeoIssue[];
  recommendations: SeoRecommendation[];
  pages: SeoPageSnapshot[];
}

interface SearchConsoleRow {
  page: string;
  query?: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface SearchConsolePerformance {
  connected: boolean;
  rows: SearchConsoleRow[];
  error?: string;
}

interface CrawlPageReport {
  url: string;
  status: number;
  depth: number;
  title: string;
  metaDescription: string;
  canonical: string;
  h1s: string[];
  robots: string;
  schemaTypes: string[];
  internalLinks: string[];
  missingAltImages: number;
  totalImages: number;
  inboundCount: number;
  responseTimeMs: number;
}

export async function runSeoIntelligence(options?: { source?: string; limit?: number; checkLinks?: boolean }) {
  const requestedAt = new Date();
  const runId = `seo-${istDateKey(requestedAt)}`;
  const runTask = await upsertAgentTask({
    agent_name: SEO_INTELLIGENCE_AGENT,
    entity_type: SEO_RUN_ENTITY,
    entity_id: runId,
    status: 'running',
    input: {
      source: options?.source || 'manual',
      requested_at: requestedAt.toISOString(),
      limit: options?.limit || 40,
    },
    output: { phase: 'started' },
    confidence: 0.6,
    quality_score: 0.6,
    manager_decision: 'seo_intelligence_started',
    requires_human_approval: false,
    started_at: requestedAt.toISOString(),
  });

  try {
    const existingPages = getKnownSeoPages();
    const searchConsolePerformance = await readSearchConsolePerformance();
    const searchConsoleRows = searchConsolePerformance.rows;
    const pageSnapshots = mergePageSnapshots(existingPages, searchConsoleRows);
    const discoveredTopics = scoreTopics([
      ...discoverKeywordOpportunities(existingPages),
      ...discoverCompetitorGaps(existingPages),
      ...discoverRefreshTopics(pageSnapshots),
    ]).slice(0, options?.limit || 40);

    const issues = [
      ...detectMetadataIssues(existingPages),
      ...detectSearchConsoleIssues(searchConsolePerformance),
    ];

    if (options?.checkLinks !== false) {
      issues.push(...await monitorBrokenLinks(existingPages.slice(0, 30)));
    }

    const technicalCrawl = await runTechnicalCrawl(existingPages, {
      maxPages: Number(process.env.SEO_TECHNICAL_CRAWL_MAX_PAGES || 45),
      maxDepth: Number(process.env.SEO_TECHNICAL_CRAWL_MAX_DEPTH || 3),
    });
    issues.push(...technicalCrawl.issues);

    const recommendations = buildRecommendations(discoveredTopics, issues, pageSnapshots);
    const indexingItems = buildIndexingQueue(existingPages);

    await Promise.all([
      ...discoveredTopics.map((topic) => storeTopic(topic)),
      ...issues.map((issue) => storeIssue(issue)),
      ...pageSnapshots.map((page) => storePageSnapshot(page)),
      ...recommendations.map((recommendation) => storeRecommendation(recommendation)),
      ...indexingItems.map((item) => storeIndexingItem(item)),
      storeTechnicalCrawlSnapshot(technicalCrawl),
    ]);

    const completed = await db.agentTasks.update(runTask.id, {
      status: issues.some((issue) => issue.severity === 'critical') ? 'needs_review' : 'completed',
      output: {
        phase: 'completed',
        requested_at: requestedAt.toISOString(),
        completed_at: new Date().toISOString(),
        search_console_connected: searchConsolePerformance.connected,
        search_console_rows: searchConsoleRows.length,
        topics_found: discoveredTopics.length,
        pages_tracked: pageSnapshots.length,
        issues_found: issues.length,
        technical_crawl: technicalCrawl.summary,
        recommendations: recommendations.length,
        indexing_items: indexingItems.length,
      },
      confidence: 0.9,
      quality_score: issues.some((issue) => issue.severity === 'critical') ? 0.65 : 0.9,
      quality_flags: searchConsolePerformance.connected ? [] : ['search_console_not_configured'],
      manager_decision: 'seo_intelligence_completed_manual_content_mode',
      requires_human_approval: false,
      completed_at: new Date().toISOString(),
    });

    return {
      success: true,
      run: completed || runTask,
      topics: discoveredTopics,
      issues,
      recommendations,
      pages: pageSnapshots,
      search_console_connected: searchConsolePerformance.connected,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'SEO intelligence failed';
    await db.agentTasks.update(runTask.id, {
      status: 'failed',
      error: message,
      output: { phase: 'failed', error: message },
      confidence: 0.2,
      quality_score: 0.2,
      quality_flags: ['seo_intelligence_failed'],
      manager_decision: 'seo_intelligence_failed',
      requires_human_approval: true,
      completed_at: new Date().toISOString(),
    });
    return { success: false, error: message, run: runTask };
  }
}

export async function getSeoDashboard(): Promise<SeoDashboard> {
  const [runs, topicTasks, issueTasks, recommendationTasks, pageTasks] = await Promise.all([
    db.agentTasks.list({ agentName: SEO_INTELLIGENCE_AGENT, entityType: SEO_RUN_ENTITY, limit: 1 }),
    db.agentTasks.list({ entityType: SEO_TOPIC_ENTITY, limit: 250 }),
    db.agentTasks.list({ entityType: SEO_ISSUE_ENTITY, limit: 250 }),
    db.agentTasks.list({ entityType: SEO_RECOMMENDATION_ENTITY, limit: 100 }),
    db.agentTasks.list({ entityType: SEO_PAGE_ENTITY, limit: 250 }),
  ]);

  const topics = topicTasks.map(topicFromTask).filter(Boolean) as SeoTopic[];
  const issues = issueTasks.map(issueFromTask).filter(Boolean) as SeoIssue[];
  const recommendations = recommendationTasks.map(recommendationFromTask).filter(Boolean) as SeoRecommendation[];
  const pages = pageTasks.map(pageFromTask).filter(Boolean) as SeoPageSnapshot[];
  const openIssues = issues.filter((issue) => issue.status === 'open');
  const latestRun = formatRunTask(runs[0]);
  const searchConsoleConnected = Boolean(runs[0]?.output?.search_console_connected);

  return {
    score: scoreSeoAutomation({
      latestRunExists: Boolean(latestRun),
      searchConsoleConnected,
      openIssues,
      topics,
      recommendations,
      pages,
    }),
    latest_run: latestRun,
    stats: {
      pending_topics: topics.filter((topic) => topic.status === 'pending').length,
      high_priority_topics: topics.filter((topic) => topic.opportunity_score >= 80).length,
      open_issues: openIssues.length,
      critical_issues: openIssues.filter((issue) => issue.severity === 'critical').length,
      pages_tracked: pages.length,
      recommendations: recommendations.length,
      search_console_connected: searchConsoleConnected,
    },
    topics: topics.sort((a, b) => b.opportunity_score - a.opportunity_score).slice(0, 80),
    issues: openIssues.sort((a, b) => severityRank(b.severity) - severityRank(a.severity)).slice(0, 80),
    recommendations: recommendations.slice(0, 40),
    pages: pages.slice(0, 80),
  };
}

export async function listSeoTopics(options?: { status?: string; limit?: number; offset?: number }) {
  const tasks = await db.agentTasks.list({
    entityType: SEO_TOPIC_ENTITY,
    limit: 250,
    offset: 0,
  });
  const topics = tasks.map(topicFromTask).filter(Boolean) as SeoTopic[];
  const filtered = options?.status && options.status !== 'all'
    ? topics.filter((topic) => topic.status === options.status)
    : topics;
  const offset = options?.offset || 0;
  const limit = options?.limit || 100;
  return filtered.slice(offset, offset + limit);
}

export async function updateSeoTopicStatus(id: string, status: SeoTopic['status']) {
  const task = await db.agentTasks.getById(id);
  if (!task) return null;
  const topic = topicFromTask(task);
  if (!topic) return null;
  const updated = { ...topic, status, updated_at: new Date().toISOString() };
  const mappedStatus = status === 'rejected' ? 'cancelled' : status === 'completed' ? 'completed' : 'needs_review';
  const updatedTask = await db.agentTasks.update(task.id, {
    status: mappedStatus,
    output: { ...task.output, topic: updated },
    manager_decision: `seo_topic_${status}`,
    requires_human_approval: status === 'pending' || status === 'selected',
  });
  return updatedTask ? topicFromTask(updatedTask) : null;
}

function getKnownSeoPages() {
  const servicePages = [
    ['/', 'Home', 'AI automation company'],
    ['/services', 'Services', 'AI automation services'],
    ['/ai-automation-agency', 'AI Automation Agency', 'AI automation agency'],
    ['/services/dedicated-ai-software-development-team', 'Dedicated AI-First Software Development Team', 'dedicated software development team'],
    ['/services/ai-development-company', 'AI Development Company', 'AI development company'],
    ['/services/custom-software-development', 'Custom Software Development Company', 'custom software development company'],
    ['/services/web-development-company', 'Web Development Company', 'web development company'],
    ['/services/business-process-automation', 'Business Process Automation Services', 'business process automation services'],
    ['/services/ai-automation', 'AI Automation Services', 'AI automation services'],
    ['/services/ai-integration', 'AI Integration Services', 'AI integration services'],
    ['/services/autonomous-agent-systems', 'Autonomous Agent Systems', 'AI agent systems'],
    ['/services/mobile-app-development-company', 'Mobile App Development Company', 'mobile app development company'],
    ['/services/revenue-acceleration', 'Revenue Acceleration', 'AI revenue acceleration'],
    ['/industries', 'Industries', 'AI solutions for industries'],
    ['/work', 'Work', 'AI case studies'],
    ['/ai-guides', 'AI Guides', 'AI guides'],
    ['/blog', 'Blog', 'AI automation blog'],
  ].map(([path, title, keyword]) => ({
    url: `${BASE_URL}${path}`,
    path,
    title,
    kind: path === '/' ? 'home' : String(path).split('/')[1],
    primary_keyword: keyword,
  }));

  return [
    ...servicePages,
    ...allIndustrySolutionPages.map((page) => ({
      url: `${BASE_URL}/industries/${page.slug}`,
      path: `/industries/${page.slug}`,
      title: page.keyword,
      kind: 'industry',
      primary_keyword: page.keyword,
    })),
    ...aiGuidePages.map((page) => ({
      url: `${BASE_URL}/ai-guides/${page.slug}`,
      path: `/ai-guides/${page.slug}`,
      title: page.title,
      kind: 'guide',
      primary_keyword: page.question,
    })),
    ...blogPosts.map((post) => ({
      url: `${BASE_URL}/blog/${post.slug}`,
      path: `/blog/${post.slug}`,
      title: post.title,
      kind: 'blog',
      primary_keyword: post.primaryKeyword,
    })),
    ...Object.values(caseStudiesData).map((caseStudy) => ({
      url: `${BASE_URL}/case-study/${caseStudy.slug}`,
      path: `/case-study/${caseStudy.slug}`,
      title: caseStudy.seoData?.title || caseStudy.heroData?.headline || caseStudy.slug,
      kind: 'case_study',
      primary_keyword: caseStudy.seoData?.keywords?.[0],
    })),
  ];
}

function discoverKeywordOpportunities(existingPages: ReturnType<typeof getKnownSeoPages>): SeoTopic[] {
  const existingKeywords = new Set(existingPages.map((page) => normalizeKeyword(page.primary_keyword || page.title)));
  const seeds = [
    ['AI automation for small business', 'commercial', 'blog', 88, 'High-intent SMB topic aligned with Exilence services.'],
    ['AI sales automation agency', 'transactional', 'service_page', 92, 'Direct buyer-intent keyword for outbound and inbound sales automation.'],
    ['AI customer support automation services', 'transactional', 'service_page', 86, 'Strong service demand with clear Exilence delivery fit.'],
    ['AI workflow automation company', 'transactional', 'service_page', 84, 'Alternative buying keyword for core service positioning.'],
    ['AI agents for lead generation', 'commercial', 'blog', 82, 'Matches Exilence sales-agent offer and education funnel.'],
    ['AI automation ROI calculator', 'commercial', 'guide', 78, 'Useful lead magnet and internal link target for service pages.'],
    ['AI automation for real estate agencies', 'commercial', 'blog', 76, 'Industry-specific long-tail extension from existing industry page.'],
    ['AI automation for ecommerce customer support', 'commercial', 'blog', 80, 'Combines ecommerce and support automation intent.'],
    ['AI business process automation examples', 'informational', 'blog', 74, 'Top-funnel article that can link into service pages.'],
    ['AI operations automation for startups', 'commercial', 'blog', 77, 'Good fit for startup decision makers evaluating lean operations.'],
  ] as const;

  return seeds
    .filter(([keyword]) => !existingKeywords.has(normalizeKeyword(keyword)))
    .map(([keyword, intent, contentType, score, reason]) => makeTopic({
      keyword,
      intent: intent as SearchIntent,
      recommendedContentType: contentType,
      source: 'daily_keyword_discovery',
      baseScore: score,
      reason,
      existingPages,
    }));
}

function discoverCompetitorGaps(existingPages: ReturnType<typeof getKnownSeoPages>): SeoTopic[] {
  const competitors = (process.env.SEO_COMPETITOR_DOMAINS || 'zapier.com,make.com,n8n.io,accenture.com,deloitte.com')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
  const gaps = [
    ['AI automation agency pricing', 'commercial', 84],
    ['best AI agents for business automation', 'commercial', 82],
    ['n8n automation agency for businesses', 'transactional', 79],
    ['custom AI agent development company', 'transactional', 88],
    ['AI automation consultant for startups', 'transactional', 81],
  ] as const;

  return gaps.map(([keyword, intent, score]) => makeTopic({
    keyword,
    intent: intent as SearchIntent,
    recommendedContentType: keyword.includes('pricing') ? 'blog' : 'service_page',
    source: 'competitor_content_gap',
    baseScore: score,
    reason: `Likely competitor/content-gap opportunity based on tracked competitors: ${competitors.slice(0, 4).join(', ')}.`,
    existingPages,
  }));
}

function discoverRefreshTopics(pages: SeoPageSnapshot[]): SeoTopic[] {
  return pages
    .filter((page) => page.needs_refresh)
    .slice(0, 8)
    .map((page) => makeTopic({
      keyword: `${page.primary_keyword || page.title} refresh`,
      intent: 'commercial',
      recommendedContentType: page.kind === 'blog' ? 'blog' : 'guide',
      source: 'content_refresh_agent',
      baseScore: page.impressions > 100 ? 86 : 70,
      reason: `Refresh recommended for ${page.url} because search performance is weak or the page is aging.`,
      targetUrl: page.url,
      existingPages: getKnownSeoPages(),
    }));
}

function makeTopic(input: {
  keyword: string;
  intent: SearchIntent;
  recommendedContentType: SeoTopic['recommended_content_type'];
  source: string;
  baseScore: number;
  reason: string;
  targetUrl?: string;
  existingPages: ReturnType<typeof getKnownSeoPages>;
}): SeoTopic {
  const related = findRelatedPages(input.keyword, input.existingPages);
  const difficulty = input.keyword.length > 34 || input.keyword.split(' ').length >= 5 ? 'low' : input.intent === 'transactional' ? 'medium' : 'medium';
  const nowIso = new Date().toISOString();
  return {
    id: `seo_topic_${slugify(input.keyword)}`,
    topic: titleCase(input.keyword),
    keyword: input.keyword,
    intent: input.intent,
    difficulty,
    opportunity_score: input.baseScore,
    business_value: input.intent === 'transactional' ? 95 : input.intent === 'commercial' ? 86 : 68,
    status: 'pending',
    source: input.source,
    recommended_content_type: input.recommendedContentType,
    reason: input.reason,
    target_url: input.targetUrl,
    related_pages: related.map((page) => page.url),
    created_at: nowIso,
    updated_at: nowIso,
  };
}

function scoreTopics(topics: SeoTopic[]) {
  const unique = new Map<string, SeoTopic>();
  for (const topic of topics) {
    const key = normalizeKeyword(topic.keyword);
    const score = Math.min(100, Math.round(topic.opportunity_score + (topic.related_pages.length ? 4 : 0)));
    const scored = { ...topic, opportunity_score: score };
    if (!unique.has(key) || unique.get(key)!.opportunity_score < score) unique.set(key, scored);
  }
  return [...unique.values()].sort((a, b) => b.opportunity_score - a.opportunity_score);
}

async function readSearchConsolePerformance(): Promise<SearchConsolePerformance> {
  const siteUrl = process.env.GOOGLE_SEARCH_CONSOLE_SITE_URL || process.env.SEO_GSC_SITE_URL || BASE_URL;
  const credentials = readGoogleCredentials();
  if (!credentials) return { connected: false, rows: [], error: 'missing_credentials' };

  try {
    const { google } = await import('googleapis');
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/webmasters.readonly'],
    });
    const searchconsole = google.searchconsole({ version: 'v1', auth });
    const endDate = new Date();
    endDate.setDate(endDate.getDate() - 2);
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 28);
    const response = await searchconsole.searchanalytics.query({
      siteUrl,
      requestBody: {
        startDate: isoDate(startDate),
        endDate: isoDate(endDate),
        dimensions: ['page', 'query'],
        rowLimit: 250,
      },
    });

    const rows = (response.data.rows || []).map((row) => ({
      page: String(row.keys?.[0] || ''),
      query: String(row.keys?.[1] || ''),
      clicks: Number(row.clicks || 0),
      impressions: Number(row.impressions || 0),
      ctr: Number(row.ctr || 0),
      position: Number(row.position || 0),
    })).filter((row) => row.page.startsWith(BASE_URL));

    return { connected: true, rows };
  } catch (error) {
    console.warn('Search Console read failed:', error);
    return {
      connected: false,
      rows: [],
      error: error instanceof Error ? error.message : 'search_console_read_failed',
    };
  }
}

function readGoogleCredentials() {
  const json = process.env.GOOGLE_SERVICE_ACCOUNT_JSON || process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (json) {
    const parsed = parseGoogleServiceAccountJson(json);
    if (parsed) return parsed;
  }
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, '\n');
  if (!clientEmail || !privateKey) return null;
  return { client_email: clientEmail, private_key: privateKey };
}

function parseGoogleServiceAccountJson(json: string) {
  const candidates = [
    json,
    json.trim(),
    json.replace(/\\n/g, '\n'),
  ];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next common Vercel/CLI secret format.
    }
  }

  return null;
}

function mergePageSnapshots(existingPages: ReturnType<typeof getKnownSeoPages>, rows: SearchConsoleRow[]): SeoPageSnapshot[] {
  const grouped = new Map<string, SearchConsoleRow[]>();
  for (const row of rows) {
    grouped.set(row.page, [...(grouped.get(row.page) || []), row]);
  }

  return existingPages.map((page) => {
    const pageRows = grouped.get(page.url) || [];
    const clicks = sum(pageRows.map((row) => row.clicks));
    const impressions = sum(pageRows.map((row) => row.impressions));
    const weightedPosition = impressions > 0
      ? pageRows.reduce((total, row) => total + row.position * row.impressions, 0) / impressions
      : null;
    const ctr = impressions > 0 ? clicks / impressions : 0;

    return {
      url: page.url,
      title: page.title,
      kind: page.kind,
      primary_keyword: page.primary_keyword,
      impressions,
      clicks,
      ctr,
      position: weightedPosition ? Number(weightedPosition.toFixed(1)) : null,
      last_seen_at: new Date().toISOString(),
      needs_refresh: impressions >= 50 && (ctr < 0.01 || (weightedPosition || 0) > 18),
    };
  });
}

function detectMetadataIssues(existingPages: ReturnType<typeof getKnownSeoPages>): SeoIssue[] {
  return existingPages
    .filter((page) => !page.primary_keyword || page.title.length < 12)
    .map((page) => makeIssue({
      title: 'Weak page keyword metadata',
      url: page.url,
      severity: 'medium',
      category: 'metadata',
      details: 'Page is missing a clear primary keyword or has a very short SEO title.',
      evidence: { title: page.title, primary_keyword: page.primary_keyword },
    }));
}

function detectSearchConsoleIssues(performance: SearchConsolePerformance): SeoIssue[] {
  if (!performance.connected) {
    return [makeIssue({
      title: 'Search Console data not connected',
      url: BASE_URL,
      severity: 'high',
      category: 'search_console',
      details: 'Add Google Search Console service account credentials so the SEO agents can learn from impressions, clicks, CTR, and ranking movement.',
      evidence: {
        required_env: ['GOOGLE_SEARCH_CONSOLE_SITE_URL', 'GOOGLE_SERVICE_ACCOUNT_JSON'],
        error: performance.error,
      },
    })];
  }
  if (performance.rows.length === 0) return [];

  return performance.rows
    .filter((row) => row.impressions >= 100 && row.ctr < 0.01)
    .slice(0, 20)
    .map((row) => makeIssue({
      title: 'High impressions with low CTR',
      url: row.page,
      severity: row.impressions > 500 ? 'high' : 'medium',
      category: 'content_refresh',
      details: `Query "${row.query}" is getting impressions but not enough clicks.`,
      evidence: { ...row },
    }));
}

async function monitorBrokenLinks(pages: ReturnType<typeof getKnownSeoPages>): Promise<SeoIssue[]> {
  const issues: SeoIssue[] = [];
  const checked = new Set<string>();

  for (const page of pages) {
    try {
      const response = await fetch(page.url, { cache: 'no-store' });
      if (!response.ok) {
        issues.push(makeIssue({
          title: 'Page returned non-200 status',
          url: page.url,
          severity: response.status >= 500 ? 'critical' : 'high',
          category: 'broken_link',
          details: `${page.url} returned HTTP ${response.status}.`,
          evidence: { status: response.status },
        }));
        continue;
      }

      const html = await response.text();
      const links = extractLinks(html)
        .filter((href) => shouldCheckLink(href))
        .slice(0, 40);

      for (const href of links) {
        const target = absolutizeUrl(href);
        if (!target || checked.has(target)) continue;
        checked.add(target);
        const status = await probeUrl(target);
        if (status >= 400) {
          issues.push(makeIssue({
            title: 'Broken customer-facing link',
            url: page.url,
            severity: status === 404 ? 'critical' : 'high',
            category: 'broken_link',
            details: `${page.url} links to ${target}, which returned HTTP ${status}.`,
            evidence: { source_url: page.url, target_url: target, status },
          }));
        }
      }
    } catch (error) {
      issues.push(makeIssue({
        title: 'Link monitor could not scan page',
        url: page.url,
        severity: 'medium',
        category: 'broken_link',
        details: error instanceof Error ? error.message : 'Unknown scan failure.',
      }));
    }
  }

  return issues;
}

async function runTechnicalCrawl(
  knownPages: ReturnType<typeof getKnownSeoPages>,
  options: { maxPages: number; maxDepth: number }
): Promise<{ summary: Record<string, unknown>; pages: CrawlPageReport[]; issues: SeoIssue[] }> {
  const maxPages = Math.min(Math.max(options.maxPages || 45, 10), 100);
  const maxDepth = Math.min(Math.max(options.maxDepth || 3, 1), 4);
  const seeds = dedupeBy([
    BASE_URL,
    ...knownPages.map((page) => page.url),
  ], normalizeCrawlUrl).slice(0, 25);
  const queue = seeds.map((url) => ({ url, depth: 0 }));
  const visited = new Set<string>();
  const discovered = new Set(seeds.map(normalizeCrawlUrl));
  const inbound = new Map<string, number>();
  const pages: CrawlPageReport[] = [];
  const issues: SeoIssue[] = [];

  while (queue.length > 0 && visited.size < maxPages) {
    const next = queue.shift()!;
    const normalized = normalizeCrawlUrl(next.url);
    if (visited.has(normalized)) continue;
    visited.add(normalized);

    const report = await crawlPage(next.url, next.depth);
    pages.push(report);

    for (const link of report.internalLinks) {
      const normalizedLink = normalizeCrawlUrl(link);
      inbound.set(normalizedLink, (inbound.get(normalizedLink) || 0) + 1);
      if (next.depth < maxDepth && !visited.has(normalizedLink) && !discovered.has(normalizedLink) && queue.length + visited.size < maxPages) {
        discovered.add(normalizedLink);
        queue.push({ url: link, depth: next.depth + 1 });
      }
    }
  }

  const titleCounts = countBy(pages.map((page) => page.title).filter(Boolean));
  const descriptionCounts = countBy(pages.map((page) => page.metaDescription).filter(Boolean));
  for (const page of pages) {
    page.inboundCount = inbound.get(normalizeCrawlUrl(page.url)) || (page.url === BASE_URL ? 1 : 0);
    issues.push(...auditCrawlPage(page, titleCounts, descriptionCounts));
  }

  return {
    summary: {
      crawled_pages: pages.length,
      max_depth: maxDepth,
      max_pages: maxPages,
      pages_with_issues: new Set(issues.map((issue) => issue.url)).size,
      issues: issues.length,
      critical_issues: issues.filter((issue) => issue.severity === 'critical').length,
      high_issues: issues.filter((issue) => issue.severity === 'high').length,
      generated_at: new Date().toISOString(),
    },
    pages,
    issues,
  };
}

async function crawlPage(url: string, depth: number): Promise<CrawlPageReport> {
  const started = Date.now();
  try {
    const response = await fetchWithTimeout(url, 8000);
    const contentType = response.headers.get('content-type') || '';
    const html = contentType.includes('text/html') ? await response.text() : '';
    return {
      url: response.url || url,
      status: response.status,
      depth,
      title: extractFirst(html, /<title[^>]*>([\s\S]*?)<\/title>/i),
      metaDescription: extractMetaContent(html, 'description'),
      canonical: extractLinkHref(html, 'canonical'),
      h1s: extractAll(html, /<h1[^>]*>([\s\S]*?)<\/h1>/gi).map(cleanText).filter(Boolean),
      robots: extractMetaContent(html, 'robots'),
      schemaTypes: extractSchemaTypes(html),
      internalLinks: dedupeBy(extractLinks(html).map(absolutizeUrl).filter((value): value is string => Boolean(value)), normalizeCrawlUrl)
        .filter((link) => isInternalPageUrl(link)),
      missingAltImages: countMissingImageAlt(html),
      totalImages: countMatches(html, /<img\b/gi),
      inboundCount: 0,
      responseTimeMs: Date.now() - started,
    };
  } catch {
    return {
      url,
      status: 599,
      depth,
      title: '',
      metaDescription: '',
      canonical: '',
      h1s: [],
      robots: '',
      schemaTypes: [],
      internalLinks: [],
      missingAltImages: 0,
      totalImages: 0,
      inboundCount: 0,
      responseTimeMs: Date.now() - started,
    };
  }
}

function auditCrawlPage(
  page: CrawlPageReport,
  titleCounts: Map<string, number>,
  descriptionCounts: Map<string, number>
): SeoIssue[] {
  const issues: SeoIssue[] = [];
  const path = safePath(page.url);

  if (page.status >= 400) {
    issues.push(makeIssue({
      title: 'Technical crawl found inaccessible page',
      url: page.url,
      severity: page.status === 404 || page.status >= 500 ? 'critical' : 'high',
      category: 'technical_crawl',
      details: `Crawl returned HTTP ${page.status}.`,
      evidence: { status: page.status, depth: page.depth },
    }));
    return issues;
  }

  if (!page.title) {
    issues.push(crawlIssue(page, 'Missing title tag', 'high', 'Page has no HTML title tag.'));
  } else if (page.title.length < 30 || page.title.length > 68) {
    issues.push(crawlIssue(page, 'Title length needs review', 'medium', `Title is ${page.title.length} characters.`));
  }

  if (page.title && (titleCounts.get(page.title) || 0) > 1) {
    issues.push(crawlIssue(page, 'Duplicate title tag', 'high', 'Multiple crawled pages share the same title tag.'));
  }

  if (!page.metaDescription) {
    issues.push(crawlIssue(page, 'Missing meta description', 'high', 'Page has no meta description.'));
  } else if (page.metaDescription.length < 70 || page.metaDescription.length > 165) {
    issues.push(crawlIssue(page, 'Meta description length needs review', 'medium', `Meta description is ${page.metaDescription.length} characters.`));
  }

  if (page.metaDescription && (descriptionCounts.get(page.metaDescription) || 0) > 1) {
    issues.push(crawlIssue(page, 'Duplicate meta description', 'medium', 'Multiple crawled pages share the same meta description.'));
  }

  if (!page.canonical) {
    issues.push(crawlIssue(page, 'Missing canonical URL', 'medium', 'Page has no canonical link tag.'));
  } else if (normalizeCrawlUrl(page.canonical) !== normalizeCrawlUrl(page.url)) {
    issues.push(crawlIssue(page, 'Canonical does not match page URL', 'medium', `Canonical points to ${page.canonical}.`));
  }

  if (page.h1s.length === 0) {
    issues.push(crawlIssue(page, 'Missing H1', 'high', 'Page has no H1 heading.'));
  } else if (page.h1s.length > 1) {
    issues.push(crawlIssue(page, 'Multiple H1 headings', 'medium', `Page has ${page.h1s.length} H1 headings.`));
  }

  if (/\bnoindex\b/i.test(page.robots)) {
    issues.push(crawlIssue(page, 'Page is marked noindex', 'critical', 'Robots meta contains noindex.'));
  }

  if (isImportantPublicPath(path) && page.schemaTypes.length === 0) {
    issues.push(crawlIssue(page, 'Missing structured data', 'medium', 'Important public page has no detected JSON-LD schema type.'));
  }

  if (page.totalImages > 0 && page.missingAltImages > 0) {
    issues.push(crawlIssue(page, 'Images missing alt text', 'medium', `${page.missingAltImages} of ${page.totalImages} images are missing alt text.`));
  }

  if (isImportantPublicPath(path) && page.internalLinks.length < 3) {
    issues.push(crawlIssue(page, 'Low internal link depth', 'medium', 'Important page has fewer than 3 crawlable internal links.'));
  }

  if (page.url !== BASE_URL && page.depth > 0 && page.inboundCount === 0) {
    issues.push(crawlIssue(page, 'Orphan-like crawl signal', 'medium', 'Page was seeded but not found through internal links during this crawl.'));
  }

  if (page.responseTimeMs > 3500) {
    issues.push(crawlIssue(page, 'Slow crawl response', 'medium', `Page took ${page.responseTimeMs}ms to respond during crawl.`));
  }

  return issues;
}

function crawlIssue(page: CrawlPageReport, title: string, severity: SeoPriority, details: string): SeoIssue {
  return makeIssue({
    title,
    url: page.url,
    severity,
    category: 'technical_crawl',
    details,
    evidence: {
      depth: page.depth,
      status: page.status,
      title: page.title,
      h1_count: page.h1s.length,
      internal_links: page.internalLinks.length,
      inbound_count: page.inboundCount,
      response_time_ms: page.responseTimeMs,
    },
  });
}

function buildRecommendations(topics: SeoTopic[], issues: SeoIssue[], pages: SeoPageSnapshot[]): SeoRecommendation[] {
  const recommendations: SeoRecommendation[] = [];
  const topTopic = topics[0];
  if (topTopic) {
    recommendations.push({
      id: `seo_recommendation_topic_${slugify(topTopic.keyword)}`,
      title: `Create manual content for "${topTopic.keyword}"`,
      priority: topTopic.opportunity_score >= 85 ? 'high' : 'medium',
      category: topTopic.source === 'competitor_content_gap' ? 'content_gap' : 'keyword',
      summary: topTopic.reason,
      action: `Write a ${topTopic.recommended_content_type.replace('_', ' ')} targeting "${topTopic.keyword}" and link it from ${topTopic.related_pages[0] || '/services'}.`,
      target_url: topTopic.target_url,
      expected_impact: 'Improves topical coverage and gives sales/service pages another relevant internal link target.',
      created_at: new Date().toISOString(),
    });
  }

  for (const issue of issues.filter((item) => ['critical', 'high'].includes(item.severity)).slice(0, 5)) {
    recommendations.push({
      id: `seo_recommendation_issue_${slugify(issue.title)}_${slugify(issue.url)}`,
      title: `Fix: ${issue.title}`,
      priority: issue.severity,
      category: mapIssueCategoryToRecommendationCategory(issue.category),
      summary: issue.details,
      action: issue.category === 'broken_link'
        ? 'Update or remove the broken link before it reaches customers or search crawlers.'
        : 'Review this page and update metadata/content based on the evidence.',
      target_url: issue.url,
      expected_impact: 'Protects crawlability, trust, and conversion paths.',
      created_at: new Date().toISOString(),
    });
  }

  for (const page of pages.filter((item) => item.needs_refresh).slice(0, 5)) {
    recommendations.push({
      id: `seo_recommendation_refresh_${slugify(page.url)}`,
      title: `Refresh ${page.title}`,
      priority: page.impressions > 250 ? 'high' : 'medium',
      category: 'refresh',
      summary: `${page.url} has ${page.impressions} impressions, ${page.clicks} clicks, and average position ${page.position || 'unknown'}.`,
      action: 'Improve title/description, add clearer sections, refresh examples, and add internal links from related service pages.',
      target_url: page.url,
      expected_impact: 'Can lift CTR and recover rankings without publishing a new article.',
      created_at: new Date().toISOString(),
    });
  }

  return dedupeBy(recommendations, (item) => item.id).slice(0, 20);
}

function buildIndexingQueue(existingPages: ReturnType<typeof getKnownSeoPages>) {
  return existingPages.slice(0, 80).map((page) => ({
    id: `seo_indexing_${slugify(page.url)}`,
    url: page.url,
    status: 'ready_for_sitemap',
    source: 'sitemap',
    note: 'Included in sitemap. Manual URL inspection/submission is available in Google Search Console when needed.',
    created_at: new Date().toISOString(),
  }));
}

async function storeTopic(topic: SeoTopic) {
  return upsertAgentTask({
    agent_name: topic.source === 'competitor_content_gap' ? SEO_COMPETITOR_GAP_AGENT : SEO_KEYWORD_DISCOVERY_AGENT,
    entity_type: SEO_TOPIC_ENTITY,
    entity_id: topic.id,
    status: 'needs_review',
    input: { keyword: topic.keyword, source: topic.source },
    output: { topic },
    confidence: 0.82,
    quality_score: topic.opportunity_score / 100,
    quality_flags: [],
    manager_decision: 'manual_content_topic_recommended',
    requires_human_approval: true,
  });
}

async function storeIssue(issue: SeoIssue) {
  return upsertAgentTask({
    agent_name: resolveIssueAgent(issue.category),
    entity_type: SEO_ISSUE_ENTITY,
    entity_id: issue.id,
    status: issue.severity === 'critical' ? 'needs_review' : 'completed',
    input: { url: issue.url, category: issue.category },
    output: { issue },
    confidence: 0.86,
    quality_score: issue.severity === 'critical' ? 0.4 : 0.75,
    quality_flags: issue.severity === 'critical' ? ['critical_seo_issue'] : [],
    manager_decision: 'seo_issue_detected',
    requires_human_approval: issue.severity === 'critical',
  });
}

async function storeTechnicalCrawlSnapshot(crawl: { summary: Record<string, unknown>; pages: CrawlPageReport[]; issues: SeoIssue[] }) {
  return upsertAgentTask({
    agent_name: SEO_TECHNICAL_CRAWL_AGENT,
    entity_type: SEO_TECHNICAL_CRAWL_ENTITY,
    entity_id: `seo-technical-crawl-${istDateKey(new Date())}`,
    status: crawl.issues.some((issue) => issue.severity === 'critical') ? 'needs_review' : 'completed',
    input: {
      base_url: BASE_URL,
      source: 'seo_intelligence_daily_crawl',
    },
    output: {
      summary: crawl.summary,
      sample_pages: crawl.pages.slice(0, 25),
    },
    confidence: 0.84,
    quality_score: crawl.issues.some((issue) => issue.severity === 'critical') ? 0.55 : 0.86,
    quality_flags: crawl.issues.some((issue) => issue.severity === 'critical') ? ['critical_technical_seo_issue'] : [],
    manager_decision: 'technical_crawl_completed',
    requires_human_approval: crawl.issues.some((issue) => issue.severity === 'critical'),
    completed_at: new Date().toISOString(),
  });
}

async function storePageSnapshot(page: SeoPageSnapshot) {
  return upsertAgentTask({
    agent_name: SEO_SEARCH_CONSOLE_AGENT,
    entity_type: SEO_PAGE_ENTITY,
    entity_id: `seo_page_${slugify(page.url)}`,
    status: 'completed',
    input: { url: page.url },
    output: { page },
    confidence: 0.8,
    quality_score: page.needs_refresh ? 0.55 : 0.85,
    quality_flags: page.needs_refresh ? ['page_needs_refresh'] : [],
    manager_decision: page.needs_refresh ? 'content_refresh_recommended' : 'page_tracked',
    requires_human_approval: false,
  });
}

async function storeRecommendation(recommendation: SeoRecommendation) {
  return upsertAgentTask({
    agent_name: SEO_PERFORMANCE_LEARNING_AGENT,
    entity_type: SEO_RECOMMENDATION_ENTITY,
    entity_id: recommendation.id,
    status: 'needs_review',
    input: { category: recommendation.category, target_url: recommendation.target_url },
    output: { recommendation },
    confidence: 0.82,
    quality_score: recommendation.priority === 'critical' ? 0.95 : 0.82,
    quality_flags: [],
    manager_decision: 'seo_improvement_recommended',
    requires_human_approval: true,
  });
}

async function storeIndexingItem(item: Record<string, unknown>) {
  return upsertAgentTask({
    agent_name: SEO_INDEXING_AGENT,
    entity_type: SEO_INDEXING_ENTITY,
    entity_id: String(item.id),
    status: 'completed',
    input: { url: item.url },
    output: { item },
    confidence: 0.78,
    quality_score: 0.8,
    quality_flags: [],
    manager_decision: 'url_present_in_sitemap_queue',
    requires_human_approval: false,
  });
}

async function upsertAgentTask(data: Partial<AgentTask> & Pick<AgentTask, 'agent_name' | 'entity_type' | 'entity_id'>) {
  const existing = (await db.agentTasks.list({
    entityType: data.entity_type,
    entityId: data.entity_id,
    limit: 1,
  }))[0];

  if (existing) {
    const updated = await db.agentTasks.update(existing.id, data);
    return updated || existing;
  }

  return db.agentTasks.create(data);
}

function topicFromTask(task: AgentTask): SeoTopic | null {
  const topic = task.output?.topic;
  if (!topic) return null;
  return {
    ...topic,
    id: task.id,
    status: topic.status || (task.status === 'cancelled' ? 'rejected' : task.status === 'completed' ? 'completed' : 'pending'),
    created_at: task.created_at,
    updated_at: task.updated_at,
  };
}

function issueFromTask(task: AgentTask): SeoIssue | null {
  const issue = task.output?.issue;
  if (!issue) return null;
  return { ...issue, id: task.id, status: issue.status || (task.status === 'completed' ? 'open' : 'open') };
}

function recommendationFromTask(task: AgentTask): SeoRecommendation | null {
  const recommendation = task.output?.recommendation;
  if (!recommendation) return null;
  return { ...recommendation, id: task.id };
}

function pageFromTask(task: AgentTask): SeoPageSnapshot | null {
  return task.output?.page || null;
}

function formatRunTask(task?: AgentTask) {
  if (!task) return null;
  return {
    id: task.id,
    status: task.status,
    created_at: task.created_at,
    completed_at: task.completed_at,
    error: task.error || null,
    output: task.output || {},
  };
}

function scoreSeoAutomation(input: {
  latestRunExists: boolean;
  searchConsoleConnected: boolean;
  openIssues: SeoIssue[];
  topics: SeoTopic[];
  recommendations: SeoRecommendation[];
  pages: SeoPageSnapshot[];
}) {
  let score = 2;
  if (input.latestRunExists) score += 1.5;
  if (input.topics.length > 0) score += 1.5;
  if (input.recommendations.length > 0) score += 1;
  if (input.pages.length > 0) score += 1;
  if (input.searchConsoleConnected) score += 1.5;
  if (input.openIssues.some((issue) => issue.category === 'broken_link')) score += 0.5;
  if (!input.openIssues.some((issue) => issue.severity === 'critical')) score += 1;
  return Math.min(10, Number(score.toFixed(1)));
}

function makeIssue(input: Omit<SeoIssue, 'id' | 'status' | 'detected_at'>): SeoIssue {
  return {
    ...input,
    id: `seo_issue_${slugify(input.category)}_${slugify(input.url)}_${slugify(input.title)}`,
    status: 'open',
    detected_at: new Date().toISOString(),
  };
}

function findRelatedPages(keyword: string, pages: ReturnType<typeof getKnownSeoPages>) {
  const words = normalizeKeyword(keyword).split(' ').filter((word) => word.length > 2);
  return pages
    .map((page) => ({
      page,
      score: words.filter((word) => normalizeKeyword(`${page.title} ${page.primary_keyword || ''}`).includes(word)).length,
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((item) => item.page);
}

function extractLinks(html: string) {
  return Array.from(html.matchAll(/href=["']([^"']+)["']/gi)).map((match) => match[1]).filter(Boolean);
}

function shouldCheckLink(href: string) {
  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
  if (href.includes('linkedin.com') || href.includes('twitter.com') || href.includes('x.com')) return false;
  return href.startsWith('/') || href.startsWith(BASE_URL) || href.startsWith('https://calendly.com/exilence/');
}

function absolutizeUrl(href: string) {
  try {
    if (href.startsWith('/')) return `${BASE_URL}${href}`;
    const url = new URL(href);
    if (url.hostname === 'exilence.tech' || url.hostname === 'calendly.com') return url.toString();
    return null;
  } catch {
    return null;
  }
}

function isInternalPageUrl(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'exilence.tech') return false;
    if (parsed.pathname.startsWith('/api/') || parsed.pathname.startsWith('/admin/')) return false;
    if (parsed.pathname.startsWith('/_next/') || parsed.pathname.includes('.')) return false;
    return true;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url: string, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      cache: 'no-store',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'Exilence SEO Technical Crawl Agent/1.0',
      },
    });
  } finally {
    clearTimeout(timeout);
  }
}

function extractFirst(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  return cleanText(match?.[1] || '');
}

function extractAll(html: string, pattern: RegExp) {
  return Array.from(html.matchAll(pattern)).map((match) => match[1] || '');
}

function extractMetaContent(html: string, name: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return extractAttribute(
    html,
    new RegExp(`<meta\\b(?=[^>]*(?:name|property)=["']${escaped}["'])[^>]*>`, 'i'),
    'content'
  );
}

function extractLinkHref(html: string, rel: string) {
  const escaped = rel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return extractAttribute(
    html,
    new RegExp(`<link\\b(?=[^>]*rel=["']${escaped}["'])[^>]*>`, 'i'),
    'href'
  );
}

function extractAttribute(html: string, tagPattern: RegExp, attribute: string) {
  const tag = html.match(tagPattern)?.[0] || '';
  const match = tag.match(new RegExp(`${attribute}=["']([^"']+)["']`, 'i'));
  return cleanText(match?.[1] || '');
}

function extractSchemaTypes(html: string) {
  const types = new Set<string>();
  for (const script of extractAll(html, /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      collectSchemaTypes(JSON.parse(script), types);
    } catch {
      // Ignore malformed JSON-LD here; the page can still be reported by schema validators later.
    }
  }
  return [...types];
}

function collectSchemaTypes(value: unknown, types: Set<string>) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectSchemaTypes(item, types));
    return;
  }
  const record = value as Record<string, unknown>;
  const type = record['@type'];
  if (typeof type === 'string') types.add(type);
  if (Array.isArray(type)) type.filter((item): item is string => typeof item === 'string').forEach((item) => types.add(item));
  Object.values(record).forEach((item) => collectSchemaTypes(item, types));
}

function countMissingImageAlt(html: string) {
  return Array.from(html.matchAll(/<img\b[^>]*>/gi))
    .filter((match) => !/\balt=["'][^"']*["']/i.test(match[0]))
    .length;
}

function countMatches(html: string, pattern: RegExp) {
  return Array.from(html.matchAll(pattern)).length;
}

function countBy(values: string[]) {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) || 0) + 1);
  return counts;
}

function normalizeCrawlUrl(url: string) {
  try {
    const parsed = new URL(url, BASE_URL);
    parsed.hash = '';
    if (parsed.pathname.length > 1) parsed.pathname = parsed.pathname.replace(/\/+$/, '');
    return parsed.toString();
  } catch {
    return url;
  }
}

function safePath(url: string) {
  try {
    return new URL(url).pathname;
  } catch {
    return '/';
  }
}

function cleanText(value: string) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function isImportantPublicPath(path: string) {
  return path === '/' ||
    path === '/services' ||
    path === '/industries' ||
    path === '/work' ||
    path === '/blog' ||
    path.startsWith('/services/') ||
    path.startsWith('/industries/') ||
    path.startsWith('/blog/') ||
    path.startsWith('/ai-guides/') ||
    path.startsWith('/case-study/');
}

async function probeUrl(url: string) {
  try {
    const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    if (response.status === 405) {
      const getResponse = await fetch(url, { method: 'GET', cache: 'no-store' });
      return getResponse.status;
    }
    return response.status;
  } catch {
    return 599;
  }
}

function normalizeKeyword(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function slugify(value: string) {
  return normalizeKeyword(value).replace(/\s+/g, '-').slice(0, 90) || 'item';
}

function titleCase(value: string) {
  return value.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1));
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function istDateKey(date: Date) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function severityRank(severity: SeoPriority) {
  return severity === 'critical' ? 4 : severity === 'high' ? 3 : severity === 'medium' ? 2 : 1;
}

function mapIssueCategoryToRecommendationCategory(issueCategory: SeoIssue['category']): SeoRecommendation['category'] {
  if (issueCategory === 'broken_link' || issueCategory === 'metadata' || issueCategory === 'indexing' || issueCategory === 'technical_crawl') return 'technical';
  if (issueCategory === 'content_refresh') return 'refresh';
  if (issueCategory === 'internal_linking') return 'internal_linking';
  return 'performance';
}

function resolveIssueAgent(issueCategory: SeoIssue['category']) {
  if (issueCategory === 'broken_link') return SEO_BROKEN_LINK_AGENT;
  if (issueCategory === 'technical_crawl') return SEO_TECHNICAL_CRAWL_AGENT;
  return SEO_CONTENT_REFRESH_AGENT;
}

function dedupeBy<T>(items: T[], key: (item: T) => string) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const value = key(item);
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}
