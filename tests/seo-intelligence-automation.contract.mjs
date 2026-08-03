import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

const seoLib = read('app/lib/seoIntelligence.ts');
const vercel = JSON.parse(read('vercel.json'));
const dashboard = read('app/admin/ai-growth/page.tsx');
const topics = read('app/admin/ai-growth/topics/page.tsx');

assert.match(seoLib, /SEO_KEYWORD_DISCOVERY_AGENT/, 'keyword discovery agent must exist');
assert.match(seoLib, /SEO_COMPETITOR_GAP_AGENT/, 'competitor gap agent must exist');
assert.match(seoLib, /SEO_SEARCH_CONSOLE_AGENT/, 'Search Console agent must exist');
assert.match(seoLib, /SEO_BROKEN_LINK_AGENT/, 'broken link monitor must exist');
assert.match(seoLib, /SEO_TECHNICAL_CRAWL_AGENT/, 'technical crawl agent must exist');
assert.match(seoLib, /SEO_INDEXING_AGENT/, 'indexing workflow agent must exist');
assert.match(seoLib, /SEO_DIRECTORY_SUBMISSION_AGENT/, 'directory submission agent must exist');
assert.match(seoLib, /SEO_DIRECTORY_ENTITY/, 'directory prospects must be stored as SEO entities');
assert.match(seoLib, /runSeoIntelligence/, 'SEO orchestrator must be callable');
assert.match(seoLib, /runTechnicalCrawl/, 'technical crawl must run inside SEO intelligence');
assert.match(seoLib, /runDirectorySubmissionAgent/, 'directory submission agent must run inside SEO intelligence');
assert.match(seoLib, /buildDirectoryProfilePackage/, 'directory agent must prepare Exilence profile packages');
assert.match(seoLib, /Clutch/, 'directory agent must include Clutch');
assert.match(seoLib, /GoodFirms/, 'directory agent must include GoodFirms');
assert.match(seoLib, /DesignRush/, 'directory agent must include DesignRush');
assert.match(seoLib, /ready_to_submit/, 'directory agent must track ready-to-submit status');
assert.match(seoLib, /paid_decision_needed/, 'directory agent must track paid-decision status');
assert.match(seoLib, /parseGoogleServiceAccountJson/, 'Search Console credentials must parse downloaded Google JSON');
assert.match(seoLib, /interface SearchConsolePerformance/, 'Search Console status must distinguish connection from returned rows');
assert.match(seoLib, /search_console_rows/, 'SEO run output must report Search Console row count separately');
assert.match(seoLib, /search_console_not_configured/, 'SEO run should only flag Search Console when credentials or API fail');
assert.doesNotMatch(seoLib, /JSON\.parse\(json\.replace\(\/\\n\/g, '\\\\n'\)\)/, 'Search Console parser must not corrupt pretty-printed JSON');
assert.doesNotMatch(seoLib, /searchConsoleRows\.length > 0 \? \[\] : \['search_console_not_configured_or_no_data'\]/, 'Search Console connection must not require nonzero rows');
assert.match(seoLib, /Missing title tag/, 'technical crawl must audit title tags');
assert.match(seoLib, /Missing meta description/, 'technical crawl must audit meta descriptions');
assert.match(seoLib, /Missing canonical URL/, 'technical crawl must audit canonical tags');
assert.match(seoLib, /Orphan-like crawl signal/, 'technical crawl must detect orphan-like pages');
assert.match(seoLib, /manual_content_topic_recommended/, 'topics must stay in manual content mode');

assert.ok(
  vercel.crons.some((cron) => cron.path === '/api/cron/seo-intelligence' && cron.schedule === '30 5 * * *'),
  'daily SEO cron must be configured'
);

assert.match(dashboard, /SEO Intelligence Dashboard/, 'admin dashboard must show SEO intelligence');
assert.match(dashboard, /Manual content mode/, 'dashboard must show manual content mode');
assert.match(dashboard, /Off-Page Directory Queue/, 'dashboard must show off-page directory queue');
assert.match(dashboard, /Directory SEO/, 'dashboard must show directory SEO stats');
assert.match(topics, /Select/, 'topics page must allow selecting manual topics');
assert.doesNotMatch(topics, /Generate case study/i, 'topics page must not auto-generate content');

console.log('seo-intelligence-automation contract passed');
