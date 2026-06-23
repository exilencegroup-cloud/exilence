import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), 'utf8');
}

const route = read('app/api/automation/linkedin-intent-posts/route.ts');
const cronRoute = read('app/api/cron/linkedin-intent-posts/route.ts');
const adminRoute = read('app/api/admin/linkedin-intent-posts/route.ts');
const adminPage = read('app/admin/linkedin-intent-posts/page.tsx');
const agent = read('app/lib/linkedinIntentPostDiscovery.ts');
const vercel = JSON.parse(read('vercel.json'));

assert.match(route, /requireAutomationAuth\(request\)/);
assert.match(route, /export const runtime\s*=\s*'nodejs'/);
assert.match(route, /export const maxDuration\s*=\s*60/);
assert.match(route, /runLinkedInIntentPostDiscovery/);
assert.match(cronRoute, /requireAutomationAuth\(request\)/);
assert.match(cronRoute, /DAILY_LINKEDIN_INTENT_POST_LIMIT\s*=\s*10/);
assert.match(cronRoute, /runLinkedInIntentPostDiscovery\(\{\s*limit:\s*DAILY_LINKEDIN_INTENT_POST_LIMIT/s);
assert.match(cronRoute, /\/api\/cron\/linkedin-intent-posts/);

assert.ok(
  vercel.crons?.some((entry) => entry.path === '/api/cron/linkedin-intent-posts' && entry.schedule === '30 7 * * *'),
  'vercel.json should schedule LinkedIn intent posts daily at 1 PM IST / 07:30 UTC'
);

assert.match(agent, /LINKEDIN_INTENT_POST_DISCOVERY_AGENT\s*=\s*'linkedin_intent_post_discovery_agent'/);
assert.match(agent, /LINKEDIN_INTENT_POST_ENTITY\s*=\s*'linkedin_intent_post'/);
assert.match(agent, /type:\s*'web_search'/);
assert.match(agent, /Use web search only/);
assert.match(agent, /do not scrape private LinkedIn pages/i);
assert.match(agent, /This agent does not send messages/i);
assert.match(agent, /Do not invent, shorten, or use placeholder activity IDs/i);
assert.match(agent, /The post must be from a buyer\/requester/i);
assert.match(agent, /isAllowedMarket/);
assert.match(agent, /hasBuyerIntent/);
assert.match(agent, /isRejectedIntent/);
assert.match(agent, /isPlaceholderLinkedInUrl/);
assert.match(agent, /shortActivityId/);
assert.match(agent, /length < 15/);
assert.match(agent, /extractOpenAiCitedLinkedInUrls/);
assert.match(agent, /isCitedLinkedInUrl/);
assert.match(agent, /citedLinkedInUrls\.size === 0\) return false/);
assert.match(agent, /Exact cited LinkedIn post URL from web search annotations/);
assert.match(agent, /REJECTED_INTENT_PATTERNS/);
assert.match(agent, /partner you can trust/);
assert.match(agent, /we are hiring/);
assert.match(agent, /requires_human_approval:\s*true/);
assert.match(agent, /next_agent:\s*'manual_review'/);
assert.match(agent, /review_public_linkedin_intent_post/);
assert.match(agent, /United States/);
assert.match(agent, /United Kingdom/);
assert.match(agent, /Australia/);
assert.match(agent, /United Arab Emirates/);
assert.match(agent, /Canada/);
assert.match(agent, /Europe/);
assert.match(agent, /looking for development partner/);
assert.match(agent, /looking for development agency/);
assert.match(agent, /need software development services/);
assert.match(agent, /linkedin\.com/);
assert.match(adminRoute, /LINKEDIN_INTENT_POST_ENTITY/);
assert.match(adminRoute, /LINKEDIN_INTENT_POST_DISCOVERY_RUN_ENTITY/);
assert.match(adminRoute, /db\.agentTasks\.list/);
assert.match(adminRoute, /status:\s*'needs_review'/);
assert.match(adminRoute, /\/api\/admin\/linkedin-intent-posts/);
assert.match(adminPage, /LinkedIn Intent Posts/);
assert.match(adminPage, /Daily at 1:00 PM IST/);
assert.match(adminPage, /post_url/);
assert.match(adminPage, /poster_profile_url/);
assert.match(adminPage, /company_url/);

assert.doesNotMatch(agent, /sendEmail/);
assert.doesNotMatch(agent, /runBusinessOpportunityAutoSend/);
assert.doesNotMatch(agent, /createBusinessOpportunityTasks/);
