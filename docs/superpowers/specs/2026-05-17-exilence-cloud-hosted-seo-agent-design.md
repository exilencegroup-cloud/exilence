# Exilence Cloud-Hosted SEO Agent Design

## Goal

Create a fully cloud-hosted SEO worker for the live Exilence website that runs on a schedule, audits the public site and repo for SEO issues, and then either does nothing, opens or updates a GitHub issue, or creates a draft PR for low-risk SEO fixes.

## Why This Exists

The current recurring Codex automation is useful for local work, but it depends on the desktop environment being available. Exilence needs a hosted system that continues running when the laptop is off, leaves an auditable trail, and can improve SEO without directly changing production.

## Recommended Approach

### Option A: Issue-only monitor

Run scheduled audits and open or update a GitHub issue with findings. This is the lowest-risk option, but it never reduces the manual workload because every fix still waits on a person.

### Option B: Issue plus draft PR for low-risk SEO fixes

Run scheduled audits, summarize findings with an OpenAI-powered agent, and allow the system to open draft PRs only for bounded SEO-safe changes. This keeps humans in review while still creating momentum.

### Option C: Broad auto-PR agent

Allow the system to open PRs for larger content and page-structure changes across the site. This could move faster, but it introduces too much quality and brand risk for a first hosted version.

## Decision

Use **Option B**.

This is the best balance for Exilence because it:

- removes laptop dependency
- creates repeatable SEO monitoring
- allows safe automatic improvements
- keeps review and merge decisions in human hands
- avoids giving the agent too much freedom before the process is proven

## System Overview

The hosted SEO worker has four parts:

1. **GitHub Actions scheduler**
   - Runs daily for monitoring
   - Runs weekly for improvement work
2. **SEO audit runner**
   - Checks the live public site
   - Checks SEO-critical code and metadata in the repo
3. **Agent decision layer**
   - Uses OpenAI to summarize results and choose the next action
4. **Safe change executor**
   - Opens issues for larger or uncertain findings
   - Opens draft PRs only for low-risk fixes

The system must never push directly to `main` and must never auto-merge.

## Audit Scope

The first hosted version should audit the areas that are both useful and stable.

### Live-site checks

- route returns `200`
- canonical tags exist and point to `https://exilence.tech`
- robots directives are sane
- title and description are present on key routes
- sitemap is reachable
- internal links on core pages are not broken

### Repo checks

- existing canonical contract test in `tests/seo-canonical.contract.mjs`
- metadata coverage in key App Router pages
- sitemap coverage in `app/sitemap.ts`
- robots rules in `app/robots.ts`
- structured data presence for service and company pages
- internal linking opportunities in controlled content sections

### Initial route set

Start with the most commercially important public routes:

- `/`
- `/about`
- `/contact`
- `/services`
- core service detail pages
- `/industries`
- `/work`
- key portfolio and case-study pages

The route list should be centralized in the audit script so it is easy to expand later.

## Allowed Automated Fixes

The first version may create draft PRs only when the change is small, mechanical, and reversible.

### Allowed fix categories

- missing or incorrect canonical URLs
- missing or weak title/description metadata
- missing sitemap entries
- robots updates related to crawlability
- safe internal linking improvements in existing sections
- small structured data fixes where an established local pattern already exists

### Disallowed automated changes

- auth or admin flows
- lead capture, CRM, meeting, or contract flows
- API behavior changes unrelated to SEO
- major copy rewrites
- page layout or design changes
- creation of brand-new landing pages
- anything requiring secret rotation or vendor dashboard changes

If a finding points to a disallowed area, the system must open or update an issue instead of making a PR.

## Safety Policy

The hosted agent must be conservative by design.

- All code changes happen on a branch created inside the workflow
- All code changes are opened as **draft PRs**
- The workflow must stop if build or validation fails
- Each run may make at most `1-3` grouped changes
- The change executor must follow a file allowlist for phase 1
- If confidence is low, the system must fall back to an issue

### Phase 1 file allowlist

The phase 1 agent may only edit files in paths like:

- `app/**/page.tsx`
- `app/layout.tsx`
- `app/robots.ts`
- `app/sitemap.ts`
- `app/data/**`
- `app/components/**/*Schema*.tsx`
- `tests/seo-canonical.contract.mjs`
- `docs/` only for generated audit summaries related to the hosted workflow

This allowlist is intentionally narrow. It should expand only after the workflow proves stable.

## Hosted Workflow Design

### Daily monitoring workflow

Purpose:

- detect regressions
- summarize findings
- open or update one GitHub issue if something needs attention

Behavior:

- check out repo
- install dependencies
- run the SEO audit
- run lightweight validation
- generate an agent summary
- create or update a monitoring issue when needed

### Weekly improvement workflow

Purpose:

- make small high-impact fixes automatically

Behavior:

- run the same audit
- ask the agent to classify findings into:
  - no action
  - issue
  - draft PR
- if draft PR is allowed, apply only safe changes
- run validation
- open a draft PR with a short audit summary and rollback-friendly scope

## Validation Requirements

Any automated fix must pass these checks before a draft PR is created:

- `npm run build`
- `node tests/seo-canonical.contract.mjs`
- any new hosted audit script checks

The initial version should avoid flaky browser-heavy checks inside the PR path. More expensive checks can remain advisory until the workflow is stable.

## OpenAI Agent Role

The OpenAI-powered step is not the scheduler. It is the decision and summary layer.

It is responsible for:

- turning raw audit output into a prioritized summary
- deciding whether the result is `no-op`, `issue`, or `draft PR`
- generating a constrained patch plan for low-risk changes
- writing clear issue and PR descriptions

It is not responsible for autonomous deployment or merge decisions.

## GitHub Integration Expectations

The workflow needs GitHub credentials that can:

- create issues
- create branches
- open draft PRs

The preferred behavior is:

- one persistent issue label for hosted SEO findings
- one branch naming pattern for automated work, such as `automation/seo-YYYYMMDD`
- one PR template section showing:
  - what was found
  - what changed
  - what was intentionally left alone

## Secrets and Configuration

The hosted workflow will need:

- `OPENAI_API_KEY`
- `GITHUB_TOKEN` or equivalent repository-scoped credentials

Optional later additions:

- `VERCEL_TOKEN` for deployment inspection
- Google Search Console credentials for performance data
- Bing Webmaster credentials if indexed performance data is added later

The first version should not depend on Search Console. It should work with public-route and repo-level checks only.

## Repo Changes Expected in Phase 1

The implementation should add:

- `.github/workflows/seo-monitor.yml`
- `scripts/seo-audit.mjs`
- `scripts/seo-agent-runner.mjs`
- `scripts/seo-routes.json`
- `docs/seo-automation.md`

## Non-Goals

The first version does not need to:

- generate brand-new SEO pages automatically
- run deep Lighthouse audits on every run
- inspect rank position data from external tools
- auto-merge anything
- publish directly to production

These can come later, but they would add noise and risk to a system that should first prove it can operate cleanly.

## Success Criteria

The design is successful when:

- the SEO worker runs without any laptop dependency
- the workflow produces actionable findings on a schedule
- low-risk fixes arrive as draft PRs instead of manual to-do notes
- risky or ambiguous findings are routed to GitHub issues
- the system never pushes directly to production

## Rollout Plan

### Phase 1

- hosted audit workflow
- issue creation
- draft PR creation for safe metadata and crawlability fixes

### Phase 2

- wider structured data checks
- better internal-linking suggestions
- optional Vercel deployment inspection

### Phase 3

- optional Search Console and Bing data ingestion
- smarter prioritization using live performance signals

## Risks

### False-positive audits

Public-route checks can occasionally fail for transient reasons. The workflow should keep the first version lightweight and deterministic, and it should avoid opening duplicate issues for noisy failures.

### Over-aggressive edits

Even "SEO" changes can damage brand voice or page intent if the agent gets too creative. That is why the first version is constrained to narrow file paths and draft PRs only.

### Workflow churn

A daily workflow that always opens something will become noise. The issue and PR logic must suppress duplicates and prefer updating an existing thread when the finding is substantially the same.

## Final Recommendation

Build the first cloud-hosted version as a **GitHub Actions scheduled SEO worker with issue creation and draft PRs for low-risk fixes only**. Keep it narrow, deterministic, and review-friendly. Once it proves stable, expand its data sources and change surface gradually instead of turning it into a broad autonomous content bot on day one.
