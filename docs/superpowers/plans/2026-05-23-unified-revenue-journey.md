# Unified Revenue Journey Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect outbound sales agents and inbound sales agents into one audited sales journey from lead discovery through reply handoff, meeting/proposal readiness, and human-reviewed commercial steps.

**Architecture:** Add a focused `unifiedRevenueJourney` helper module that owns journey stages, next actions, handoff context, activity events, follow-up skip rules, and human-review decisions. Integrate that helper into the existing outbound sender, follow-up automation, email reply handler, and admin/reporting surfaces without introducing a new database table in this pass.

**Tech Stack:** Next.js App Router, TypeScript, Supabase-backed `app/lib/database.ts`, existing `agent_tasks`, `follow_up_tasks`, `activity_log`, `outbound_emails`, and contract tests run through Node/TypeScript plus `tsc` and `next build`.

---

## File Structure

- Create `app/lib/unifiedRevenueJourney.ts`
  - Owns journey stages, next actions, context builders, activity logging helpers, follow-up skip rules, and review-boundary decisions.
- Modify `app/lib/businessOpportunitySender.ts`
  - Writes journey context when first outreach is sent.
  - Schedules follow-up with journey metadata.
  - Logs `journey_outreach_sent` and `journey_follow_up_scheduled`.
- Modify `app/lib/salesFunnelAutomation.ts`
  - Uses unified journey skip rules before sending follow-ups.
  - Logs `journey_follow_up_sent`.
- Modify `app/api/email/replyHandler/route.ts`
  - Writes `journey_reply_received`, `journey_reply_classified`, and inbound handoff context.
  - Creates a reply intelligence agent task with original outbound research context.
- Modify `app/lib/agentOrchestrator.ts`
  - Adds a named `revenueJourney` agent constant for journey handoff audit records.
- Modify `app/admin/business-opportunities/BusinessOpportunitiesClient.tsx`
  - Surfaces journey stage and next action where opportunity payloads already display handoff status.
- Modify `app/lib/salesFunnelReport.ts`
  - Adds lightweight journey counts from existing lead metadata.
- Create `tests/unified-revenue-journey.contract.ts`
  - Verifies the helper module and integrations.
- Update `tests/business-opportunity-agent.contract.ts`
  - Verifies outbound handoff writes unified journey context.
- Update `tests/sales-funnel-automation.contract.ts`
  - Verifies follow-up skip rules respect unified journey terminal states.

---

### Task 1: Add Failing Unified Journey Contract Test

**Files:**
- Create: `tests/unified-revenue-journey.contract.ts`
- Test: `tests/unified-revenue-journey.contract.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/unified-revenue-journey.contract.ts` with:

```ts
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

function read(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}

function assertFile(relativePath: string) {
  assert.ok(fs.existsSync(path.join(process.cwd(), relativePath)), `${relativePath} should exist`);
}

assertFile('app/lib/unifiedRevenueJourney.ts');

const journey = read('app/lib/unifiedRevenueJourney.ts');
const opportunitySender = read('app/lib/businessOpportunitySender.ts');
const replyHandler = read('app/api/email/replyHandler/route.ts');
const salesFunnelAutomation = read('app/lib/salesFunnelAutomation.ts');
const agentOrchestrator = read('app/lib/agentOrchestrator.ts');
const businessOpportunitiesClient = read('app/admin/business-opportunities/BusinessOpportunitiesClient.tsx');

assert.match(journey, /export const JOURNEY_STAGES/);
assert.match(journey, /outreach_sent/);
assert.match(journey, /follow_up_scheduled/);
assert.match(journey, /reply_received/);
assert.match(journey, /proposal_pending_review/);
assert.match(journey, /contract_pending_review/);
assert.match(journey, /export function buildOpportunityJourneyContext/);
assert.match(journey, /export async function markJourneyOutreachSent/);
assert.match(journey, /export async function markJourneyFollowUpScheduled/);
assert.match(journey, /export async function markJourneyReplyReceived/);
assert.match(journey, /export async function createInboundHandoffTask/);
assert.match(journey, /export function shouldSkipJourneyFollowUp/);
assert.match(journey, /export function requiresHumanReviewForJourneyAction/);

assert.match(opportunitySender, /markJourneyOutreachSent/);
assert.match(opportunitySender, /markJourneyFollowUpScheduled/);
assert.match(opportunitySender, /journey_stage/);
assert.match(opportunitySender, /next_action/);
assert.match(opportunitySender, /company_research_summary/);
assert.match(opportunitySender, /recommended_services/);

assert.match(replyHandler, /markJourneyReplyReceived/);
assert.match(replyHandler, /createInboundHandoffTask/);
assert.match(replyHandler, /reply_classification/);
assert.match(replyHandler, /inbound_sales_agent/);

assert.match(salesFunnelAutomation, /shouldSkipJourneyFollowUp/);
assert.match(salesFunnelAutomation, /journey_follow_up_sent/);

assert.match(agentOrchestrator, /revenueJourney/);
assert.match(agentOrchestrator, /revenue_journey_agent/);

assert.match(businessOpportunitiesClient, /journey_stage/);
assert.match(businessOpportunitiesClient, /next_action/);
```

- [ ] **Step 2: Run test to verify it fails**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
```

Expected: FAIL because `app/lib/unifiedRevenueJourney.ts` does not exist yet.

- [ ] **Step 3: Commit the failing test**

```powershell
git add tests/unified-revenue-journey.contract.ts
git commit -m "test: define unified revenue journey contract"
```

---

### Task 2: Create Unified Journey Helper Module

**Files:**
- Create: `app/lib/unifiedRevenueJourney.ts`
- Test: `tests/unified-revenue-journey.contract.ts`

- [ ] **Step 1: Implement the helper module**

Create `app/lib/unifiedRevenueJourney.ts` with:

```ts
import { db, type AgentTask, type FollowUpTask, type Lead } from './database';
import type { BusinessOpportunity } from './businessOpportunityAgent';

export const JOURNEY_STAGES = {
  discovered: 'discovered',
  researched: 'researched',
  outreachReady: 'outreach_ready',
  outreachSent: 'outreach_sent',
  followUpScheduled: 'follow_up_scheduled',
  replyReceived: 'reply_received',
  engaged: 'engaged',
  meetingLinkSent: 'meeting_link_sent',
  meetingBooked: 'meeting_booked',
  meetingComplete: 'meeting_complete',
  proposalDraftReady: 'proposal_draft_ready',
  proposalPendingReview: 'proposal_pending_review',
  proposalSent: 'proposal_sent',
  contractPendingReview: 'contract_pending_review',
  contractSent: 'contract_sent',
  signed: 'signed',
  customer: 'customer',
  nurturing: 'nurturing',
  lost: 'lost',
} as const;

export type RevenueJourneyStage = typeof JOURNEY_STAGES[keyof typeof JOURNEY_STAGES];

export const JOURNEY_NEXT_ACTIONS = {
  sendFirstOutreach: 'send_first_outreach',
  waitForReply: 'wait_for_reply',
  sendFollowUp: 'send_follow_up',
  inboundSalesHandoff: 'inbound_sales_handoff',
  sendMeetingLink: 'send_meeting_link',
  scheduleFutureFollowUp: 'schedule_future_follow_up',
  draftProposal: 'draft_proposal',
  reviewProposal: 'review_proposal',
  reviewContract: 'review_contract',
  startOnboarding: 'start_onboarding',
  stopOutreach: 'stop_outreach',
  manualReview: 'manual_review',
} as const;

export type RevenueJourneyNextAction = typeof JOURNEY_NEXT_ACTIONS[keyof typeof JOURNEY_NEXT_ACTIONS];

export interface RevenueJourneyContext {
  journey_stage: RevenueJourneyStage;
  next_action: RevenueJourneyNextAction;
  next_agent?: string;
  last_agent?: string;
  source_run_id?: string;
  business_opportunity_id?: string;
  company_research_summary?: string;
  detected_gaps?: string[];
  recommended_services?: string[];
  recommended_solution?: string;
  expected_benefits?: string[];
  outreach_email_subject?: string;
  outreach_email_body?: string;
  last_email_sent_at?: string;
  last_reply_at?: string;
  reply_classification?: string;
  human_review_required?: boolean;
  review_reason?: string;
}

const TERMINAL_FOLLOW_UP_STATUSES = new Set([
  'engaged',
  'meeting_booked',
  'meeting_complete',
  'quote_sent',
  'quote_reviewed',
  'contract_sent',
  'signed',
  'customer',
  'lost',
]);

const HUMAN_REVIEW_ACTIONS = new Set([
  'send_quote',
  'send_proposal',
  'send_contract',
  'custom_pricing',
  'discount',
  'refund_or_guarantee',
  'delivery_commitment',
]);

export function buildOpportunityJourneyContext(
  opportunity: BusinessOpportunity,
  sentAt?: string
): RevenueJourneyContext {
  const solutionOpportunities = Array.isArray(opportunity.solution_opportunities)
    ? opportunity.solution_opportunities
    : [];

  return {
    journey_stage: sentAt ? JOURNEY_STAGES.outreachSent : JOURNEY_STAGES.outreachReady,
    next_action: sentAt ? JOURNEY_NEXT_ACTIONS.waitForReply : JOURNEY_NEXT_ACTIONS.sendFirstOutreach,
    next_agent: sentAt ? 'inbound_sales_agent' : 'proposal_outreach_agent',
    last_agent: 'business_opportunity_agent',
    source_run_id: opportunity.source_run_id,
    business_opportunity_id: opportunity.opportunity_id,
    company_research_summary: opportunity.fit_rationale,
    detected_gaps: uniqueStrings(opportunity.detected_gaps),
    recommended_services: uniqueStrings([
      opportunity.recommended_service,
      ...solutionOpportunities.map((solution: any) => solution.service),
    ]),
    recommended_solution: opportunity.recommended_solution,
    expected_benefits: uniqueStrings(solutionOpportunities.flatMap((solution: any) => solution.benefits || [])),
    outreach_email_subject: opportunity.proposal_outreach?.subject,
    outreach_email_body: opportunity.proposal_outreach?.body,
    last_email_sent_at: sentAt,
    human_review_required: false,
  };
}

export function mergeJourneyContext(
  lead: Lead | null | undefined,
  patch: Partial<RevenueJourneyContext>
): RevenueJourneyContext {
  const existing = ((lead as any)?.journey_context || {}) as Partial<RevenueJourneyContext>;
  return {
    ...existing,
    ...patch,
    detected_gaps: patch.detected_gaps || existing.detected_gaps || [],
    recommended_services: patch.recommended_services || existing.recommended_services || [],
    expected_benefits: patch.expected_benefits || existing.expected_benefits || [],
  } as RevenueJourneyContext;
}

export async function updateLeadJourney(
  leadId: string,
  patch: Partial<RevenueJourneyContext>
) {
  const lead = await db.leads.getById(leadId);
  const context = mergeJourneyContext(lead, patch);
  const updated = await db.leads.update(leadId, {
    journey_stage: context.journey_stage,
    next_action: context.next_action,
    next_agent: context.next_agent,
    last_agent: context.last_agent,
    human_review_required: context.human_review_required,
    review_reason: context.review_reason,
    journey_context: context,
  });
  return updated || lead;
}

export async function logJourneyEvent(
  leadId: string,
  eventName: string,
  data: Record<string, any>
) {
  await db.activityLog.logLeadEvent(leadId, eventName, {
    ...data,
    journey_event: true,
  });
}

export async function markJourneyOutreachSent(input: {
  lead: Lead;
  opportunity: BusinessOpportunity;
  sentAt: string;
  taskId?: string;
  outboundEmailId?: string;
}) {
  const context = buildOpportunityJourneyContext(input.opportunity, input.sentAt);
  const updated = await updateLeadJourney(input.lead.id, context);
  await logJourneyEvent(input.lead.id, 'journey_outreach_sent', {
    task_id: input.taskId,
    opportunity_id: input.opportunity.opportunity_id,
    outbound_email_id: input.outboundEmailId,
    journey_stage: context.journey_stage,
    next_action: context.next_action,
  });
  return updated;
}

export async function markJourneyFollowUpScheduled(input: {
  lead: Lead;
  opportunity: BusinessOpportunity;
  followUpTask?: FollowUpTask | null;
}) {
  await updateLeadJourney(input.lead.id, {
    journey_stage: JOURNEY_STAGES.followUpScheduled,
    next_action: JOURNEY_NEXT_ACTIONS.waitForReply,
    next_agent: 'inbound_sales_agent',
    last_agent: 'follow_up_agent',
  });
  await logJourneyEvent(input.lead.id, 'journey_follow_up_scheduled', {
    opportunity_id: input.opportunity.opportunity_id,
    follow_up_task_id: input.followUpTask?.id,
    due_at: input.followUpTask?.due_at,
  });
}

export async function markJourneyReplyReceived(input: {
  lead: Lead;
  classification: string;
  receivedAt: string;
  snippet?: string;
  manualReviewRequired?: boolean;
  reviewReason?: string;
}) {
  const next = resolveReplyJourney(input.classification, input.manualReviewRequired);
  const updated = await updateLeadJourney(input.lead.id, {
    journey_stage: next.stage,
    next_action: next.nextAction,
    next_agent: next.nextAgent,
    last_agent: 'reply_intelligence_agent',
    last_reply_at: input.receivedAt,
    reply_classification: input.classification,
    human_review_required: Boolean(input.manualReviewRequired),
    review_reason: input.reviewReason,
  });
  await logJourneyEvent(input.lead.id, 'journey_reply_classified', {
    classification: input.classification,
    received_at: input.receivedAt,
    snippet: input.snippet?.slice(0, 500),
    journey_stage: next.stage,
    next_action: next.nextAction,
    manual_review_required: Boolean(input.manualReviewRequired),
    review_reason: input.reviewReason,
  });
  return updated;
}

export async function createInboundHandoffTask(input: {
  lead: Lead;
  classification: string;
  replyText: string;
  analysis?: Record<string, any> | null;
}) {
  const context = mergeJourneyContext(input.lead, {
    reply_classification: input.classification,
  });
  return db.agentTasks.create({
    lead_id: input.lead.id,
    agent_name: 'revenue_journey_agent',
    entity_type: 'reply',
    entity_id: `${input.lead.id}:${Date.now()}`,
    status: context.human_review_required ? 'needs_review' : 'completed',
    input: {
      reply_text: input.replyText,
      classification: input.classification,
      journey_context: context,
    },
    output: {
      journey_stage: context.journey_stage,
      next_action: context.next_action,
      next_agent: context.next_agent || 'inbound_sales_agent',
      original_research: {
        company_research_summary: context.company_research_summary,
        detected_gaps: context.detected_gaps,
        recommended_services: context.recommended_services,
        recommended_solution: context.recommended_solution,
        expected_benefits: context.expected_benefits,
      },
      analysis: input.analysis || null,
    },
    confidence: confidenceFromClassification(input.classification),
    requires_human_approval: Boolean(context.human_review_required),
    manager_decision: context.human_review_required ? 'needs_manager_review' : 'trigger_next_agent',
    next_agent: context.next_agent || 'inbound_sales_agent',
    completed_at: new Date().toISOString(),
  });
}

export function shouldSkipJourneyFollowUp(lead: Lead, taskType: string) {
  if (taskType !== 'business_opportunity_followup') return false;
  if (lead.last_reply_at) return true;
  if (TERMINAL_FOLLOW_UP_STATUSES.has(lead.status)) return true;
  const stage = String((lead as any).journey_stage || (lead as any).journey_context?.journey_stage || '');
  return [
    JOURNEY_STAGES.replyReceived,
    JOURNEY_STAGES.engaged,
    JOURNEY_STAGES.meetingLinkSent,
    JOURNEY_STAGES.meetingBooked,
    JOURNEY_STAGES.proposalPendingReview,
    JOURNEY_STAGES.contractPendingReview,
    JOURNEY_STAGES.signed,
    JOURNEY_STAGES.customer,
    JOURNEY_STAGES.lost,
  ].includes(stage as RevenueJourneyStage);
}

export function requiresHumanReviewForJourneyAction(action: string, confidence = 1) {
  return HUMAN_REVIEW_ACTIONS.has(action) || confidence < 0.7;
}

function resolveReplyJourney(classification: string, manualReviewRequired?: boolean): {
  stage: RevenueJourneyStage;
  nextAction: RevenueJourneyNextAction;
  nextAgent: string;
} {
  if (manualReviewRequired) {
    return {
      stage: JOURNEY_STAGES.replyReceived,
      nextAction: JOURNEY_NEXT_ACTIONS.manualReview,
      nextAgent: 'inbound_sales_agent',
    };
  }

  if (classification === 'interested') {
    return {
      stage: JOURNEY_STAGES.engaged,
      nextAction: JOURNEY_NEXT_ACTIONS.sendMeetingLink,
      nextAgent: 'inbound_sales_agent',
    };
  }

  if (classification === 'question') {
    return {
      stage: JOURNEY_STAGES.engaged,
      nextAction: JOURNEY_NEXT_ACTIONS.inboundSalesHandoff,
      nextAgent: 'inbound_sales_agent',
    };
  }

  if (classification === 'not_now') {
    return {
      stage: JOURNEY_STAGES.nurturing,
      nextAction: JOURNEY_NEXT_ACTIONS.scheduleFutureFollowUp,
      nextAgent: 'follow_up_agent',
    };
  }

  if (classification === 'not_interested') {
    return {
      stage: JOURNEY_STAGES.lost,
      nextAction: JOURNEY_NEXT_ACTIONS.stopOutreach,
      nextAgent: 'none',
    };
  }

  return {
    stage: JOURNEY_STAGES.replyReceived,
    nextAction: JOURNEY_NEXT_ACTIONS.manualReview,
    nextAgent: 'inbound_sales_agent',
  };
}

function confidenceFromClassification(classification: string) {
  if (classification === 'interested' || classification === 'not_interested') return 0.9;
  if (classification === 'question' || classification === 'not_now') return 0.82;
  return 0.6;
}

function uniqueStrings(values: unknown[]) {
  return Array.from(
    new Set(
      values
        .filter((value): value is string => typeof value === 'string')
        .map((value) => value.trim())
        .filter(Boolean)
    )
  );
}
```

- [ ] **Step 2: Run test to verify it advances**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
```

Expected: FAIL on integration assertions because the new helper exists but is not imported by outbound/reply/follow-up paths yet.

- [ ] **Step 3: Run TypeScript check**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: PASS. If it fails on unknown dynamic lead fields, keep `Lead` access through `(lead as any)` and preserve the public helper signatures.

- [ ] **Step 4: Commit helper**

```powershell
git add app/lib/unifiedRevenueJourney.ts
git commit -m "feat: add unified revenue journey helper"
```

---

### Task 3: Connect Outbound First Outreach to Journey State

**Files:**
- Modify: `app/lib/businessOpportunitySender.ts`
- Test: `tests/unified-revenue-journey.contract.ts`
- Test: `tests/business-opportunity-agent.contract.ts`

- [ ] **Step 1: Add imports**

In `app/lib/businessOpportunitySender.ts`, add:

```ts
import {
  buildOpportunityJourneyContext,
  markJourneyFollowUpScheduled,
  markJourneyOutreachSent,
} from './unifiedRevenueJourney';
```

- [ ] **Step 2: Add journey context to lead data**

Inside `upsertLeadForOpportunity`, after `const technicalApproach = ...`, add:

```ts
  const journeyContext = buildOpportunityJourneyContext(opportunity, sentAt);
```

Then add these fields to `leadData`:

```ts
    journey_stage: journeyContext.journey_stage,
    next_action: journeyContext.next_action,
    next_agent: journeyContext.next_agent,
    last_agent: journeyContext.last_agent,
    human_review_required: journeyContext.human_review_required,
    journey_context: journeyContext,
```

- [ ] **Step 3: Mark outreach and follow-up journey events**

In `approveAndSendBusinessOpportunity`, after `const followUpTask = await scheduleBusinessOpportunityFollowUp(...)`, add:

```ts
  const journeyLead = await markJourneyOutreachSent({
    lead,
    opportunity,
    sentAt,
    taskId: task.id,
    outboundEmailId: outboundEmail.id,
  });
  await markJourneyFollowUpScheduled({
    lead: journeyLead || lead,
    opportunity,
    followUpTask,
  });
```

Return `journeyLead || lead` in the result:

```ts
    lead: journeyLead || lead,
```

- [ ] **Step 4: Add journey fields to sent outreach payload**

In `sent_outreach`, add:

```ts
        journey_stage: 'follow_up_scheduled',
        next_action: 'wait_for_reply',
        next_agent: INBOUND_SALES_AGENT,
```

- [ ] **Step 5: Run contract tests**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
node tests\business-opportunity-agent.contract.ts
```

Expected: unified test still fails on reply/follow-up/admin assertions; business-opportunity test passes.

- [ ] **Step 6: Commit outbound integration**

```powershell
git add app/lib/businessOpportunitySender.ts tests/business-opportunity-agent.contract.ts
git commit -m "feat: connect outbound outreach to revenue journey"
```

---

### Task 4: Connect Follow-up Automation to Journey Skip Rules

**Files:**
- Modify: `app/lib/salesFunnelAutomation.ts`
- Test: `tests/unified-revenue-journey.contract.ts`
- Test: `tests/sales-funnel-automation.contract.ts`

- [ ] **Step 1: Add helper import**

In `app/lib/salesFunnelAutomation.ts`, add:

```ts
import { logJourneyEvent, shouldSkipJourneyFollowUp } from './unifiedRevenueJourney';
```

- [ ] **Step 2: Use journey skip rule before generic skip rule**

At the start of `processFollowUpTask`, replace:

```ts
  if (lead && shouldSkipFollowUpForLead(lead, task.type)) {
```

with:

```ts
  if (lead && (shouldSkipJourneyFollowUp(lead, task.type) || shouldSkipFollowUpForLead(lead, task.type))) {
```

- [ ] **Step 3: Log unified follow-up event**

In `processBusinessOpportunityFollowUpTask`, after `db.activityLog.logLeadEvent(...)`, add:

```ts
  if (result.success) {
    await logJourneyEvent(lead.id, 'journey_follow_up_sent', {
      task_id: task.id,
      opportunity_id: task.payload?.opportunity_id,
      email_log_id: result.emailLogId,
      outbound_email_id: result.outboundEmailId,
      next_action: 'wait_for_reply',
    });
  }
```

- [ ] **Step 4: Strengthen sales funnel contract**

In `tests/sales-funnel-automation.contract.ts`, add static assertions:

```ts
const source = read('app/lib/salesFunnelAutomation.ts');
assert.match(source, /shouldSkipJourneyFollowUp/);
assert.match(source, /journey_follow_up_sent/);
```

If the file does not currently have a `read` helper, add:

```ts
import fs from 'node:fs';
import path from 'node:path';

function read(relativePath: string) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
}
```

- [ ] **Step 5: Run tests**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
node tests\sales-funnel-automation.contract.ts
```

Expected: unified test still fails on reply/admin assertions; sales funnel test passes.

- [ ] **Step 6: Commit follow-up integration**

```powershell
git add app/lib/salesFunnelAutomation.ts tests/sales-funnel-automation.contract.ts
git commit -m "feat: apply revenue journey rules to follow-ups"
```

---

### Task 5: Connect Reply Handler to Inbound Handoff

**Files:**
- Modify: `app/api/email/replyHandler/route.ts`
- Modify: `app/lib/agentOrchestrator.ts`
- Test: `tests/unified-revenue-journey.contract.ts`
- Test: `tests/security-guardrails.contract.ts`

- [ ] **Step 1: Add revenue journey agent name**

In `app/lib/agentOrchestrator.ts`, add to `AGENT_NAMES`:

```ts
  revenueJourney: 'revenue_journey_agent',
```

- [ ] **Step 2: Add reply handler imports**

In `app/api/email/replyHandler/route.ts`, add:

```ts
import {
  createInboundHandoffTask,
  markJourneyReplyReceived,
} from '../../../lib/unifiedRevenueJourney';
```

- [ ] **Step 3: Extend reply application return shape**

Change `applyReplyToExistingLead` return values to include:

```ts
journeyUpdated?: boolean;
handoffTaskId?: string;
```

After `await db.leads.update(lead.id, { last_reply_at: receivedAt });`, add:

```ts
  const manualReviewRequired = Boolean(analysis.signals.wrongPerson || analysis.signals.ambiguous);
  const journeyLead = await markJourneyReplyReceived({
    lead,
    classification: analysis.classification,
    receivedAt,
    snippet: emailContent,
    manualReviewRequired,
    reviewReason: manualReviewRequired ? analysis.reason : undefined,
  });
  const handoffTask = await createInboundHandoffTask({
    lead: journeyLead || lead,
    classification: analysis.classification,
    replyText: emailContent,
    analysis: analysis as unknown as Record<string, any>,
  });
```

When returning from each branch, include:

```ts
handoffTaskId: handoffTask.id,
journeyUpdated: true,
```

For the early manual-review branch, return:

```ts
    return {
      leadId: lead.id,
      statusUpdated: false,
      manualReviewRequired: true,
      handoffTaskId: handoffTask.id,
      journeyUpdated: true,
    };
```

- [ ] **Step 4: Include handoff task in API result**

In the `results.push` payload, add:

```ts
        handoffTaskId: 'handoffTaskId' in leadResult ? leadResult.handoffTaskId : undefined,
        journeyUpdated: Boolean('journeyUpdated' in leadResult && leadResult.journeyUpdated),
```

- [ ] **Step 5: Run tests**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
node tests\security-guardrails.contract.ts
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: unified test still fails only on admin assertions; security and TypeScript pass.

- [ ] **Step 6: Commit reply handoff**

```powershell
git add app/api/email/replyHandler/route.ts app/lib/agentOrchestrator.ts
git commit -m "feat: hand off replies to unified revenue journey"
```

---

### Task 6: Surface Journey Stage in Business Opportunities Admin

**Files:**
- Modify: `app/admin/business-opportunities/BusinessOpportunitiesClient.tsx`
- Test: `tests/unified-revenue-journey.contract.ts`
- Test: `tests/business-opportunity-agent.contract.ts`

- [ ] **Step 1: Extend opportunity type**

In the `BusinessOpportunity` type/interface in `BusinessOpportunitiesClient.tsx`, add:

```ts
  journey_stage?: string;
  next_action?: string;
```

If the component uses a nested `sent_outreach` type, add:

```ts
  sent_outreach?: {
    journey_stage?: string;
    next_action?: string;
    next_agent?: string;
    [key: string]: any;
  };
```

- [ ] **Step 2: Add display helpers**

Add near the local formatting helpers:

```ts
function formatJourneyLabel(value?: string) {
  if (!value) return 'Not started';
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
```

- [ ] **Step 3: Render journey state in selected opportunity details**

In the selected opportunity details area, add:

```tsx
<div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
  <p className="text-xs uppercase tracking-[0.18em] text-white/40">Revenue Journey</p>
  <div className="mt-3 grid gap-3 sm:grid-cols-2">
    <div>
      <p className="text-xs text-white/45">Stage</p>
      <p className="text-sm font-medium text-white">
        {formatJourneyLabel(selected.sent_outreach?.journey_stage || selected.journey_stage || selected.handoff_status)}
      </p>
    </div>
    <div>
      <p className="text-xs text-white/45">Next action</p>
      <p className="text-sm font-medium text-white">
        {formatJourneyLabel(selected.sent_outreach?.next_action || selected.next_action || selected.next_agent)}
      </p>
    </div>
  </div>
</div>
```

Place this near the current handoff status block, not inside another card if the section is already card-styled.

- [ ] **Step 4: Run tests**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
node tests\business-opportunity-agent.contract.ts
```

Expected: PASS.

- [ ] **Step 5: Commit admin visibility**

```powershell
git add app/admin/business-opportunities/BusinessOpportunitiesClient.tsx
git commit -m "feat: show revenue journey state in opportunities admin"
```

---

### Task 7: Add Sales Funnel Report Journey Counts

**Files:**
- Modify: `app/lib/salesFunnelReport.ts`
- Test: `tests/sales-funnel-report.contract.ts`

- [ ] **Step 1: Add report shape**

In `app/lib/salesFunnelReport.ts`, extend the report interface with:

```ts
  revenueJourney: {
    byStage: Record<string, number>;
    needsReview: number;
    waitingForReply: number;
    inboundHandoffs: number;
  };
```

- [ ] **Step 2: Add helper**

Add:

```ts
function buildRevenueJourneySummary(leads: Lead[]) {
  const byStage = leads.reduce<Record<string, number>>((acc, lead) => {
    const stage = String((lead as any).journey_stage || (lead as any).journey_context?.journey_stage || 'unknown');
    acc[stage] = (acc[stage] || 0) + 1;
    return acc;
  }, {});

  return {
    byStage,
    needsReview: leads.filter((lead) => Boolean((lead as any).human_review_required || (lead as any).journey_context?.human_review_required)).length,
    waitingForReply: leads.filter((lead) => {
      const action = String((lead as any).next_action || (lead as any).journey_context?.next_action || '');
      return action === 'wait_for_reply';
    }).length,
    inboundHandoffs: leads.filter((lead) => {
      const agent = String((lead as any).next_agent || (lead as any).journey_context?.next_agent || '');
      return agent === 'inbound_sales_agent';
    }).length,
  };
}
```

- [ ] **Step 3: Include summary in report**

Inside `buildSalesFunnelReport`, add:

```ts
  const revenueJourney = buildRevenueJourneySummary(leads);
```

and include `revenueJourney` in the returned object.

- [ ] **Step 4: Strengthen report contract**

In `tests/sales-funnel-report.contract.ts`, add an assertion after report generation:

```ts
assert.ok(report.revenueJourney);
assert.equal(typeof report.revenueJourney.byStage, 'object');
assert.equal(typeof report.revenueJourney.needsReview, 'number');
assert.equal(typeof report.revenueJourney.waitingForReply, 'number');
assert.equal(typeof report.revenueJourney.inboundHandoffs, 'number');
```

- [ ] **Step 5: Run tests**

Run:

```powershell
node tests\sales-funnel-report.contract.ts
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: PASS.

- [ ] **Step 6: Commit report summary**

```powershell
git add app/lib/salesFunnelReport.ts tests/sales-funnel-report.contract.ts
git commit -m "feat: add revenue journey summary to sales funnel report"
```

---

### Task 8: Full Verification and Production Safety Check

**Files:**
- Verify only.

- [ ] **Step 1: Run focused contract tests**

Run:

```powershell
node tests\unified-revenue-journey.contract.ts
node tests\business-opportunity-agent.contract.ts
node tests\business-opportunity-auto-sender.contract.mjs
node tests\sales-funnel-automation.contract.ts
node tests\sales-funnel-report.contract.ts
node tests\security-guardrails.contract.ts
```

Expected: all exit `0`.

- [ ] **Step 2: Run TypeScript**

Run:

```powershell
.\node_modules\.bin\tsc.cmd --noEmit --pretty false --incremental false
```

Expected: exit `0`.

- [ ] **Step 3: Run production build**

Run:

```powershell
npm.cmd run build
```

Expected: `Compiled successfully` and exit `0`.

- [ ] **Step 4: Review diff for live-send risk**

Run:

```powershell
git diff -- app/lib/unifiedRevenueJourney.ts app/lib/businessOpportunitySender.ts app/lib/salesFunnelAutomation.ts app/api/email/replyHandler/route.ts app/admin/business-opportunities/BusinessOpportunitiesClient.tsx app/lib/salesFunnelReport.ts
```

Expected:

- no new route that sends email without existing auth
- no removed suppression checks
- no removed daily cap checks
- no quote/proposal/contract auto-send without approval
- no secret printed to logs

- [ ] **Step 5: Commit final verification marker if needed**

If previous tasks were committed separately, no final code commit is needed. If any verification-only docs were updated, commit them with:

```powershell
git add <changed-docs>
git commit -m "docs: record unified revenue journey verification"
```

---

## Self-Review

Spec coverage:

- Shared journey state: Task 2.
- Outbound handoff: Task 3.
- Follow-up behavior: Task 4.
- Reply-to-inbound bridge: Task 5.
- Human-review boundaries: Task 2 helper plus existing quote/contract approval path preserved in Task 8 checks.
- Admin visibility: Task 6 and Task 7.
- Tests: Tasks 1, 4, 5, 6, 7, 8.

Placeholder scan:

- No `TBD`, `TODO`, or vague implementation steps are intentionally left.
- Every code-changing step includes concrete code.

Type consistency:

- Journey state fields use `journey_stage`, `next_action`, `next_agent`, `last_agent`, `human_review_required`, `review_reason`, and `journey_context` consistently.
- Business opportunity handoff uses existing `business_opportunity_agent`, `proposal_outreach_agent`, and `inbound_sales_agent` names.
- A new audit agent name `revenue_journey_agent` is added through `AGENT_NAMES.revenueJourney`.

