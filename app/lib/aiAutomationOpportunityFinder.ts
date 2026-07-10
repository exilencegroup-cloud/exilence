import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import type { LookupAddress } from 'node:dns';
import { Agent, fetch as undiciFetch } from 'undici';
import { z } from 'zod';

const PAGE_FETCH_TIMEOUT_MS = 8_000;
const OPENAI_REQUEST_TIMEOUT_MS = 30_000;
const MAX_FETCHED_PAGES = 5;
const MAX_HTML_CHARS = 120_000;
const MAX_REDIRECTS = 5;
const HTML_CONTENT_TYPES = ['text/html', 'application/xhtml+xml'];
const DISCOVERY_FALLBACK_PATHS = ['/services', '/about', '/contact', '/pricing', '/faq'];
const DISCOVERY_RESERVED_FALLBACK_SLOTS = 2;
const DISCOVERY_FALLBACK_BASELINE_SCORE = 1;
const DISCOVERY_KEYWORDS = [
  'about',
  'book',
  'case',
  'contact',
  'demo',
  'faq',
  'how',
  'pricing',
  'process',
  'schedule',
  'service',
  'solution',
  'support',
  'work',
  'workflow',
];

type OpportunityFinderPage = {
  url: string;
  html: string;
  label: string;
};
type InternalPageCandidate = {
  url: string;
  pathname: string;
  score: number;
};

type OpportunityFinderDnsRecord = Pick<LookupAddress, 'address' | 'family'>;
type OpportunityFinderDnsLookup = (
  hostname: string,
  options: { all: true; verbatim: true }
) => Promise<OpportunityFinderDnsRecord[]>;
type OpportunityFinderFetch = typeof undiciFetch;
type OpportunityFinderFetchResponse = Awaited<ReturnType<OpportunityFinderFetch>>;
type OpportunityFinderFetchHtmlResult = {
  finalUrl: string;
  html: string;
};
type OpenAIChatCompletionsResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

const defaultDnsLookup: OpportunityFinderDnsLookup = (hostname, options) => lookup(hostname, options);
const defaultFetchImpl: OpportunityFinderFetch = undiciFetch;
const opportunityFinderTestHookSymbol = Symbol.for('exilence.aiAutomationOpportunityFinder.testHooks');
const isTestMode = process.env.NODE_ENV === 'test' || process.env.TEST_MODE === 'true';

let dnsLookupImpl: OpportunityFinderDnsLookup = defaultDnsLookup;
let fetchImpl: OpportunityFinderFetch = defaultFetchImpl;

export const automationOpportunityRequestSchema = z.object({
  url: z.string().min(1, 'Website URL is required'),
});

export const automationOpportunityLevelSchema = z.enum(['Low', 'Medium', 'High']);

export const automationOpportunityResponseSchema = z.object({
  url: z.string().url(),
  normalizedUrl: z.string().url(),
  report: z.object({
    businessSummary: z.string().min(1),
    customerJourney: z.string().min(1),
    opportunities: z.array(
      z.object({
        name: z.string().min(1),
        useCase: z.string().min(1),
        impact: automationOpportunityLevelSchema,
        difficulty: automationOpportunityLevelSchema,
        reason: z.string().min(1),
      })
    ).min(1).max(6),
    recommendedFirstAutomation: z.object({
      name: z.string().min(1),
      reason: z.string().min(1),
      evidence: z.array(z.string().min(1)).min(1).max(5),
    }),
    roiLogic: z.object({
      summary: z.string().min(1),
      confidence: automationOpportunityLevelSchema,
    }),
    confidenceNotes: z.array(z.string().min(1)).min(1).max(5),
  }),
});

function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function collectMatches(html: string, pattern: RegExp, groupIndex = 1): string[] {
  return [...html.matchAll(pattern)]
    .map((match) => stripHtml(match[groupIndex] ?? ''))
    .filter(Boolean);
}

function stripIpv6Brackets(hostname: string): string {
  return hostname.startsWith('[') && hostname.endsWith(']')
    ? hostname.slice(1, -1)
    : hostname;
}

function parseIpv4Number(rawPart: string): number | null {
  if (!rawPart) {
    return null;
  }

  const normalized = rawPart.toLowerCase();
  let radix = 10;
  let digits = normalized;

  if (normalized.startsWith('0x')) {
    radix = 16;
    digits = normalized.slice(2);
  } else if (/^0[0-7]+$/.test(normalized)) {
    radix = 8;
    digits = normalized.slice(1);
  }

  if (!digits) {
    return 0;
  }

  if (!/^[0-9a-f]+$/i.test(digits)) {
    return null;
  }

  return Number.parseInt(digits, radix);
}

function tryNormalizeIpv4(hostname: string): string | null {
  const normalized = stripIpv6Brackets(hostname).toLowerCase();

  if (isIP(normalized) === 4) {
    return normalized;
  }

  if (normalized.includes(':') || !/^[0-9a-fx.]+$/i.test(normalized)) {
    return null;
  }

  const parts = normalized.split('.');
  if (parts.length < 1 || parts.length > 4 || parts.some((part) => part.length === 0)) {
    return null;
  }

  const parsed = parts.map((part) => parseIpv4Number(part));
  if (parsed.some((part) => part === null)) {
    return null;
  }

  const numbers = parsed as number[];
  const maxFinalValue = 2 ** (8 * (5 - parts.length)) - 1;

  if (numbers.slice(0, -1).some((part) => part < 0 || part > 255)) {
    return null;
  }

  if (numbers[numbers.length - 1] < 0 || numbers[numbers.length - 1] > maxFinalValue) {
    return null;
  }

  let value = numbers[numbers.length - 1];
  for (let index = numbers.length - 2; index >= 0; index -= 1) {
    value += numbers[index] * 2 ** (8 * (4 - index - 1));
  }

  if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) {
    return null;
  }

  return [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
  ].join('.');
}

function isBlockedIpv4(hostname: string): boolean {
  const ipv4 = tryNormalizeIpv4(hostname);
  if (!ipv4) {
    return false;
  }

  const [a, b, c, d] = ipv4.split('.').map(Number);
  const value = (((a << 24) >>> 0) | (b << 16) | (c << 8) | d) >>> 0;
  const inRange = (start: number, end: number) => value >= start && value <= end;

  return (
    inRange(0x00000000, 0x00ffffff) ||
    inRange(0x0a000000, 0x0affffff) ||
    inRange(0x64400000, 0x647fffff) ||
    inRange(0x7f000000, 0x7fffffff) ||
    inRange(0xa9fe0000, 0xa9feffff) ||
    inRange(0xac100000, 0xac1fffff) ||
    inRange(0xc0000000, 0xc00000ff) ||
    inRange(0xc0000200, 0xc00002ff) ||
    inRange(0xc0586300, 0xc05863ff) ||
    inRange(0xc0a80000, 0xc0a8ffff) ||
    inRange(0xc6120000, 0xc613ffff) ||
    inRange(0xc6336400, 0xc63364ff) ||
    inRange(0xcb007100, 0xcb0071ff) ||
    inRange(0xe0000000, 0xefffffff) ||
    inRange(0xf0000000, 0xffffffff)
  );
}

function isBlockedIpv6(hostname: string): boolean {
  const normalized = stripIpv6Brackets(hostname).toLowerCase();
  if (isIP(normalized) !== 6) {
    return false;
  }

  const mappedIpv4Match = normalized.match(/::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mappedIpv4Match) {
    return isBlockedIpv4(mappedIpv4Match[1]);
  }

  const mappedHexMatch = normalized.match(/::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mappedHexMatch) {
    const high = Number.parseInt(mappedHexMatch[1], 16);
    const low = Number.parseInt(mappedHexMatch[2], 16);
    const mappedIpv4 = [
      (high >> 8) & 255,
      high & 255,
      (low >> 8) & 255,
      low & 255,
    ].join('.');
    return isBlockedIpv4(mappedIpv4);
  }

  return (
    normalized === '::' ||
    normalized === '::1' ||
    normalized.startsWith('fc') ||
    normalized.startsWith('fd') ||
    normalized.startsWith('fe8') ||
    normalized.startsWith('fe9') ||
    normalized.startsWith('fea') ||
    normalized.startsWith('feb') ||
    normalized.startsWith('ff') ||
    normalized.startsWith('2001:db8:')
  );
}

function isBlockedIpAddress(address: string): boolean {
  return isBlockedIpv4(address) || isBlockedIpv6(address);
}

function normalizeDnsRecords(hostname: string, records: OpportunityFinderDnsRecord[]): OpportunityFinderDnsRecord[] {
  if (records.length === 0) {
    throw new Error(`Could not resolve ${hostname}`);
  }

  const normalized = new Map<string, OpportunityFinderDnsRecord>();

  for (const record of records) {
    if (record.family !== 4 && record.family !== 6) {
      continue;
    }

    const address = stripIpv6Brackets(record.address);
    if (isIP(address) !== record.family) {
      throw new Error(`Resolved invalid address for ${hostname}`);
    }

    if (isBlockedIpAddress(address)) {
      throw new Error('Private or local network URLs are not supported.');
    }

    normalized.set(`${record.family}:${address}`, { address, family: record.family });
  }

  if (normalized.size === 0) {
    throw new Error(`Could not resolve ${hostname}`);
  }

  return [...normalized.values()];
}

async function resolvePinnedPublicAddresses(url: URL): Promise<OpportunityFinderDnsRecord[]> {
  const hostname = stripIpv6Brackets(url.hostname).toLowerCase();
  const family = isIP(hostname);

  if (family === 4 || family === 6) {
    if (isBlockedIpAddress(hostname)) {
      throw new Error('Private or local network URLs are not supported.');
    }

    return [{ address: hostname, family }];
  }

  return normalizeDnsRecords(hostname, await dnsLookupImpl(hostname, { all: true, verbatim: true }));
}

function createPinnedAgent(url: URL, records: OpportunityFinderDnsRecord[]): Agent {
  const expectedHostname = stripIpv6Brackets(url.hostname).toLowerCase();

  return new Agent({
    connect: {
      lookup(hostname, options, callback) {
        const wantsAllRecords = typeof options === 'object' && Boolean(options?.all);

        if (stripIpv6Brackets(hostname).toLowerCase() !== expectedHostname) {
          if (wantsAllRecords) {
            callback(new Error(`Unexpected lookup hostname: ${hostname}`), []);
            return;
          }

          callback(new Error(`Unexpected lookup hostname: ${hostname}`), '', 0);
          return;
        }

        const family =
          typeof options === 'number'
            ? options
            : typeof options === 'object' && options
              ? options.family === 'IPv4'
                ? 4
                : options.family === 'IPv6'
                  ? 6
                  : (options.family ?? 0)
              : 0;
        const candidates = records.filter((record) => family === 0 || record.family === family);
        const pinned = candidates[0];

        if (!pinned) {
          if (wantsAllRecords) {
            callback(new Error(`No pinned address available for ${hostname}`), []);
            return;
          }

          callback(new Error(`No pinned address available for ${hostname}`), '', family);
          return;
        }

        if (wantsAllRecords) {
          callback(
            null,
            candidates.map((record) => ({
              address: record.address,
              family: record.family,
            }))
          );
          return;
        }

        callback(null, pinned.address, pinned.family);
      },
    },
    keepAliveTimeout: 1,
    keepAliveMaxTimeout: 1,
  });
}

function assertPublicHttpUrl(rawUrl: string): URL {
  const url = new URL(rawUrl);

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are supported.');
  }

  if (!url.hostname) {
    throw new Error('URL hostname is required.');
  }

  if (url.username || url.password) {
    throw new Error('Credentialed URLs are not supported.');
  }

  const hostnameWithOptionalTrailingDot = stripIpv6Brackets(url.hostname).toLowerCase();
  const hostname = hostnameWithOptionalTrailingDot.endsWith('.')
    ? hostnameWithOptionalTrailingDot.slice(0, -1)
    : hostnameWithOptionalTrailingDot;
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.localhost') ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.home.arpa')
  ) {
    throw new Error('Private or local network URLs are not supported.');
  }

  if (isBlockedIpv4(hostname) || isBlockedIpv6(hostname)) {
    throw new Error('Private or local network URLs are not supported.');
  }

  return url;
}

function isHtmlContentType(contentType: string | null): boolean {
  if (!contentType) {
    return false;
  }

  return HTML_CONTENT_TYPES.some((allowed) => contentType.toLowerCase().includes(allowed));
}

async function readBoundedText(response: OpportunityFinderFetchResponse, maxChars: number): Promise<string> {
  if (!response.body) {
    return '';
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = '';

  try {
    while (result.length < maxChars) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      result += decoder.decode(value, { stream: true });
      if (result.length >= maxChars) {
        result = result.slice(0, maxChars);
        await reader.cancel();
        break;
      }
    }

    result += decoder.decode();
  } finally {
    reader.releaseLock();
  }

  return result.slice(0, maxChars);
}

async function fetchHtml(url: string): Promise<OpportunityFinderFetchHtmlResult> {
  let currentUrl = assertPublicHttpUrl(url).toString();

  for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
    const currentParsedUrl = assertPublicHttpUrl(currentUrl);
    const pinnedAddresses = await resolvePinnedPublicAddresses(currentParsedUrl);
    const dispatcher = createPinnedAgent(currentParsedUrl, pinnedAddresses);
    let response: OpportunityFinderFetchResponse | undefined;

    try {
      response = await fetchImpl(currentParsedUrl, {
        headers: {
          'User-Agent': 'ExilenceAutomationOpportunityFinder/1.0',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(PAGE_FETCH_TIMEOUT_MS),
        redirect: 'manual',
        dispatcher,
      });

      if (!response) {
        throw new Error(`Failed to fetch ${currentUrl}: empty response`);
      }

      const status = response.status;
      if (status >= 300 && status < 400) {
        const location = response.headers.get('location');
        if (!location) {
          throw new Error(`Redirect without location from ${currentUrl}`);
        }

        if (redirectCount === MAX_REDIRECTS) {
          throw new Error(`Too many redirects for ${currentUrl}`);
        }

        currentUrl = assertPublicHttpUrl(new URL(location, currentUrl).toString()).toString();
        continue;
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch ${currentUrl}: ${response.status}`);
      }

      const finalUrl = response.url || currentUrl;
      assertPublicHttpUrl(finalUrl);

      const contentType = response.headers.get('content-type');
      if (!isHtmlContentType(contentType)) {
        throw new Error(`Expected HTML content from ${finalUrl}`);
      }

      return {
        finalUrl,
        html: await readBoundedText(response, MAX_HTML_CHARS),
      };
    } finally {
      if (response?.body && !response.bodyUsed) {
        await response.body.cancel().catch(() => {});
      }

      await dispatcher.close();
    }
  }

  throw new Error(`Too many redirects for ${currentUrl}`);
}

function scoreDiscoveredPage(pathname: string, anchorText: string): number {
  const haystack = `${pathname} ${anchorText}`.toLowerCase();
  return DISCOVERY_KEYWORDS.reduce((score, keyword) => {
    return haystack.includes(keyword) ? score + 3 : score;
  }, pathname === '/' ? -10 : 0);
}

function discoverInternalPages(homeUrl: string, html: string): string[] {
  const originUrl = assertPublicHttpUrl(homeUrl);
  const byUrl = new Map<string, InternalPageCandidate>();
  const linkPattern = /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of html.matchAll(linkPattern)) {
    const rawHref = match[1] ?? match[2] ?? match[3] ?? '';
    const anchorText = stripHtml(match[4] ?? '');
    if (!rawHref || rawHref.startsWith('#')) {
      continue;
    }

    let resolved: URL;
    try {
      resolved = assertPublicHttpUrl(new URL(rawHref, originUrl).toString());
    } catch {
      continue;
    }

    if (resolved.origin !== originUrl.origin) {
      continue;
    }

    if (/\.(?:pdf|jpe?g|png|gif|webp|svg|zip|mp4|mp3|css|js)$/i.test(resolved.pathname)) {
      continue;
    }

    resolved.hash = '';
    const absoluteUrl = resolved.toString();
    const score = scoreDiscoveredPage(resolved.pathname, anchorText);
    const existing = byUrl.get(absoluteUrl);
    if (!existing || score > existing.score) {
      byUrl.set(absoluteUrl, { url: absoluteUrl, score, pathname: resolved.pathname });
    }
  }

  const discoveredCandidates = [...byUrl.values()]
    .filter((candidate) => candidate.url !== originUrl.toString())
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      if (a.pathname.length !== b.pathname.length) {
        return a.pathname.length - b.pathname.length;
      }

      return a.url.localeCompare(b.url);
    });

  const maxInternalPages = MAX_FETCHED_PAGES - 1;
  const reservedFallbackSlots = Math.min(DISCOVERY_RESERVED_FALLBACK_SLOTS, DISCOVERY_FALLBACK_PATHS.length, maxInternalPages);
  const selected = discoveredCandidates
    .slice(0, Math.max(0, maxInternalPages - reservedFallbackSlots))
    .map((candidate) => candidate.url);
  const selectedUrls = new Set(selected);

  for (const pathname of DISCOVERY_FALLBACK_PATHS) {
    const fallbackUrl = new URL(pathname, originUrl).toString();
    if (selectedUrls.has(fallbackUrl)) {
      continue;
    }

    if (selected.length < maxInternalPages) {
      selected.push(fallbackUrl);
      selectedUrls.add(fallbackUrl);
    }

    if (selected.length >= maxInternalPages) {
      break;
    }
  }

  if (selected.length < maxInternalPages) {
    const remainingCandidates = [
      ...discoveredCandidates,
      ...DISCOVERY_FALLBACK_PATHS.map((pathname) => ({
        pathname,
        score: DISCOVERY_FALLBACK_BASELINE_SCORE,
        url: new URL(pathname, originUrl).toString(),
      })),
    ]
      .filter((candidate) => candidate.url !== originUrl.toString() && !selectedUrls.has(candidate.url))
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }

        if (a.pathname.length !== b.pathname.length) {
          return a.pathname.length - b.pathname.length;
        }

        return a.url.localeCompare(b.url);
      });

    for (const candidate of remainingCandidates) {
      if (selected.length >= maxInternalPages) {
        break;
      }

      if (!selectedUrls.has(candidate.url)) {
        selected.push(candidate.url);
        selectedUrls.add(candidate.url);
      }
    }
  }

  return selected.slice(0, maxInternalPages);
}

function parseJsonObject(raw: string) {
  const trimmed = raw.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  return JSON.parse(fencedMatch ? fencedMatch[1] : trimmed);
}

function normalizeOpportunityLevelValue(value: unknown): unknown {
  let candidate = value;

  if (candidate && typeof candidate === 'object') {
    const record = candidate as Record<string, unknown>;
    candidate =
      record.level ??
      record.value ??
      record.label ??
      record.score ??
      record.rating ??
      candidate;
  }

  if (typeof candidate === 'number' && Number.isFinite(candidate)) {
    if (candidate <= 1) {
      return 'Low';
    }

    if (candidate >= 3) {
      return 'High';
    }

    return 'Medium';
  }

  if (typeof candidate !== 'string') {
    return 'Medium';
  }

  const normalized = candidate.trim().toLowerCase();
  const words = normalized.replace(/[^a-z]+/g, ' ').trim();

  if (!words) {
    return 'Medium';
  }

  if (
    /\b(high|significant|major|strong|hard|complex|difficult|advanced|heavy)\b/.test(words)
  ) {
    return 'High';
  }

  if (/\b(low|light|easy|simple|minor|minimal)\b/.test(words)) {
    return 'Low';
  }

  if (/\b(medium|moderate|mid|average|balanced|standard)\b/.test(words)) {
    return 'Medium';
  }

  return 'Medium';
}

function normalizeAutomationOpportunityReport(report: unknown) {
  if (!report || typeof report !== 'object') {
    return report;
  }

  const candidate = report as {
    opportunities?: Array<Record<string, unknown>>;
    roiLogic?: Record<string, unknown>;
  };

  const opportunities = Array.isArray(candidate.opportunities)
    ? candidate.opportunities.map((opportunity) => ({
        ...opportunity,
        impact: normalizeOpportunityLevelValue(opportunity.impact),
        difficulty: normalizeOpportunityLevelValue(opportunity.difficulty),
      }))
    : candidate.opportunities;

  const roiLogic =
    candidate.roiLogic && typeof candidate.roiLogic === 'object'
      ? {
          ...candidate.roiLogic,
          confidence: normalizeOpportunityLevelValue(candidate.roiLogic.confidence),
        }
      : candidate.roiLogic;

  return {
    ...candidate,
    opportunities,
    roiLogic,
  };
}

export function normalizeOpportunityFinderUrl(raw: string): string {
  const trimmed = raw.trim();
  const hasExplicitScheme = /^[a-z][a-z\d+\-.]*:\/\//i.test(trimmed);
  const candidate = hasExplicitScheme ? trimmed : `https://${trimmed}`;
  return assertPublicHttpUrl(candidate).toString();
}

export async function fetchOpportunityFinderPages(normalizedUrl: string): Promise<OpportunityFinderPage[]> {
  const homePage = await fetchHtml(normalizedUrl);
  const internalUrls = discoverInternalPages(homePage.finalUrl, homePage.html);
  const settled = await Promise.allSettled(internalUrls.map((url) => fetchHtml(url)));

  return [
    { url: homePage.finalUrl, html: homePage.html, label: 'home' as const },
    ...settled.flatMap((result, index) =>
      result.status === 'fulfilled'
        ? [{ url: result.value.finalUrl, html: result.value.html, label: `page_${index + 1}` }]
        : []
    ),
  ];
}

export function extractOpportunityFinderSignals(pages: OpportunityFinderPage[]) {
  const headings = pages
    .flatMap((page) => collectMatches(page.html, /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi))
    .slice(0, 30);
  const ctas = pages
    .flatMap((page) => collectMatches(page.html, /<(?:a|button)[^>]*>([\s\S]*?)<\/(?:a|button)>/gi))
    .slice(0, 30);
  const forms = pages.filter((page) => /<form\b/i.test(page.html)).map((page) => page.url);
  const faqPages = pages
    .filter((page) => /faq|frequently asked|questions/i.test(page.html))
    .map((page) => page.url);

  return {
    pages: pages.map((page) => ({ url: page.url, label: page.label })),
    headings,
    ctas,
    forms,
    faqPages,
    summaries: pages.map((page) => ({
      url: page.url,
      snippet: stripHtml(page.html).slice(0, 2500),
    })),
  };
}

export async function buildAutomationOpportunityReport(input: {
  normalizedUrl: string;
  signals: ReturnType<typeof extractOpportunityFinderSignals>;
}) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(OPENAI_REQUEST_TIMEOUT_MS),
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      max_tokens: 1800,
      response_format: {
        type: 'json_object',
      },
      messages: [
        {
          role: 'system',
          content:
            'You analyze public business websites for AI automation opportunities. Ground every conclusion in visible website signals, never invent private facts or internal metrics, and respond with a single JSON object only.',
        },
        {
          role: 'user',
          content: JSON.stringify({
            task: 'Analyze the website signals and return exactly one JSON object that matches this shape.',
            schema: {
              businessSummary: 'string',
              customerJourney: 'string',
              opportunities: [
                {
                  name: 'string',
                  useCase: 'string',
                  impact: ['Low', 'Medium', 'High'],
                  difficulty: ['Low', 'Medium', 'High'],
                  reason: 'string',
                },
              ],
              recommendedFirstAutomation: {
                name: 'string',
                reason: 'string',
                evidence: ['string'],
              },
              roiLogic: {
                summary: 'string',
                confidence: ['Low', 'Medium', 'High'],
              },
              confidenceNotes: ['string'],
            },
            constraints: [
              'Return between 1 and 6 opportunities.',
              'recommendedFirstAutomation.evidence must contain 1 to 5 concise strings grounded in the site.',
              'confidenceNotes must contain 1 to 5 concise strings.',
              'Use only the enum values Low, Medium, or High for impact, difficulty, and confidence.',
            ],
            input,
          }),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = (await response.json()) as OpenAIChatCompletionsResponse;
  const raw = data.choices?.[0]?.message?.content ?? '{}';
  const parsedReport = normalizeAutomationOpportunityReport(parseJsonObject(raw));

  return automationOpportunityResponseSchema.parse({
    url: input.normalizedUrl,
    normalizedUrl: input.normalizedUrl,
    report: parsedReport,
  });
}

function setOpportunityFinderTestHooks(hooks: {
  dnsLookup?: OpportunityFinderDnsLookup;
  fetchImpl?: OpportunityFinderFetch;
}) {
  if (hooks.dnsLookup) {
    dnsLookupImpl = hooks.dnsLookup;
  }

  if (hooks.fetchImpl) {
    fetchImpl = hooks.fetchImpl;
  }
}

function resetOpportunityFinderTestHooks() {
  dnsLookupImpl = defaultDnsLookup;
  fetchImpl = defaultFetchImpl;
}

const testHooksTarget = globalThis as typeof globalThis & {
  [opportunityFinderTestHookSymbol]?: {
    set: typeof setOpportunityFinderTestHooks;
    reset: typeof resetOpportunityFinderTestHooks;
  };
};

if (isTestMode) {
  testHooksTarget[opportunityFinderTestHookSymbol] = {
    set: setOpportunityFinderTestHooks,
    reset: resetOpportunityFinderTestHooks,
  };
}
