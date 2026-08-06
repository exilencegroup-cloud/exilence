import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');

const seoLib = read('app/lib/seoIntelligence.ts');
const vercel = JSON.parse(read('vercel.json'));
const dashboard = read('app/admin/ai-growth/page.tsx');
const topics = read('app/admin/ai-growth/topics/page.tsx');
const layout = read('app/layout.tsx');
const aiAutomationAgencyPage = read('app/ai-automation-agency/page.tsx');
const aiSalesAutomationAgencyPage = read('app/ai-sales-automation-agency/page.tsx');
const footer = read('app/sections/Footer.tsx');
const servicesData = read('app/data/servicesData.ts');
const serviceSeoPages = read('app/data/serviceSeoPages.ts');
const sitemap = read('app/sitemap.ts');
const mobileAppPage = read('app/services/mobile-app-development-company/page.tsx');
const nextConfig = read('next.config.js');
const manifest = read('public/manifest.json');

assert.match(seoLib, /SEO_KEYWORD_DISCOVERY_AGENT/, 'keyword discovery agent must exist');
assert.match(seoLib, /SEO_COMPETITOR_GAP_AGENT/, 'competitor gap agent must exist');
assert.match(seoLib, /SEO_SEARCH_CONSOLE_AGENT/, 'Search Console agent must exist');
assert.match(seoLib, /SEO_BROKEN_LINK_AGENT/, 'broken link monitor must exist');
assert.match(seoLib, /SEO_TECHNICAL_CRAWL_AGENT/, 'technical crawl agent must exist');
assert.match(seoLib, /SEO_INDEXING_AGENT/, 'indexing workflow agent must exist');
assert.match(seoLib, /runSeoIntelligence/, 'SEO orchestrator must be callable');
assert.match(seoLib, /runTechnicalCrawl/, 'technical crawl must run inside SEO intelligence');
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
assert.match(seoLib, /mobile app development company/, 'SEO intelligence must track the mobile app development company page');
assert.match(seoLib, /manual_content_topic_recommended/, 'topics must stay in manual content mode');

assert.ok(
  vercel.crons.some((cron) => cron.path === '/api/cron/seo-intelligence' && cron.schedule === '30 5 * * *'),
  'daily SEO cron must be configured'
);

assert.match(dashboard, /SEO Intelligence Dashboard/, 'admin dashboard must show SEO intelligence');
assert.match(dashboard, /Manual content mode/, 'dashboard must show manual content mode');
assert.match(topics, /Select/, 'topics page must allow selecting manual topics');
assert.doesNotMatch(topics, /Generate case study/i, 'topics page must not auto-generate content');
assert.doesNotMatch(aiAutomationAgencyPage, /\/case-study\/ai-lead-qualification-staffing-company/, 'AI automation agency page must not link to removed staffing case study slug');
assert.doesNotMatch(aiAutomationAgencyPage, /\/case-study\/ai-automation-opportunity-finder"/, 'AI automation agency page must not link to removed opportunity finder case study slug');
assert.match(aiAutomationAgencyPage, /\/case-study\/ai-lead-generation/, 'AI automation agency page must link to the existing lead generation case study');
assert.match(aiAutomationAgencyPage, /\/case-study\/ai-automation-opportunity-finder-website-ai-audit-tool/, 'AI automation agency page must link to the existing opportunity finder case study');
assert.doesNotMatch(aiSalesAutomationAgencyPage, /\/case-study\/ai-lead-qualification-staffing-company/, 'AI sales automation agency page must not link to removed staffing case study slug');
assert.match(aiSalesAutomationAgencyPage, /\/case-study\/ai-lead-generation/, 'AI sales automation agency page must link to the existing lead generation case study');
assert.match(nextConfig, /source: '\/case-study\/ai-automation-opportunity-finder'/, 'removed opportunity finder case-study slug must redirect');
assert.match(nextConfig, /destination: '\/case-study\/ai-automation-opportunity-finder-website-ai-audit-tool'/, 'opportunity finder redirect must target the valid case study');
assert.match(nextConfig, /source: '\/case-study\/ai-lead-qualification-staffing-company'/, 'removed staffing case-study slug must redirect');
assert.match(nextConfig, /destination: '\/case-study\/ai-lead-generation'/, 'staffing case-study redirect must target the valid lead generation case study');
assert.match(manifest, /"name": "Exilence"/, 'site manifest must exist for crawler/browser requests');
assert.match(layout, /manifest: "\/manifest\.json"/, 'root metadata must expose the web app manifest');
assert.match(sitemap, /ai-sales-automation-agency/, 'sitemap must include AI sales automation agency page');
assert.match(footer, /AI Sales Automation Agency/, 'footer must link to AI sales automation agency page');
assert.match(servicesData, /mobile-app-development-company/, 'services grid must include mobile app development service');
assert.match(serviceSeoPages, /Mobile App Development Company/, 'mobile app service page config must target the keyword');
assert.match(serviceSeoPages, /AI-powered mobile apps/, 'mobile app service page must include AI app positioning');
assert.match(serviceSeoPages, /visualMap/, 'mobile app service page must define a visual product architecture map');
assert.match(serviceSeoPages, /integrationGroups/, 'mobile app service page must group the integration stack by purpose');
assert.match(serviceSeoPages, /Cross-platform mobile app development for iOS and Android/, 'React Native must explain its role in the mobile app stack');
assert.match(serviceSeoPages, /Payments, subscriptions, checkout flows/, 'Stripe must explain its role in the mobile app stack');
assert.match(sitemap, /mobile-app-development-company/, 'sitemap must include mobile app development service page');
assert.match(mobileAppPage, /MobileAppDevelopmentCompanyPage/, 'mobile app service route must render');
assert.match(mobileAppPage, /canonical: `https:\/\/exilence\.tech\/services\/\$\{config\.slug\}`/, 'mobile app service route must set canonical metadata');

console.log('seo-intelligence-automation contract passed');
