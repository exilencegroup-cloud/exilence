# Outreach Performance Learning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a results-learning layer for outbound sales agents so future emails and follow-ups improve from sends, opens, clicks, replies, failures, and meeting outcomes.

**Architecture:** Add a durable outreach event ledger, variant attribution, a pure scoring/evaluator module, adaptive message policy helpers, and admin/reporting metrics. Preserve the existing live-send gates, suppression checks, reply-stop behavior, and delivery-attempt safeguards.

**Tech Stack:** Next.js App Router, TypeScript, Supabase/Postgres, existing contract-test style using Node `assert`, Vercel cron routes.

---

## File Ownership Map

- Data/Event worker owns `supabase/migrations/023_outreach_performance_learning.sql`, schema contract tests, and database event APIs in `app/lib/database.ts`.
- Policy worker owns `app/lib/outreachVariantPolicy.ts`, `app/lib/outreachPerformanceLearning.ts`, and matching tests.
- Sender integration worker owns `app/lib/businessOpportunityAgent.ts`, `app/lib/businessOpportunitySender.ts`, `app/lib/followUpResponseComposer.ts`, `app/lib/salesFunnelAutomation.ts`, `app/api/email/replyHandler/route.ts`, and `app/api/email/webhook/route.ts`.
- Dashboard worker owns `app/lib/salesFunnelReport.ts`, `app/admin/analytics/AnalyticsClient.tsx`, `app/admin/business-opportunities/BusinessOpportunitiesClient.tsx`, `app/admin/outbound-automation/OutboundAutomationClient.tsx`, and reporting tests.
- Cron/status worker owns `app/api/automation/outreach-performance/route.ts`, `vercel.json`, `scripts/check-sales-automation-status.mjs`, and cron/status tests.

Workers must not edit files outside their ownership without reporting the need back to the coordinator.

## Task 1: Schema Foundation

**Files:**
- Create: `supabase/migrations/023_outreach_performance_learning.sql`
- Create: `tests/outreach-performance-schema.contract.mjs`

- [ ] **Step 1: Write the failing schema contract**

Create `tests/outreach-performance-schema.contract.mjs`:

```js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}

const migrationPath = 'supabase/migrations/023_outreach_performance_learning.sql';
assert.ok(fs.existsSync(path.join(process.cwd(), migrationPath)), `${migrationPath} should exist`);

const sql = read(migrationPath);

assert.match(sql, /create table if not exists public\.outreach_variants/i);
assert.match(sql, /variant_key text/i);
assert.match(sql, /subject_style text/i);
assert.match(sql, /offer_angle text/i);
assert.match(sql, /create table if not exists public\.outbound_email_events/i);
assert.match(sql, /event_fingerprint text not null/i);
assert.match(sql, /unique\s*\(event_fingerprint\)/i);
assert.match(sql, /provider_message_id text/i);
assert.match(sql, /raw_payload jsonb/i);
assert.match(sql, /create table if not exists public\.outreach_performance_snapshots/i);
assert.match(sql, /result_score numeric/i);
assert.match(sql, /alter table public\.outbound_emails/i);
assert.match(sql, /add column if not exists variant_id uuid/i);
assert.match(sql, /add column if not exists delivered_at timestamptz/i);
assert.match(sql, /alter table public\.email_logs/i);
assert.match(sql, /add column if not exists provider_message_id text/i);
assert.match(sql, /enable row level security/i);
assert.match(sql, /notify pgrst, 'reload schema'/i);
```

- [ ] **Step 2: Run schema contract and verify RED**

Run:

```powershell
node tests/outreach-performance-schema.contract.mjs
```

Expected: FAIL because the migration does not exist.

- [ ] **Step 3: Add migration**

Create `supabase/migrations/023_outreach_performance_learning.sql` with:

```sql
-- Outreach performance learning foundation.
-- Idempotent so production repair/application can be safely repeated.

create table if not exists public.outreach_variants (
  id uuid primary key default gen_random_uuid(),
  variant_key text unique not null,
  agent_name text not null,
  sequence_step integer,
  industry text,
  country text,
  service text,
  campaign text,
  subject_style text,
  opener_style text,
  offer_angle text,
  cta_style text,
  followup_style text,
  risk_level text not null default 'normal',
  active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.outbound_email_events (
  id uuid primary key default gen_random_uuid(),
  outbound_email_id uuid references public.outbound_emails(id) on delete set null,
  email_log_id uuid references public.email_logs(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  prospect_id uuid references public.outbound_prospects(id) on delete set null,
  campaign_id uuid references public.outbound_campaigns(id) on delete set null,
  variant_id uuid references public.outreach_variants(id) on delete set null,
  agent_task_id uuid references public.agent_tasks(id) on delete set null,
  provider text,
  provider_event_id text,
  event_fingerprint text not null,
  provider_message_id text,
  event_type text not null,
  event_time timestamptz,
  received_at timestamptz default now(),
  url text,
  bounce_type text,
  bounce_reason text,
  ip inet,
  user_agent text,
  raw_payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz,
  created_at timestamptz default now(),
  unique(event_fingerprint)
);

create table if not exists public.outreach_performance_snapshots (
  id uuid primary key default gen_random_uuid(),
  snapshot_date date not null,
  segment_key text not null,
  variant_id uuid references public.outreach_variants(id) on delete set null,
  agent_name text,
  campaign text,
  industry text,
  country text,
  service text,
  sent integer not null default 0,
  delivered integer not null default 0,
  opened integer not null default 0,
  clicked integer not null default 0,
  replied integer not null default 0,
  positive_replies integer not null default 0,
  question_replies integer not null default 0,
  not_now_replies integer not null default 0,
  not_interested_replies integer not null default 0,
  wrong_person_replies integer not null default 0,
  meetings_booked integer not null default 0,
  failures integer not null default 0,
  bounces integer not null default 0,
  unsubscribes integer not null default 0,
  result_score numeric not null default 0,
  recommendation text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table public.outbound_emails
  add column if not exists variant_id uuid references public.outreach_variants(id) on delete set null,
  add column if not exists agent_task_id uuid references public.agent_tasks(id) on delete set null,
  add column if not exists provider text,
  add column if not exists delivered_at timestamptz,
  add column if not exists bounced_at timestamptz,
  add column if not exists complained_at timestamptz,
  add column if not exists unsubscribed_at timestamptz,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

alter table public.email_logs
  add column if not exists provider_message_id text,
  add column if not exists outbound_email_id uuid references public.outbound_emails(id) on delete set null,
  add column if not exists variant_id uuid references public.outreach_variants(id) on delete set null,
  add column if not exists metadata jsonb not null default '{}'::jsonb;

create index if not exists idx_outreach_variants_key on public.outreach_variants(variant_key);
create index if not exists idx_outreach_variants_segment on public.outreach_variants(agent_name, industry, country, service, active);
create index if not exists idx_outbound_email_events_message on public.outbound_email_events(provider_message_id, event_type);
create index if not exists idx_outbound_email_events_email on public.outbound_email_events(outbound_email_id, event_type, event_time desc);
create index if not exists idx_outreach_performance_snapshots_segment on public.outreach_performance_snapshots(snapshot_date, segment_key);

alter table public.outreach_variants enable row level security;
alter table public.outbound_email_events enable row level security;
alter table public.outreach_performance_snapshots enable row level security;

drop policy if exists "Allow all" on public.outreach_variants;
create policy "Allow all" on public.outreach_variants for all using (true) with check (true);

drop policy if exists "Allow all" on public.outbound_email_events;
create policy "Allow all" on public.outbound_email_events for all using (true) with check (true);

drop policy if exists "Allow all" on public.outreach_performance_snapshots;
create policy "Allow all" on public.outreach_performance_snapshots for all using (true) with check (true);

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.outreach_variants to anon, authenticated, service_role;
grant select, insert, update, delete on public.outbound_email_events to anon, authenticated, service_role;
grant select, insert, update, delete on public.outreach_performance_snapshots to anon, authenticated, service_role;

notify pgrst, 'reload schema';
```

- [ ] **Step 4: Run schema contract and verify GREEN**

Run:

```powershell
node tests/outreach-performance-schema.contract.mjs
```

Expected: PASS.

## Task 2: Pure Policy And Scoring Modules

**Files:**
- Create: `app/lib/outreachVariantPolicy.ts`
- Create: `app/lib/outreachPerformanceLearning.ts`
- Create: `tests/outreach-performance-learning.contract.mjs`

- [ ] **Step 1: Write failing policy/scoring contract**

Create `tests/outreach-performance-learning.contract.mjs`:

```js
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const policyModule = await import(pathToFileURL(path.join(process.cwd(), 'app/lib/outreachVariantPolicy.ts')).href);
const learningModule = await import(pathToFileURL(path.join(process.cwd(), 'app/lib/outreachPerformanceLearning.ts')).href);

const { buildDefaultOutreachVariant, chooseFollowUpStyle, buildEventFingerprint } = policyModule;
const { scoreOutreachOutcome, summarizeVariantPerformance } = learningModule;

const variant = buildDefaultOutreachVariant({
  agentName: 'business_opportunity_agent',
  industry: '3PL logistics',
  country: 'USA',
  service: 'Automated Sales Agents',
  sequenceStep: 1,
});

assert.equal(variant.subject_style, 'audit');
assert.equal(variant.offer_angle, 'audit_first');
assert.equal(variant.cta_style, 'quick_question');
assert.match(variant.variant_key, /business_opportunity_agent/);
assert.match(variant.variant_key, /automated-sales-agents/);

assert.equal(chooseFollowUpStyle({ opened: false, clicked: false, replied: false, daysSinceSent: 5 }), 'new_subject_lighter_ask');
assert.equal(chooseFollowUpStyle({ opened: true, clicked: false, replied: false, daysSinceSent: 3 }), 'opened_no_reply_small_cta');
assert.equal(chooseFollowUpStyle({ opened: true, clicked: true, replied: false, daysSinceSent: 2 }), 'clicked_no_reply_resource');
assert.equal(chooseFollowUpStyle({ opened: false, clicked: false, replied: true, daysSinceSent: 1 }), 'reply_stop');

assert.equal(scoreOutreachOutcome({ sent: true, positiveReply: true, meetingBooked: true }), 17);
assert.equal(scoreOutreachOutcome({ sent: true, noReplyAfterSequence: true }), -3);
assert.equal(scoreOutreachOutcome({ failure: true, bounce: true }), -16);

const fingerprintA = buildEventFingerprint({
  provider: 'brevo',
  providerEventId: 'evt_1',
  providerMessageId: 'msg_1',
  eventType: 'delivered',
  eventTime: '2026-05-28T00:00:00.000Z',
});
const fingerprintB = buildEventFingerprint({
  provider: 'brevo',
  providerEventId: 'evt_1',
  providerMessageId: 'msg_2',
  eventType: 'opened',
  eventTime: '2026-05-29T00:00:00.000Z',
});
assert.equal(fingerprintA, fingerprintB);

const summary = summarizeVariantPerformance([
  { variantKey: 'v1', sent: true, positiveReply: true },
  { variantKey: 'v1', sent: true, noOpenAfterThreshold: true },
  { variantKey: 'v2', failure: true },
]);

assert.equal(summary.find((item) => item.variantKey === 'v1')?.sent, 2);
assert.equal(summary.find((item) => item.variantKey === 'v1')?.resultScore, 4);
assert.equal(summary.find((item) => item.variantKey === 'v2')?.resultScore, -8);
```

- [ ] **Step 2: Run contract and verify RED**

Run:

```powershell
node --import tsx tests/outreach-performance-learning.contract.mjs
```

If `tsx` is unavailable, run:

```powershell
npx tsx tests/outreach-performance-learning.contract.mjs
```

Expected: FAIL because modules are missing.

- [ ] **Step 3: Implement pure policy module**

Create `app/lib/outreachVariantPolicy.ts` with exported functions:

- `buildDefaultOutreachVariant(input)`
- `chooseFollowUpStyle(input)`
- `buildEventFingerprint(input)`
- `normalizeVariantSegment(value)`

The module must not import database code.

- [ ] **Step 4: Implement pure learning module**

Create `app/lib/outreachPerformanceLearning.ts` with exported functions:

- `scoreOutreachOutcome(input)`
- `summarizeVariantPerformance(events)`
- `buildSnapshotRecommendation(summary)`

The module must not require live Supabase access for pure tests.

- [ ] **Step 5: Run contract and verify GREEN**

Run:

```powershell
npx tsx tests/outreach-performance-learning.contract.mjs
```

Expected: PASS.

## Task 3: Database API And Event Rollups

**Files:**
- Modify: `app/lib/database.ts`
- Create: `tests/outreach-performance-database.contract.mjs`

- [ ] **Step 1: Write failing database API contract**

Create `tests/outreach-performance-database.contract.mjs` that reads `app/lib/database.ts` and asserts:

```js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const source = fs.readFileSync(path.join(process.cwd(), 'app/lib/database.ts'), 'utf8');

assert.match(source, /export interface OutreachVariant/);
assert.match(source, /export interface OutboundEmailEvent/);
assert.match(source, /export interface OutreachPerformanceSnapshot/);
assert.match(source, /outreachVariants:\s*\{/);
assert.match(source, /outboundEmailEvents:\s*\{/);
assert.match(source, /outreachPerformanceSnapshots:\s*\{/);
assert.match(source, /createOrGet/);
assert.match(source, /recordEvent/);
assert.match(source, /applyOutboundEmailEventRollup/);
assert.match(source, /event_fingerprint/);
assert.match(source, /delivered_at/);
assert.match(source, /bounced_at/);
assert.match(source, /complained_at/);
assert.match(source, /unsubscribed_at/);
```

- [ ] **Step 2: Run contract and verify RED**

Run:

```powershell
node tests/outreach-performance-database.contract.mjs
```

Expected: FAIL because APIs are missing.

- [ ] **Step 3: Add database interfaces and payload helpers**

Add TypeScript interfaces for `OutreachVariant`, `OutboundEmailEvent`, and `OutreachPerformanceSnapshot`. Extend `OutboundEmail` and `EmailLog` interfaces with the new columns.

- [ ] **Step 4: Add DB namespaces**

Add:

- `db.outreachVariants.createOrGet(data)`
- `db.outboundEmailEvents.recordEvent(data)`
- `db.outboundEmailEvents.list(options)`
- `db.outboundEmails.applyEventRollup(emailId, event)`
- `db.outreachPerformanceSnapshots.create(data)`
- `db.outreachPerformanceSnapshots.list(options)`

Memory fallback should mirror Supabase behavior enough for tests and local dev.

- [ ] **Step 5: Run contract and verify GREEN**

Run:

```powershell
node tests/outreach-performance-database.contract.mjs
```

Expected: PASS.

## Task 4: Sender And Follow-Up Integration

**Files:**
- Modify: `app/lib/businessOpportunityAgent.ts`
- Modify: `app/lib/businessOpportunitySender.ts`
- Modify: `app/lib/followUpResponseComposer.ts`
- Modify: `app/lib/salesFunnelAutomation.ts`
- Create: `tests/outreach-performance-sender.contract.mjs`

- [ ] **Step 1: Write failing sender contract**

Create `tests/outreach-performance-sender.contract.mjs` asserting the source contains:

```js
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(file) {
  return fs.readFileSync(path.join(process.cwd(), file), 'utf8');
}

const agent = read('app/lib/businessOpportunityAgent.ts');
const sender = read('app/lib/businessOpportunitySender.ts');
const followup = read('app/lib/followUpResponseComposer.ts');
const automation = read('app/lib/salesFunnelAutomation.ts');

assert.match(agent, /outreach_variant/);
assert.match(agent, /buildDefaultOutreachVariant/);
assert.match(sender, /db\.outreachVariants\.createOrGet/);
assert.match(sender, /db\.outboundEmailEvents\.recordEvent/);
assert.match(sender, /variant_id/);
assert.match(sender, /agent_task_id/);
assert.match(sender, /event_type:\s*'sent'/);
assert.match(sender, /follow_up_style/);
assert.match(followup, /chooseFollowUpStyle/);
assert.match(followup, /engagement_state/);
assert.match(automation, /opened_no_reply|clicked_no_reply|no_open/);
assert.match(automation, /last_reply_at/);
```

- [ ] **Step 2: Run contract and verify RED**

Run:

```powershell
node tests/outreach-performance-sender.contract.mjs
```

Expected: FAIL because integrations are missing.

- [ ] **Step 3: Attach initial variant metadata**

In `businessOpportunityAgent.ts`, build a default variant when creating `proposal_outreach` and store it under `proposal_outreach.outreach_variant`.

- [ ] **Step 4: Persist variant and sent event**

In `businessOpportunitySender.ts`, before creating `outbound_emails`, call `db.outreachVariants.createOrGet`. Store `variant_id`, `agent_task_id`, `provider`, and metadata on outbound email and email log. Record a sent event with `event_type: 'sent'`.

- [ ] **Step 5: Attach follow-up engagement state**

When scheduling a business opportunity follow-up, include prior variant metadata and `engagement_state` in `follow_up_tasks.payload`.

- [ ] **Step 6: Adapt follow-up copy**

In `followUpResponseComposer.ts`, call `chooseFollowUpStyle` from task payload engagement state. Keep wording safe: never mention that the user opened or clicked.

- [ ] **Step 7: Run sender contract and focused composer test**

Run:

```powershell
node tests/outreach-performance-sender.contract.mjs
npx tsx tests/follow-up-response-composer.contract.ts
```

Expected: PASS.

## Task 5: Webhook, Reply, Evaluator Route, And Cron

**Files:**
- Modify: `app/api/email/webhook/route.ts`
- Modify: `app/api/email/replyHandler/route.ts`
- Create: `app/api/automation/outreach-performance/route.ts`
- Modify: `vercel.json`
- Modify: `scripts/check-sales-automation-status.mjs`
- Create: `tests/outreach-performance-automation.contract.mjs`

- [ ] **Step 1: Write failing automation contract**

Create a string-based contract that asserts:

- webhook records `outboundEmailEvents.recordEvent`
- webhook correlates by `provider_message_id`
- reply handler marks outbound email `replied_at` or records reply event
- outreach performance route exists and uses `requireAutomationAuth`
- route calls `summarizeVariantPerformance`
- `vercel.json` includes `/api/automation/outreach-performance`
- status script probes `outbound_email_events` or `outreach_performance_snapshots`

- [ ] **Step 2: Run contract and verify RED**

Run:

```powershell
node tests/outreach-performance-automation.contract.mjs
```

Expected: FAIL.

- [ ] **Step 3: Update webhook**

Make the existing email webhook write durable events first, then update rollups. Correlate by provider message ID before any lead-only fallback.

- [ ] **Step 4: Update reply handler**

When a known lead replies, record a `replied` event and update related outbound email when possible. Do not break existing IMAP seen/unseen retry behavior.

- [ ] **Step 5: Add evaluator route**

Create `app/api/automation/outreach-performance/route.ts` with:

- `GET` latest status
- `POST` run evaluator
- `requireAutomationAuth`
- JSON response with score summary and recommendations

- [ ] **Step 6: Add cron and status probe**

Add Vercel cron path for daily evaluator after the sales-channel cron. Extend status script to include snapshot/event counts.

- [ ] **Step 7: Run contract**

Run:

```powershell
node tests/outreach-performance-automation.contract.mjs
```

Expected: PASS.

## Task 6: Reporting And Admin Visibility

**Files:**
- Modify: `app/lib/salesFunnelReport.ts`
- Modify: `app/admin/analytics/AnalyticsClient.tsx`
- Modify: `app/admin/business-opportunities/BusinessOpportunitiesClient.tsx`
- Modify: `app/admin/outbound-automation/OutboundAutomationClient.tsx`
- Create: `tests/outreach-performance-reporting.contract.mjs`

- [ ] **Step 1: Write failing reporting contract**

Create `tests/outreach-performance-reporting.contract.mjs` asserting:

- `SalesFunnelReport` includes `outreachPerformance`
- report includes result score, qualified replies, no-open/no-reply, top variants, worst variants
- analytics UI renders "Outreach Performance"
- business opportunities UI renders variant or engagement state
- outbound automation UI renders recommendations

- [ ] **Step 2: Run contract and verify RED**

Run:

```powershell
node tests/outreach-performance-reporting.contract.mjs
```

Expected: FAIL.

- [ ] **Step 3: Extend report model**

Extend `buildSalesFunnelReport` with empty-safe `outreachPerformance` values calculated from available event/snapshot data.

- [ ] **Step 4: Update admin UI sections**

Add compact existing-style sections with no nested cards:

- result score
- qualified replies
- no-open/no-reply
- top/worst variants
- recommendations

- [ ] **Step 5: Run reporting contract**

Run:

```powershell
node tests/outreach-performance-reporting.contract.mjs
```

Expected: PASS.

## Task 7: Final Verification

**Files:**
- Modify only if verification finds an issue.

- [ ] **Step 1: Run all new contracts**

Run:

```powershell
node tests/outreach-performance-schema.contract.mjs
npx tsx tests/outreach-performance-learning.contract.mjs
node tests/outreach-performance-database.contract.mjs
node tests/outreach-performance-sender.contract.mjs
node tests/outreach-performance-automation.contract.mjs
node tests/outreach-performance-reporting.contract.mjs
```

Expected: PASS.

- [ ] **Step 2: Run existing focused contracts**

Run:

```powershell
node tests/business-opportunity-auto-sender.contract.mjs
npx tsx tests/follow-up-response-composer.contract.ts
npx tsx tests/sales-funnel-report.contract.ts
```

Expected: PASS.

- [ ] **Step 3: Run build**

Run:

```powershell
npm.cmd run build
```

Expected: PASS or report pre-existing unrelated failures with exact output.

- [ ] **Step 4: Production note**

Do not apply the new SQL automatically unless a SQL-capable Supabase credential is available and explicitly approved. Otherwise, tell the user to run `supabase/migrations/023_outreach_performance_learning.sql` in Supabase SQL Editor before relying on production event tracking.

