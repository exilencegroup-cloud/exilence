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
  'app/api/automation/lead-discovery/route.ts',
  'app/api/automation/business-opportunities/send/route.ts',
  'app/api/automation/outreach-performance/route.ts',
]) {
  assertFile(file);
}

const vercel = JSON.parse(read('vercel.json'));
const salesCron = read('app/api/cron/sales-channel/route.ts');
const leadDiscovery = read('app/api/automation/lead-discovery/route.ts');
const autoSender = read('app/api/automation/business-opportunities/send/route.ts');
const performance = read('app/api/automation/outreach-performance/route.ts');

for (const cron of [
  { path: '/api/cron/sales-channel', schedule: '15 4 * * *' },
  { path: '/api/automation/outreach-performance', schedule: '15 5 * * *' },
]) {
  assert.ok(
    vercel.crons?.some((entry) => entry.path === cron.path && entry.schedule === cron.schedule),
    `vercel.json should schedule ${cron.path} as ${cron.schedule}`
  );
}

for (const source of [salesCron, leadDiscovery, autoSender, performance]) {
  assert.match(source, /requireAutomationAuth\(request\)/);
  assert.match(source, /export const runtime\s*=\s*'nodejs'/);
  assert.match(source, /export const maxDuration\s*=\s*60/);
  assert.match(source, /export async function GET/);
}

assert.match(salesCron, /runScheduledLeadDiscoveryImport/);
assert.match(salesCron, /runBusinessOpportunityAutoSend/);
assert.match(salesCron, /isIstSunday/);
assert.match(salesCron, /sunday_pause/);
assert.match(leadDiscovery, /runScheduledLeadDiscoveryImport/);
assert.match(leadDiscovery, /auto_send/);
assert.match(autoSender, /runBusinessOpportunityAutoSend/);
assert.match(performance, /summarizeVariantPerformance/);
assert.match(performance, /outreachPerformanceSnapshots\.create/);
assert.doesNotMatch(performance, /variant_id:/);
assert.match(performance, /outreach_performance_snapshot_failed/);
assert.ok(
  performance.indexOf('db.agentTasks.create') !== -1 &&
    performance.indexOf('outreachPerformanceSnapshots.create') !== -1 &&
    performance.indexOf('db.agentTasks.create') < performance.indexOf('outreachPerformanceSnapshots.create'),
  'outreach performance route should create its agent task before writing snapshots'
);
