import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(path, 'utf8');
const vercel = JSON.parse(read('vercel.json'));
const mode = read('app/lib/salesAutomationMode.ts');

const cronPaths = vercel.crons.map((cron) => cron.path);

assert.deepEqual(cronPaths, ['/api/cron/seo-intelligence'], 'only SEO cron should remain scheduled');
assert.match(mode, /SALES_AUTOMATION_PAUSE_ENFORCED = true/, 'sales pause must be code-enforced');
assert.match(mode, /sales_automation_fully_paused_until_next_update/, 'pause reason must be explicit');

for (const file of [
  'app/api/cron/sales-channel/route.ts',
  'app/api/cron/sales-channel-send/route.ts',
  'app/api/automation/lead-discovery/route.ts',
  'app/api/automation/business-opportunities/send/route.ts',
  'app/api/automation/outreach-performance/route.ts',
  'app/api/automation/linkedin-intent-posts/route.ts',
  'app/api/cron/linkedin-intent-posts/route.ts',
]) {
  const source = read(file);
  assert.match(source, /isSalesAutomationPaused\(\)/, `${file} must check the sales pause guard`);
  assert.match(source, /skippedAutomation/, `${file} must return a skipped response while paused`);
}

console.log('sales-paused-seo-running contract passed');
