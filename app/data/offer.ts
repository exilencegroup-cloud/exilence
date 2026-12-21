// Single source of truth for the public offer: prices, pilot terms and the main call to action.
// Change the numbers here and every page, email and the checkout use the new values.

export const PRIMARY_CTA = {
  label: "Get your free AI automation report",
  shortLabel: "Free AI report",
  href: "/ai-automation-opportunity-finder",
};

export const PILOT_OFFER = {
  name: "14-day AI automation pilot",
  priceUsd: 1500,
  priceLabel: "$1,500",
  days: 14,
  summary:
    "One business workflow automated end to end and live in 14 days, connected to the tools you already use.",
  guarantee:
    "We agree one measurable target before we start. If the pilot does not reach it, we refund the full fee.",
  includes: [
    "Workflow review and a written target before any build",
    "One AI workflow or agent connected to up to 2 of your tools",
    "Human approval rules for anything sensitive",
    "Testing with your real cases, then go-live",
    "30 days of monitoring and fixes after launch",
    "A results report against the agreed target",
  ],
  workflows: [
    { value: "lead-follow-up", label: "Instant lead reply and follow-up" },
    { value: "support-replies", label: "Customer support answers and ticket triage" },
    { value: "appointment-booking", label: "Appointment booking and reminders" },
    { value: "candidate-screening", label: "Candidate screening and interview scheduling" },
    { value: "crm-updates", label: "CRM and spreadsheet updates" },
    { value: "reporting", label: "Weekly reports and dashboards" },
    { value: "document-processing", label: "Invoice, form or document processing" },
    { value: "other", label: "Something else (describe it)" },
  ],
};

export const PRICING_TIERS = [
  {
    name: "Pilot",
    price: "$1,500",
    cadence: "fixed price",
    description: "One workflow automated and live in 14 days, with a money-back target.",
    cta: { label: "Start a pilot", href: "/pilot" },
    highlight: true,
  },
  {
    name: "AI agent",
    price: "From $8,000",
    cadence: "per project",
    description:
      "A custom AI agent connected to your CRM, inbox, calendar or helpdesk, live in 4 to 8 weeks.",
    cta: { label: "Get a scoped quote", href: "/contact" },
    highlight: false,
  },
  {
    name: "Care plan",
    price: "From $500",
    cadence: "per month",
    description: "Monitoring, accuracy improvements and new automations every month.",
    cta: { label: "Talk to us", href: "/contact" },
    highlight: false,
  },
];
