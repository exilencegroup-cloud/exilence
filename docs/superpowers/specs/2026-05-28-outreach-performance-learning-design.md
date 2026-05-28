# Outreach Performance Learning Design

Date: 2026-05-28
Status: proposed
Owner: Exilence automated sales agents

## Goal

Turn the automated sales agent system from a send-and-follow-up pipeline into a results-learning pipeline. The agents should optimize toward business outcomes: qualified replies, meetings, low failure rates, and clean follow-up handoff.

The existing pipeline already works end to end:

```text
lead discovery -> business opportunity task -> auto sender -> lead -> outbound email -> follow-up task -> reply handler
```

This design adds performance memory, event tracking, adaptive message selection, and admin visibility so each run improves the next one.

## North Star

The primary metric is a weighted result score, not raw open rate.

```text
+10 meeting booked
+6 positive or qualified reply
+3 question reply
+2 open or click
+1 sent/delivered
-3 no open after 5 days
-4 no reply after full sequence
-8 bounce or provider failure
-10 spam complaint, unsubscribe, or not interested
```

Open and click activity are supporting signals. Replies, qualified intent, meetings, and failure suppression are the real optimization targets.

## Current System Summary

The current system has these useful building blocks:

- `businessOpportunityAgent` creates opportunity tasks and draft outreach.
- `businessOpportunityAutoSender` selects eligible send-ready opportunities and sends within daily limits.
- `businessOpportunitySender` creates leads, `email_logs`, `outbound_emails`, and follow-up tasks after successful sends.
- `followUpResponseComposer` creates deterministic follow-up copy from task payload, lead journey context, and lead strategy.
- `salesFunnelAutomation` processes due follow-up tasks and skips follow-up when a reply has arrived.
- `replyHandler` reads IMAP replies, classifies intent, updates `last_reply_at`, creates inbound handoff tasks, and can auto-respond when safe.
- `salesFunnelReport`, analytics admin, agent task admin, business opportunities admin, and outbound automation admin already expose operational health.

Main gaps:

- Provider events are not captured as a durable event ledger.
- Current webhook correlation is fragile because events are not reliably joined by provider message ID.
- `outbound_emails` stores only rollup timestamps and has no explicit variant attribution.
- Email copy variants are not scored against outcomes.
- Follow-up copy does not distinguish no-open, opened-no-reply, clicked-no-reply, failed delivery, or reply classification.
- Dashboards show activity and queue health more than "which agent output produced results."

## Multi-Agent Architecture

The implementation should be split into independent agents with clear ownership.

### 1. Data/Event Agent

Purpose: create durable performance memory.

Owns:

- new Supabase migration for outreach events, variants, and performance snapshots
- database types and CRUD helpers
- provider event ingestion and idempotency
- event rollups back to `outbound_emails`

Primary files:

- `supabase/migrations/023_outreach_performance_learning.sql`
- `app/lib/database.ts`
- `app/api/email/webhook/route.ts`
- `app/lib/brevoService.ts`
- `app/lib/resendService.ts`
- `app/lib/brevoSmtpService.ts`
- `app/lib/emailService.ts`

### 2. Messaging Intelligence Agent

Purpose: attach strategy metadata to every email and choose better future messages.

Owns:

- outreach variant model
- initial message variant selection
- follow-up variant selection
- copy quality scoring
- safe adaptive rules for no-open, opened-no-reply, clicked-no-reply, no-reply, reply, bounce, and failure

Primary files:

- `app/lib/businessOpportunityAgent.ts`
- `app/lib/businessOpportunitySender.ts`
- `app/lib/businessOpportunityAutoSender.ts`
- `app/lib/followUpResponseComposer.ts`
- `app/lib/salesFunnelAutomation.ts`
- `app/lib/emailReplyClassification.ts`
- `app/lib/replyResponseComposer.ts`
- `app/lib/unifiedRevenueJourney.ts`

### 3. Outcome Evaluator Agent

Purpose: compute performance scores and write recommendations.

Owns:

- daily performance evaluator
- scoring model
- cohort calculations by industry, country, service, angle, campaign, run, and confidence bucket
- recommendation generation for tomorrow's sends

Primary files:

- `app/lib/outreachPerformanceLearning.ts`
- `app/api/automation/outreach-performance/route.ts`
- `vercel.json`
- `scripts/automation-run-reporter.cjs`

### 4. Dashboard Agent

Purpose: make performance visible and actionable.

Owns:

- result scoreboard
- agent performance matrix
- outreach cohort tables
- exception lists
- links back to leads, opportunities, emails, and agent tasks

Primary files:

- `app/lib/salesFunnelReport.ts`
- `app/api/admin/sales-funnel/report/route.ts`
- `app/admin/analytics/AnalyticsClient.tsx`
- `app/admin/business-opportunities/BusinessOpportunitiesClient.tsx`
- `app/admin/outbound-automation/OutboundAutomationClient.tsx`
- `app/admin/agent-tasks/AgentTasksClient.tsx`

### 5. Safety/Verification Agent

Purpose: preserve automation reliability and compliance.

Owns:

- tests for schema, event ingestion, scoring, and adaptive follow-up behavior
- no-duplicate-send checks
- suppression and reply-stop checks
- production health checks

Primary files:

- `tests/outreach-performance-learning.contract.ts`
- `tests/business-opportunity-auto-sender.contract.mjs`
- `tests/follow-up-response-composer.contract.ts`
- `tests/email-reply-intelligence.contract.ts`
- `scripts/check-sales-automation-status.mjs`

## Data Model

Add a migration named:

```text
supabase/migrations/023_outreach_performance_learning.sql
```

### `outreach_variants`

Stores controlled strategy metadata for each generated email style.

Fields:

- `id uuid primary key`
- `variant_key text unique not null`
- `agent_name text not null`
- `sequence_step integer`
- `industry text`
- `country text`
- `service text`
- `campaign text`
- `subject_style text`
- `opener_style text`
- `offer_angle text`
- `cta_style text`
- `followup_style text`
- `risk_level text default 'normal'`
- `active boolean default true`
- `metadata jsonb default '{}'::jsonb`
- `created_at timestamptz default now()`
- `updated_at timestamptz default now()`

### `outbound_email_events`

Durable provider and system event ledger.

Fields:

- `id uuid primary key`
- `outbound_email_id uuid references public.outbound_emails(id)`
- `email_log_id uuid references public.email_logs(id)`
- `lead_id uuid references public.leads(id)`
- `prospect_id uuid references public.outbound_prospects(id)`
- `campaign_id uuid references public.outbound_campaigns(id)`
- `variant_id uuid references public.outreach_variants(id)`
- `agent_task_id uuid references public.agent_tasks(id)`
- `provider text`
- `provider_event_id text`
- `event_fingerprint text not null`
- `provider_message_id text`
- `event_type text not null`
- `event_time timestamptz`
- `received_at timestamptz default now()`
- `url text`
- `bounce_type text`
- `bounce_reason text`
- `ip inet`
- `user_agent text`
- `raw_payload jsonb default '{}'::jsonb`
- `processed_at timestamptz`

Add a uniqueness guard:

```text
unique(event_fingerprint)
```

When the provider has an event ID, the fingerprint is built from provider and provider event ID. When the provider has no event ID, the fingerprint is a deterministic hash from provider, provider message ID, event type, URL, and event time.

### `outreach_performance_snapshots`

Daily aggregate memory used by agents.

Fields:

- `id uuid primary key`
- `snapshot_date date not null`
- `segment_key text not null`
- `variant_id uuid references public.outreach_variants(id)`
- `agent_name text`
- `campaign text`
- `industry text`
- `country text`
- `service text`
- `sent integer default 0`
- `delivered integer default 0`
- `opened integer default 0`
- `clicked integer default 0`
- `replied integer default 0`
- `positive_replies integer default 0`
- `question_replies integer default 0`
- `not_now_replies integer default 0`
- `not_interested_replies integer default 0`
- `wrong_person_replies integer default 0`
- `meetings_booked integer default 0`
- `failures integer default 0`
- `bounces integer default 0`
- `unsubscribes integer default 0`
- `result_score numeric default 0`
- `recommendation text`
- `metadata jsonb default '{}'::jsonb`
- `created_at timestamptz default now()`

### Existing Table Additions

Add to `outbound_emails`:

- `variant_id uuid references public.outreach_variants(id)`
- `agent_task_id uuid references public.agent_tasks(id)`
- `provider text`
- `delivered_at timestamptz`
- `bounced_at timestamptz`
- `complained_at timestamptz`
- `unsubscribed_at timestamptz`
- `metadata jsonb default '{}'::jsonb`

Add to `email_logs`:

- `provider_message_id text`
- `outbound_email_id uuid references public.outbound_emails(id)`
- `variant_id uuid references public.outreach_variants(id)`
- `metadata jsonb default '{}'::jsonb`

## Event Flow

### Send Event

When an email is sent:

1. Select or create an `outreach_variants` row.
2. Store `variant_id`, `agent_task_id`, `provider`, and `provider_message_id` on `outbound_emails`.
3. Store a matching `outbound_email_events` row with `event_type = 'sent'`.
4. Store variant metadata in `agent_tasks.output.sent_outreach`.
5. Add current variant state to `lead.journey_context`.

### Provider Event

When a provider webhook arrives:

1. Verify signature when the provider supports it.
2. Store raw event in `outbound_email_events`.
3. Correlate by `provider_message_id` first.
4. Fallback to provider metadata/tags if message ID is missing.
5. Update rollup fields on `outbound_emails`: delivered, opened, clicked, bounced, failed, complained, unsubscribed.
6. Add suppression entries for hard bounce, spam complaint, unsubscribe, and clear not-interested signals.

### Reply Event

When IMAP reply handler processes a reply:

1. Update `leads.last_reply_at`.
2. Mark related `outbound_emails.replied_at`.
3. Store `outbound_email_events.event_type = 'replied'`.
4. Store reply classification in event metadata.
5. Stop ordinary follow-ups through existing journey and reply-stop rules.
6. Create inbound handoff task for positive, question, ambiguous, wrong-person, or manual-review replies.

### No-Response Event

The evaluator creates synthetic events for:

- `no_open_after_5_days`
- `opened_no_reply_after_3_days`
- `clicked_no_reply_after_2_days`
- `no_reply_after_sequence`

These events should affect scoring and follow-up strategy but should not overwrite provider facts.

No-open events are only reliable when provider open tracking is configured and events are flowing. If open tracking is unavailable, the evaluator should use `unknown_open_state` and should not penalize the variant for no-open behavior.

## Adaptive Messaging Policy

Every outgoing message has two parts:

- stable safety and personalization facts
- adaptive strategy metadata

Allowed strategy fields:

- `subject_style`: direct, question, audit, operational-gap, service-specific
- `opener_style`: source-proof, pain-first, company-specific, industry-pattern
- `offer_angle`: audit-first, operational-efficiency, revenue-growth, cost-reduction, customer-experience, partnership
- `cta_style`: quick-question, send-audit, book-call, ask-right-person, soft-permission
- `followup_style`: value-add, reminder, new-angle, lighter-ask, close-loop

The system should choose from controlled variants, not free-form random experiments.

## Behavior Rules

### Initial Outreach

Use highest-scoring active variant for:

- industry
- country
- recommended service
- campaign
- confidence bucket

If no segment data exists, use the default safe variant:

- subject: direct or audit-first
- opener: source-proof
- offer: audit-first
- CTA: quick question

### No Open

If no open is seen after 5 days and no reply exists:

- use a different subject style
- shorter opener
- no mention of tracking
- one light CTA

### Opened, No Reply

If opened but no reply after 3 days:

- do not say "I saw you opened"
- assume mild relevance
- use a smaller CTA such as "Should I send the 2-point audit?"

### Clicked, No Reply

If clicked but no reply after 2 days:

- follow up around the offer/resource
- use a practical next step
- avoid pressure language

### No Reply After Full Sequence

After the configured sequence ends:

- mark as no-response
- lower the segment variant score
- pause outreach unless a future reactivation rule exists

### Positive Reply or Question

- stop normal follow-ups
- classify reply
- create inbound handoff task
- optionally auto-respond only when low risk
- increase variant score

### Not Interested, Spam, Unsubscribe

- suppress lead/email/domain as appropriate
- stop all follow-ups
- decrease variant score sharply

### Provider Failure or Bounce

- do not treat as bad copy by default
- mark delivery issue
- suppress hard bounces
- require review for unresolved provider attempts

## Outcome Evaluator

Create `app/lib/outreachPerformanceLearning.ts`.

Responsibilities:

- load recent `outbound_emails`, `outbound_email_events`, `leads`, `meetings`, `quotes`, `contracts`, and `agent_tasks`
- calculate weighted result scores
- aggregate by variant, agent, industry, country, campaign, source run, service, and confidence bucket
- write `outreach_performance_snapshots`
- create an `agent_tasks` summary run named `outreach_performance_learning_agent`
- recommend active variants for future sends

Create route:

```text
app/api/automation/outreach-performance/route.ts
```

Supported modes:

- `GET`: status/latest snapshot
- `POST`: run evaluator

The route uses `requireAutomationAuth`.

Add cron after the email/reply/follow-up windows:

```text
daily outreach performance evaluator
```

## Dashboard Design

Add performance sections to existing admin surfaces before creating a brand-new page.

### Analytics

Add:

- result score
- qualified reply rate
- meeting rate
- bounce/failure rate
- no-open and no-reply counts
- top variants
- worst variants

### Business Opportunities

Add per-opportunity fields:

- outreach variant
- current engagement state
- latest event
- next follow-up reason
- result score contribution

### Outbound Automation

Add:

- best performing angles
- recommended variants for next run
- underperforming segments
- suppressions/failures to inspect

### Agent Tasks

Add filters for:

- result-producing tasks
- high-confidence failures
- needs-review due to delivery risk
- no-response cohorts

## Guardrails

The learning system must preserve existing safety behavior:

- live send gates stay required
- daily and batch limits stay enforced
- suppression list remains authoritative
- personal email domains remain excluded
- duplicate-contact prevention remains in place
- safety flags block automatic sending
- unresolved delivery attempts require review
- recent replies stop normal follow-ups
- wrong-person and ambiguous replies require human review
- provider failures do not auto-retry blindly
- follow-up retry cap remains in place
- outreach must use public business information only
- AI reply composer must not invent pricing, discounts, guarantees, legal terms, invoices, payment terms, or delivery commitments

## Testing Strategy

Add contract tests for:

- migration exposes required tables and columns
- provider webhook stores durable event rows idempotently
- provider message ID links events to `outbound_emails`
- sent event attaches variant metadata
- reply event marks `replied_at` and stops follow-ups
- no-open/no-reply synthetic events affect score only after thresholds
- positive replies increase score
- bounces and failures suppress or flag safely
- adaptive follow-up chooses expected style for no-open, opened-no-reply, and clicked-no-reply
- evaluator writes snapshots
- dashboard report includes new metrics
- old safety gates still block unsafe sends

## Rollout Plan

Phase 1: Measurement foundation

- add schema
- add database APIs
- capture sent event
- update provider webhook to write event rows
- update `outbound_emails` rollups

Phase 2: Variant attribution

- define controlled variant keys
- attach variant to initial outreach and follow-up
- store variant in `outbound_emails`, `email_logs`, `agent_tasks`, and `follow_up_tasks.payload`

Phase 3: Outcome evaluator

- implement scoring
- store snapshots
- create daily automation route
- add production status check coverage

Phase 4: Adaptive composer

- choose initial variants from performance memory
- adapt follow-ups by engagement state
- keep strict copy safety checks

Phase 5: Dashboard and operator loop

- expose performance metrics
- show recommendations
- list exceptions and low-performing segments

Phase 6: Production hardening

- dry-run evaluator
- deploy migrations
- verify production health probes
- enable evaluator cron
- monitor for one full daily cycle before increasing automation confidence

## Multi-Agent Implementation Sequence

Use parallel work only where write scopes are disjoint.

Round 1:

- Data/Event Agent: migration and database APIs.
- Messaging Intelligence Agent: variant model functions with no provider changes.
- Dashboard Agent: report type extensions and empty-safe UI sections.

Round 2:

- Data/Event Agent: webhook ingestion and rollups.
- Messaging Intelligence Agent: sender/follow-up variant attachment.
- Outcome Evaluator Agent: scoring and snapshot writer.

Round 3:

- Messaging Intelligence Agent: adaptive behavior rules.
- Dashboard Agent: real report sections.
- Safety/Verification Agent: full contract tests and production probe updates.

Round 4:

- Integration owner: resolve conflicts, run full checks, deploy in order, verify production.

## Acceptance Criteria

The feature is complete when:

- every sent outbound email has variant attribution
- provider events are stored durably and idempotently
- replies link back to the related lead and outbound email when possible
- no-response states are calculated without overwriting provider facts
- evaluator produces daily score snapshots
- agents choose future variants from performance history when enough data exists
- follow-up copy changes based on no-open, opened-no-reply, clicked-no-reply, no-reply, reply, and failure cases
- dashboards show outcomes by agent, variant, service, industry, and campaign
- safety gates remain intact
- production status checks can prove health after deployment
