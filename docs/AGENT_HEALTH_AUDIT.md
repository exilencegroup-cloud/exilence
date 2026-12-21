# Agent Health Audit

## Scope

This audit checks the agents responsible for creating new business opportunities, sending outreach, and converting replies into inquiries.

## Current status

| Agent or workflow | Exists in code | Has a production schedule | Can create inquiries | Current status |
| --- | --- | --- | --- | --- |
| `lead_discovery_agent` | Yes | No | Yes | Not running automatically |
| `business_opportunity_agent` | Yes | No | Prepares prospects | Triggered only by another workflow |
| `business_opportunity_auto_sender` | Yes | No | Yes, through outreach | Not running automatically |
| Reply handler | Yes, as an n8n workflow | Only if n8n is active | Yes, through replies | Contains unfinished actions |
| Lead qualification agent | Yes | Event-driven | No | Downstream only |
| Meeting-prep agent | Yes | Event-driven | No | Downstream only |
| Proposal/contract/onboarding agents | Yes | Event-driven | No | Downstream only |
| SEO intelligence agent | Yes | Yes | Indirectly | Scheduled daily, not an immediate lead source |

## Evidence found

- `vercel.json` schedules only `/api/cron/seo-intelligence`.
- `/api/cron/sales-channel` exists but is not scheduled.
- `/api/cron/sales-channel-send` exists but is not scheduled.
- The n8n reply workflow is scheduled every 30 minutes only when n8n is installed and activated.
- The reply workflow still contains unfinished actions for interested, not-now, and not-interested replies.
- Runtime environment files contain OpenAI and Brevo credentials, but no configured lead-discovery source or outbound-send flags were found in the local environment files.
- The live leads endpoint returned one lead, identified as an internal Opportunity Finder test lead.

## Diagnosis

The system has downstream sales agents, but the revenue-producing entry points are disconnected:

`lead discovery` → **not scheduled** → `outbound sender` → **not scheduled** → `reply handler` → **unfinished** → `meeting`

This is why agents can appear to exist while the business receives no consistent client inquiries.

## Safe repair order

1. Add a health check that reports the last run and result for discovery, sender, and reply handling.
2. Configure a lead source and run discovery in dry-run mode.
3. Review the discovered prospects and sender quality checks.
4. Schedule discovery after the dry run passes.
5. Schedule outbound sending only after explicit live-send configuration is present.
6. Complete reply actions: interested → notify and meeting link; not-now → follow-up; not-interested → suppress.
7. Track the full path from prospect found to meeting booked.

Live sending must remain disabled until the dry-run output has been reviewed.
