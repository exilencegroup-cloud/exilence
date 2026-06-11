import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), 'utf8');
}

const brandSystem = read('app/lib/brandSystem.ts');
const businessOpportunitySender = read('app/lib/businessOpportunitySender.ts');
const salesFunnelAutomation = read('app/lib/salesFunnelAutomation.ts');
const customerLinkSources = [
  'app/lib/aiAgentEmailSystem.ts',
  'app/lib/aiEmailIntelligence.ts',
  'app/lib/aiEmailResponseSystem.ts',
  'app/lib/brandedEmailTemplates.ts',
  'app/lib/cleanEmailTemplates.ts',
  'app/lib/contractService.ts',
  'app/lib/customerJourneyTemplates.ts',
  'app/lib/emailPathAutomation.ts',
  'app/lib/inboundReadinessTestAgent.ts',
  'app/lib/properEmailTemplates.ts',
  'app/lib/replyResponseComposer.ts',
  'app/lib/resendService.ts',
  'app/lib/salesFunnelAutomation.ts',
  'app/lib/simplifiedEmailTemplates.ts',
  'app/api/quotes/generate/route.ts',
  'app/api/quotes/track-view/route.ts',
  'app/api/quotes/[quoteId]/approve/route.ts',
  'app/api/quotes/[quoteId]/view/route.ts',
].map(read).join('\n');

assert.match(brandSystem, /website:\s*'https:\/\/exilence\.tech'/);
assert.match(brandSystem, /contactEmail:\s*'exilencegroup@gmail\.com'/);
assert.match(brandSystem, /calendlyUrl:\s*'https:\/\/calendly\.com\/exilence\/30min'/);
assert.match(brandSystem, /export function appBaseUrl\(\)\s*{\s*return BRAND\.website;\s*}/);
assert.match(brandSystem, /KNOWN_PUBLIC_WEBSITE_PATHS/);
assert.match(brandSystem, /\/services\/revenue-acceleration/);
assert.match(brandSystem, /\/services\/autonomous-growth-systems/);
assert.match(brandSystem, /\/services\/autonomous-agent-systems/);
assert.match(brandSystem, /\/services\/intelligence-decision-systems/);
assert.match(brandSystem, /\/services\/ai-product-architecture/);
assert.match(brandSystem, /mailto:\$\{BRAND\.contactEmail\}/);

assert.match(businessOpportunitySender, /BRAND\.calendlyUrl/);
assert.match(businessOpportunitySender, /\/services\/revenue-acceleration/);
assert.match(businessOpportunitySender, /\/services\/autonomous-growth-systems/);
assert.match(businessOpportunitySender, /\/services\/autonomous-agent-systems/);
assert.match(businessOpportunitySender, /\/services\/intelligence-decision-systems/);
assert.match(businessOpportunitySender, /\/services\/ai-product-architecture/);

for (const source of [brandSystem, businessOpportunitySender, salesFunnelAutomation]) {
  assert.doesNotMatch(source, /ai-sales-support-operations-agents/);
  assert.doesNotMatch(source, /ai-marketing-revenue-growth-systems/);
  assert.doesNotMatch(source, /ai-automation-workflow-systems/);
  assert.doesNotMatch(source, /ai-analytics-decision-systems/);
  assert.doesNotMatch(source, /ai-product-website-app-development/);
  assert.doesNotMatch(source, /ai-strategy-implementation-roadmap/);
}

assert.doesNotMatch(businessOpportunitySender, /\$\{appBaseUrl\(\)\.replace\(\/\\\/\$\/,\s*''\)\}\/meet/);
assert.match(salesFunnelAutomation, /https:\/\/calendly\.com\/exilence\/30min/);

assert.doesNotMatch(customerLinkSources, /exilence\.vercel\.app/);
assert.doesNotMatch(customerLinkSources, /https:\/\/exilence\.tech\/meet\b/);
assert.doesNotMatch(customerLinkSources, /\/contracts\/[^`'"\s<>]+\/sign/);
assert.doesNotMatch(customerLinkSources, /\/quotes\/\$\{/);
assert.doesNotMatch(customerLinkSources, /Accept Proposal(?: & Start Project)?:\s*https:\/\/calendly\.com\/exilence\/30min/);
assert.doesNotMatch(customerLinkSources, /Review Full Proposal:\s*https:\/\/calendly\.com\/exilence\/30min/);
assert.doesNotMatch(customerLinkSources, /Start Implementation:\s*https:\/\/calendly\.com\/exilence\/30min/);
