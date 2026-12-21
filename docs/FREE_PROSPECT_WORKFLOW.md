# Free Prospect Workflow

## First campaign

- Campaign: `recruitment_staffing`
- Companies: recruitment and staffing agencies
- Size: 10–100 employees
- Markets: United Kingdom, United States, Canada, Australia
- Decision-makers: founders, owners, managing directors, recruitment directors, heads of recruitment, and operations managers
- Offer: Free Recruitment Workflow Audit

## Low-cost process

1. Find suitable agencies using Google and LinkedIn's free search.
2. Record one decision-maker and the public company website in `prospects/recruitment-staffing-first-100.csv`.
3. Use Skrapp's free credits to find or verify business emails.
4. Do not guess personal email addresses.
5. Import only reviewed prospects into the outbound campaign.
6. Run the outbound agent in dry-run mode.
7. Review the proposed prospects and messages before enabling live sends.

## Skrapp configuration

Add `SKRAPP_API_KEY` to the deployment environment. The application already supports Skrapp email finding and verification. The free Skrapp plan currently advertises 50 credits; use those credits for the highest-fit prospects first.

## Review rules

Keep a prospect only when:

- The company is a real recruitment or staffing agency.
- The company appears to have 10–100 employees.
- The website is active.
- The contact is a founder, owner, director, recruitment lead, or operations lead.
- The email is a public business email or has been verified by Skrapp.
- The company is not already in the CRM or suppression list.

Live outreach stays disabled until the first reviewed batch is approved.
