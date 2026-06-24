import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), 'utf8');
}

function assertFile(file) {
  assert.ok(fs.existsSync(path.join(process.cwd(), file)), `${file} should exist`);
}

for (const file of [
  'vercel.json',
  'app/api/cron/sales-channel/route.ts',
  'app/api/cron/sales-channel-send/route.ts',
  'app/api/cron/linkedin-intent-posts/route.ts',
  'app/api/automation/lead-discovery/route.ts',
  'app/api/automation/linkedin-intent-posts/route.ts',
  'app/api/automation/business-opportunities/send/route.ts',
  'app/api/automation/outreach-performance/route.ts',
]) {
  assertFile(file);
}

const vercel = JSON.parse(read('vercel.json'));
const salesCron = read('app/api/cron/sales-channel/route.ts');
const salesSendCron = read('app/api/cron/sales-channel-send/route.ts');
const linkedinIntentPostsCron = read('app/api/cron/linkedin-intent-posts/route.ts');
const leadDiscovery = read('app/api/automation/lead-discovery/route.ts');
const linkedinIntentPosts = read('app/api/automation/linkedin-intent-posts/route.ts');
const autoSender = read('app/api/automation/business-opportunities/send/route.ts');
const performance = read('app/api/automation/outreach-performance/route.ts');
const scheduledLeadDiscovery = read('app/lib/scheduledLeadDiscovery.ts');
const businessOpportunityAgent = read('app/lib/businessOpportunityAgent.ts');
const businessOpportunityAutoSender = read('app/lib/businessOpportunityAutoSender.ts');
const businessOpportunitySender = read('app/lib/businessOpportunitySender.ts');
const businessOpportunityQualityGate = read('app/lib/businessOpportunityQualityGate.ts');
const brandSystem = read('app/lib/brandSystem.ts');

for (const cron of [
  { path: '/api/cron/sales-channel', schedule: '15 4 * * *' },
  { path: '/api/cron/sales-channel-send', schedule: '30 4 * * *' },
  { path: '/api/cron/sales-channel-send', schedule: '40 4 * * *' },
  { path: '/api/cron/sales-channel-send', schedule: '50 4 * * *' },
  { path: '/api/cron/sales-channel-send', schedule: '0 5 * * *' },
  { path: '/api/cron/sales-channel-send', schedule: '10 5 * * *' },
  { path: '/api/automation/outreach-performance', schedule: '15 5 * * *' },
]) {
  assert.ok(
    vercel.crons?.some((entry) => entry.path === cron.path && entry.schedule === cron.schedule),
    `vercel.json should schedule ${cron.path} as ${cron.schedule}`
  );
}

for (const source of [salesCron, salesSendCron, linkedinIntentPostsCron, leadDiscovery, linkedinIntentPosts, autoSender, performance]) {
  assert.match(source, /requireAutomationAuth\(request\)/);
  assert.match(source, /export const runtime\s*=\s*'nodejs'/);
  assert.match(source, /export const maxDuration\s*=\s*60/);
  assert.match(source, /export async function GET/);
}

assert.match(salesCron, /runScheduledLeadDiscoveryImport/);
assert.match(salesCron, /isIstSunday/);
assert.match(salesCron, /sunday_pause/);
assert.match(salesCron, /sender_runs_in_follow_up_crons/);
assert.doesNotMatch(salesCron, /runBusinessOpportunityAutoSend/);
assert.match(salesSendCron, /runBusinessOpportunityAutoSend/);
assert.match(salesSendCron, /DEFAULT_CRON_SEND_LIMIT\s*=\s*10/);
assert.match(salesSendCron, /sales-channel-lead-discovery-\$\{istDateKey\(requestedAt\)\}/);
assert.match(salesSendCron, /vercel_cron_sales_channel_send/);
assert.match(salesSendCron, /isIstSunday/);
assert.match(salesSendCron, /sunday_pause/);
assert.match(leadDiscovery, /runScheduledLeadDiscoveryImport/);
assert.match(leadDiscovery, /Array\.isArray\(body\.rows\)/);
assert.match(leadDiscovery, /normalizeLeadDiscoveryRows/);
assert.match(leadDiscovery, /createBusinessOpportunityTasks/);
assert.match(leadDiscovery, /upsertLeadDiscoveryTask/);
assert.match(leadDiscovery, /auto_send/);
assert.match(linkedinIntentPosts, /runLinkedInIntentPostDiscovery/);
assert.match(linkedinIntentPosts, /\/api\/automation\/linkedin-intent-posts/);
assert.match(linkedinIntentPostsCron, /runLinkedInIntentPostDiscovery/);
assert.match(linkedinIntentPostsCron, /DAILY_LINKEDIN_INTENT_POST_LIMIT\s*=\s*10/);
assert.match(linkedinIntentPostsCron, /\/api\/cron\/linkedin-intent-posts/);
assert.ok(
  !vercel.crons?.some((entry) => entry.path === '/api/cron/linkedin-intent-posts'),
  'LinkedIn intent posts cron should stay paused until a compliant source is selected'
);
assert.match(autoSender, /runBusinessOpportunityAutoSend/);
assert.match(performance, /summarizeVariantPerformance/);
assert.match(performance, /outreachPerformanceSnapshots\.create/);
assert.doesNotMatch(performance, /variant_id:/);
assert.match(performance, /outreach_performance_snapshot_failed/);
assert.match(scheduledLeadDiscovery, /DEFAULT_OPENAI_DAILY_SEARCH_LIMIT\s*=\s*25/);
assert.match(scheduledLeadDiscovery, /MAX_OPENAI_DAILY_SEARCH_LIMIT\s*=\s*50/);
assert.match(scheduledLeadDiscovery, /OPENAI_DISCOVERY_BATCH_SIZE\s*=\s*10/);
assert.match(scheduledLeadDiscovery, /MAX_OPENAI_DISCOVERY_BATCHES\s*=\s*5/);
assert.match(scheduledLeadDiscovery, /AbortSignal\.timeout\(resolveOpenAiDiscoveryTimeoutMs\(\)\)/);
assert.match(scheduledLeadDiscovery, /OPENAI_DISCOVERY_CANDIDATE_MULTIPLIER\s*=\s*4/);
assert.match(scheduledLeadDiscovery, /OPENAI_CONTACT_PAGE_VERIFY_CONCURRENCY\s*=\s*6/);
assert.match(scheduledLeadDiscovery, /Promise\.allSettled/);
assert.match(scheduledLeadDiscovery, /mapWithConcurrency/);
assert.match(scheduledLeadDiscovery, /findPublicGenericBusinessEmail/);
assert.match(scheduledLeadDiscovery, /extractBestGenericBusinessEmail/);
assert.match(scheduledLeadDiscovery, /isGenericBusinessEmail/);
assert.match(scheduledLeadDiscovery, /BLOCKED_DISCOVERY_EMAIL_LOCAL_PARTS/);
assert.match(scheduledLeadDiscovery, /'careers'/);
assert.match(scheduledLeadDiscovery, /OPENAI_CONTACT_PAGE_FETCH_TIMEOUT_MS\s*=\s*6_000/);
assert.match(businessOpportunityAutoSender, /isBusinessInquiryMailbox/);
assert.match(businessOpportunityAutoSender, /DEFAULT_BATCH_SEND_LIMIT\s*=\s*10/);
assert.match(businessOpportunityAutoSender, /non_business_inquiry_mailbox/);
assert.match(businessOpportunityAutoSender, /BLOCKED_OUTBOUND_EMAIL_LOCAL_PARTS/);
assert.match(businessOpportunityAgent, /Potential AI solutions I would explore/);
assert.match(businessOpportunitySender, /cta:\s*ctas\.primary\.label/);
assert.doesNotMatch(businessOpportunitySender, /cta:\s*`\$\{ctas\.primary\.label\}\s*\|\s*\$\{ctas\.secondary\.label\}`/);
assert.match(businessOpportunitySender, /BRAND\.calendlyUrl/);
assert.doesNotMatch(businessOpportunitySender, /ai-sales-support-operations-agents/);
assert.doesNotMatch(businessOpportunitySender, /ai-marketing-revenue-growth-systems/);
assert.doesNotMatch(businessOpportunitySender, /ai-automation-workflow-systems/);
assert.doesNotMatch(businessOpportunitySender, /ai-analytics-decision-systems/);
assert.doesNotMatch(businessOpportunitySender, /ai-product-website-app-development/);
assert.doesNotMatch(businessOpportunitySender, /ai-strategy-implementation-roadmap/);
assert.match(businessOpportunitySender, /\/services\/revenue-acceleration/);
assert.match(businessOpportunitySender, /\/services\/autonomous-growth-systems/);
assert.match(businessOpportunitySender, /\/services\/autonomous-agent-systems/);
assert.match(businessOpportunitySender, /\/services\/intelligence-decision-systems/);
assert.match(businessOpportunitySender, /\/services\/ai-product-architecture/);
assert.match(brandSystem, /calendlyUrl:\s*'https:\/\/calendly\.com\/exilence\/30min'/);
assert.match(brandSystem, /return BRAND\.website/);
assert.match(brandSystem, /KNOWN_PUBLIC_WEBSITE_PATHS/);
assert.match(brandSystem, /mailto:\$\{BRAND\.contactEmail\}/);
assert.match(businessOpportunityQualityGate, /potential ai solutions/i);
assert.ok(
  performance.indexOf('db.agentTasks.create') !== -1 &&
    performance.indexOf('outreachPerformanceSnapshots.create') !== -1 &&
    performance.indexOf('db.agentTasks.create') < performance.indexOf('outreachPerformanceSnapshots.create'),
  'outreach performance route should create its agent task before writing snapshots'
);
