# Hosted SEO Automation

## Purpose

This workflow runs cloud-hosted SEO monitoring for the live Exilence site without depending on a local Codex session.

## Secrets

- `OPENAI_API_KEY` (optional, used only to improve issue wording)
- `GITHUB_TOKEN` (provided by GitHub Actions)

## Current Live Scope

- audit the public site at `https://exilence.tech`
- upload the JSON audit artifacts
- open or update a GitHub issue when findings exist
- never edit repo files from the workflow
- never deploy the site
- never open PRs from the scheduled job yet

## Manual Trigger

Use GitHub Actions > Hosted SEO Monitor > Run workflow.

## Safety Rules

- never pushes to `main`
- never auto-merges
- never changes live Vercel production
- only reads the repo and writes GitHub issues

## Why It Is Monitor-Only For Now

The locally deployed Exilence site is ahead of the current GitHub baseline. Until that website state is cleanly upstreamed, the hosted workflow stays monitor-only so it can provide useful SEO coverage without risking noisy PRs or build failures against an older repository snapshot.

## Validation

Each workflow run validates:

- `node tests/seo-hosted-audit.contract.mjs`
- `node tests/seo-agent-runner.contract.mjs`

## Future Expansion

Once the latest site code is safely upstreamed and building in GitHub, we can add a second phase that allows low-risk draft PR generation for metadata, canonical, sitemap, and robots fixes.
