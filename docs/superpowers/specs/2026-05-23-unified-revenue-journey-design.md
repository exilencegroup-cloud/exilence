# Unified Revenue Journey Design

## Goal

Unify Exilence outbound sales agents and inbound sales agents into one revenue journey that can move a lead from discovery to customer with clear automation boundaries.

The system should automate normal sales motion, but pause for human approval before commercial or legal commitments such as quote sending, contract sending, custom pricing, discounts, guarantees, or delivery promises.

## Current System

The current codebase already has most of the ingredients:

- Lead discovery produces public business leads and stores them in admin.
- Business opportunity agents research each company, detect gaps, match Exilence services, and create branded outreach.
- Business opportunity auto-sender can send first outreach with suppression, personal-email, safety-flag, duplicate, provider, and daily-cap checks.
- First outreach now creates a lead, records outbound email state, sets handoff intent to inbound sales, and schedules a business-opportunity follow-up.
- Follow-up automation can process due tasks and send business-opportunity follow-ups.
- Reply handler can classify replies, update lead status, stop sequences, schedule later follow-ups, or send a meeting link for interested replies.
- Inbound sales, readiness testing, meeting completion, quote generation, approval, contract, and onboarding pieces already exist.

The missing part is a single shared journey model that tells every agent where the lead is, why it is there, what context it should use, and what the next safe action is.

## Approaches Considered

### Option A: Minimal Handoff Patch

Keep outbound and inbound mostly separate, but add a few fields when outbound creates a lead.

This is fast, but the journey can still drift because each automation decides its own next step.

### Option B: Unified Journey State on Existing Tables

Use existing `leads`, `agent_tasks`, `follow_up_tasks`, `outbound_emails`, and `activity_log` tables, but add a shared journey contract through lead fields and task payloads.

This is the recommended approach. It creates one sales channel without a large database redesign.

### Option C: New Dedicated Journey Table

Create a `revenue_journeys` table as the canonical source of truth.

This is cleaner long term, but heavier. It adds migration, admin UI, and backfill work before we need it.

## Recommended Architecture

Use Option B now: one unified journey state carried through the existing lead and agent task system.

The system should treat the lead record as the live customer/prospect record, agent tasks as the reasoning/audit trail, follow-up tasks as scheduled work, outbound emails as delivery history, and activity logs as the timeline.

## Journey Stages

Each lead should have a clear stage and next action. The implementation can store these as regular lead fields where supported, or in lead/task metadata where the schema is flexible.

Recommended journey stages:

- `discovered`: lead found, not yet researched.
- `researched`: business studied and fit scored.
- `outreach_ready`: safe outreach drafted.
- `outreach_sent`: first email sent.
- `follow_up_scheduled`: waiting for reply or next follow-up.
- `reply_received`: prospect replied.
- `engaged`: positive or question reply.
- `meeting_link_sent`: meeting booking path opened.
- `meeting_booked`: meeting exists.
- `meeting_complete`: meeting is completed and summarized.
- `proposal_draft_ready`: quote/proposal drafted.
- `proposal_pending_review`: human approval needed.
- `proposal_sent`: approved commercial proposal sent.
- `contract_pending_review`: contract generated and awaiting approval.
- `contract_sent`: approved contract sent.
- `signed`: contract signed.
- `customer`: onboarding started.
- `nurturing`: not now, future follow-up scheduled.
- `lost`: unsubscribe, not interested, bad fit, or unsafe.

## Agent Responsibilities

### Lead Discovery Agent

Find public business leads, avoid private/personal data, deduplicate, and store the lead discovery run.

Output:

- lead source
- business email or public contact route
- website
- industry
- confidence
- risk notes

### Business Research Agent

Study the public business context and identify whether Exilence can help.

Output:

- detected business gaps
- likely use cases
- service fit
- reason to skip or proceed
- confidence and safety flags

### Solution Match Agent

Select the best Exilence services for that business.

Output:

- primary recommended service
- supporting service options
- likely benefits
- implementation ideas
- expected outcomes

### Outreach Agent

Create and send branded first outreach when safe.

Allowed to run automatically if:

- live send is enabled
- real outbound sends are enabled
- daily cap has room
- email is public business email
- lead is not suppressed
- lead has not already received first outreach
- no safety flags remain

Output:

- email log
- outbound email row
- lead status
- first follow-up task
- next agent set to inbound sales

### Follow-up Agent

Send scheduled follow-ups if no reply or terminal state exists.

Allowed to run automatically if:

- lead is still in a follow-up-eligible status
- daily cap has room
- no reply has already changed the journey
- follow-up task is due

### Reply Intelligence Agent

Classify replies and decide the next safe action.

Classifications:

- interested
- question
- not now
- not interested
- wrong person
- ambiguous
- unsubscribe or complaint

Allowed automatic actions:

- mark interested/question replies as engaged
- send meeting link for clear interest
- schedule future follow-up for not-now replies
- stop follow-ups for not-interested or unsubscribe
- mark manual review for ambiguous, wrong person, complaint, or unclear legal/commercial asks

### Inbound Sales Agent

Continue the conversation using the original outbound context.

It should know:

- why Exilence contacted this company
- what gaps were detected
- which services were recommended
- what email was sent
- what the prospect replied
- what the next best action should be

Allowed automatic actions:

- answer simple service/process questions
- ask qualification questions
- share booking link
- summarize requirements
- create internal notes for proposal drafting

Not allowed without review:

- custom pricing
- discounts
- timeline guarantees
- legal commitments
- final proposals
- contracts

### Meeting and Proposal Agents

After meeting completion or enough qualification, draft a proposal or quote.

These agents can prepare artifacts automatically, but they must mark them as pending human review before sending.

### Contract and Onboarding Agents

After proposal acceptance, prepare contract and onboarding handoff.

Contract sending requires human approval. Onboarding can continue automatically after approval/signature.

## Human Review Boundaries

No review required:

- lead discovery
- business research
- first outreach
- normal follow-up
- reply classification
- meeting-link response
- not-now follow-up scheduling
- unsubscribe/lost state

Review required:

- quote/proposal sending
- contract sending
- custom pricing
- discount
- refund or guarantee
- delivery timeline commitment
- unusually high-value enterprise deal
- low-confidence agent output
- ambiguous reply with business risk
- angry, legal, or compliance-sensitive reply

## Data Contract

Every journey handoff should preserve these fields:

- `lead_id`
- `journey_stage`
- `next_action`
- `next_agent`
- `last_agent`
- `source_run_id`
- `business_opportunity_id`
- `company_research_summary`
- `detected_gaps`
- `recommended_services`
- `recommended_solution`
- `expected_benefits`
- `outreach_email_subject`
- `outreach_email_body`
- `last_email_sent_at`
- `last_reply_at`
- `reply_classification`
- `human_review_required`
- `review_reason`

The exact storage can use existing flexible `lead`, `agent_task.output`, `follow_up_task.payload`, and `activity_log.data` fields first. A dedicated table can be added later if reports or concurrency become difficult.

## Journey Events

The system should log consistent activity events:

- `journey_lead_discovered`
- `journey_business_researched`
- `journey_outreach_ready`
- `journey_outreach_sent`
- `journey_follow_up_scheduled`
- `journey_follow_up_sent`
- `journey_reply_received`
- `journey_reply_classified`
- `journey_inbound_handoff_started`
- `journey_meeting_link_sent`
- `journey_meeting_booked`
- `journey_meeting_completed`
- `journey_proposal_drafted`
- `journey_proposal_review_required`
- `journey_proposal_sent`
- `journey_contract_review_required`
- `journey_contract_sent`
- `journey_customer_onboarding_started`
- `journey_lost`

## Admin Experience

Admin should show one unified sales-channel view rather than forcing the user to inspect separate automation pages.

Recommended admin cards:

- Pipeline overview: counts by journey stage.
- Today automation: leads discovered, first emails sent, follow-ups sent, replies received, meetings booked.
- Needs review: proposal drafts, contract drafts, risky replies, failed sends.
- Lead journey timeline: all events for one lead from discovery to customer.
- Agent context: research, recommended services, email history, reply classification, next action.

Existing admin pages can remain. The unified page should connect them.

## Safety and Deduplication

The system must keep these safeguards:

- No second first-outreach email to the same address after a sent outreach exists.
- Follow-ups are allowed only as part of the same sequence and must stop when the lead replies, unsubscribes, becomes lost, books a meeting, becomes a customer, or reaches another terminal status.
- Daily send cap applies across first outreach and follow-ups.
- Personal email domains remain blocked for outbound discovery-based sending.
- Suppression list is checked before sending.
- Safety flags block sending.
- Reply handler should not auto-answer ambiguous legal, pricing, or contractual questions.

## Testing Strategy

Implementation should include contract tests for:

- first outreach creates a journey handoff for inbound sales
- duplicate first outreach is blocked
- follow-up task is scheduled after first outreach
- follow-up task is skipped after reply or terminal status
- reply handler updates journey stage and next action
- interested reply creates or triggers meeting-link flow
- quote/proposal drafts require human approval
- daily cap applies to both first outreach and follow-ups
- admin can display journey stage, next action, and review queue

End-to-end test path:

1. Seed a public business lead.
2. Generate business opportunity.
3. Auto-send first outreach in test mode or controlled live mode.
4. Simulate interested reply.
5. Verify inbound agent handoff uses original business research context.
6. Verify meeting/proposal path creates a review-required item.
7. Verify no quote or contract is sent without approval.

## Rollout Plan

Phase 1: Journey contract and state updates

- Add shared journey helper utilities.
- Update outbound send path to write journey state.
- Update follow-up path to respect journey state.
- Update reply handler to write journey state and inbound handoff context.

Phase 2: Inbound handoff

- Make inbound sales agent load outbound research context.
- Add next-action logic for interested, question, not-now, and not-interested replies.
- Ensure meeting-link response uses the same lead and journey context.

Phase 3: Proposal and contract review boundary

- Ensure quote/proposal and contract agents produce review-required tasks.
- Prevent automatic send for quote/proposal/contract without approval.
- Add admin review queue surfacing.

Phase 4: Unified admin view

- Add sales-channel overview.
- Add lead journey detail timeline.
- Add needs-review and failed-automation cards.

Phase 5: End-to-end validation

- Run a controlled demo lead from discovery to reply to proposal draft.
- Confirm first outreach, follow-up, reply, inbound handoff, proposal draft, and approval boundary.

## Success Criteria

- A lead can move from discovery to first outreach automatically.
- Follow-up runs automatically without duplicate first emails.
- A reply is classified and moves the same lead into inbound handling.
- The inbound agent can see the original research and recommended services.
- Interested replies get a clear meeting/proposal path.
- Quotes, contracts, custom pricing, and business commitments require review.
- Admin shows where each lead is, what happened, what happens next, and what needs review.

