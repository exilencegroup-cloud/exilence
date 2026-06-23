import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), 'utf8');
}

const route = read('app/api/automation/linkedin-intent-posts/route.ts');
const agent = read('app/lib/linkedinIntentPostDiscovery.ts');

assert.match(route, /requireAutomationAuth\(request\)/);
assert.match(route, /export const runtime\s*=\s*'nodejs'/);
assert.match(route, /export const maxDuration\s*=\s*60/);
assert.match(route, /runLinkedInIntentPostDiscovery/);

assert.match(agent, /LINKEDIN_INTENT_POST_DISCOVERY_AGENT\s*=\s*'linkedin_intent_post_discovery_agent'/);
assert.match(agent, /LINKEDIN_INTENT_POST_ENTITY\s*=\s*'linkedin_intent_post'/);
assert.match(agent, /type:\s*'web_search'/);
assert.match(agent, /Use web search only/);
assert.match(agent, /do not scrape private LinkedIn pages/i);
assert.match(agent, /This agent does not send messages/i);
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

assert.doesNotMatch(agent, /sendEmail/);
assert.doesNotMatch(agent, /runBusinessOpportunityAutoSend/);
assert.doesNotMatch(agent, /createBusinessOpportunityTasks/);
