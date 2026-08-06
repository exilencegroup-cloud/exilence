import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bot,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  MailCheck,
  MessageSquareText,
  PlugZap,
  Route,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import BreadcrumbSchema from "../components/BreadcrumbSchema";
import FAQSchema from "../components/FAQSchema";
import Footer from "../sections/Footer";

const canonicalUrl = "https://exilence.tech/ai-sales-automation-agency";

const faqs = [
  {
    question: "What does an AI sales automation agency do?",
    answer:
      "An AI sales automation agency builds systems that automate lead capture, qualification, CRM updates, prospect research, outbound follow-up, appointment booking, sales handoffs, and revenue reporting with AI agents and workflow automation.",
  },
  {
    question: "Can AI automate inbound sales follow-up?",
    answer:
      "Yes. AI can respond to form submissions, qualify budget and urgency, summarize buyer context, route leads to the right owner, update the CRM, and trigger personalized follow-up before a prospect goes cold.",
  },
  {
    question: "Can AI help outbound sales teams?",
    answer:
      "AI can support outbound sales by researching accounts, drafting personalized emails, prioritizing prospects, enriching CRM records, scheduling follow-ups, and surfacing buying signals. Human review can stay in place for sensitive outreach.",
  },
  {
    question: "How is AI sales automation different from a sales chatbot?",
    answer:
      "A chatbot is usually one interface. AI sales automation is the full workflow behind the buyer journey, including qualification, routing, CRM hygiene, notifications, follow-up sequences, reporting, and integrations across sales tools.",
  },
  {
    question: "What sales tools can Exilence integrate with AI automation?",
    answer:
      "Exilence can connect AI sales automation with CRMs, email, calendars, spreadsheets, enrichment tools, Slack, forms, landing pages, databases, n8n, Zapier, Make, and custom APIs.",
  },
  {
    question: "What is the best first AI sales automation to build?",
    answer:
      "For most companies, the best first system is an AI lead qualification and follow-up workflow because it improves response speed, captures buyer context, and helps sales teams focus on high-intent opportunities.",
  },
];

const salesWorkflows = [
  {
    title: "AI lead qualification agent",
    description:
      "Qualify inbound leads by use case, budget, urgency, company fit, decision stage, and next best action before a sales call.",
    icon: Bot,
  },
  {
    title: "Inbound response automation",
    description:
      "Respond to form fills, quote requests, demo requests, and website chats with fast buyer-specific follow-up.",
    icon: MessageSquareText,
  },
  {
    title: "Outbound prospect research",
    description:
      "Summarize company websites, LinkedIn context, buyer pain points, and likely personalization angles for outreach.",
    icon: Route,
  },
  {
    title: "Sales email follow-up",
    description:
      "Draft and trigger follow-ups based on lead source, buyer intent, call notes, stage, and unanswered messages.",
    icon: MailCheck,
  },
  {
    title: "Appointment booking workflows",
    description:
      "Route qualified prospects to calendars, collect meeting context, and notify the right salesperson automatically.",
    icon: CalendarCheck,
  },
  {
    title: "CRM and revenue operations",
    description:
      "Update CRM fields, summarize conversations, flag stale deals, and turn sales activity into cleaner reporting.",
    icon: BarChart3,
  },
];

const buyerJourney = [
  "Visitor submits a form, asks a question, replies to outreach, or books a call.",
  "AI captures context, classifies intent, qualifies fit, and checks missing information.",
  "The workflow updates CRM records, creates notes, routes the lead, and triggers alerts.",
  "The buyer receives a relevant next step, follow-up, calendar link, or requested resource.",
  "Sales managers get cleaner reporting on lead quality, response speed, and conversion friction.",
];

const integrations = [
  "HubSpot",
  "Salesforce",
  "Pipedrive",
  "Close",
  "Apollo",
  "Clay",
  "Google Sheets",
  "Gmail",
  "Outlook",
  "Calendly",
  "Slack",
  "Airtable",
  "n8n",
  "Zapier",
  "Make",
  "OpenAI",
  "Custom APIs",
];

const signals = [
  "Slow response time after form submissions",
  "Low call show-up rate or poor meeting context",
  "Sales reps manually researching every lead",
  "CRM fields missing or updated inconsistently",
  "Many leads are unqualified before discovery calls",
  "Outbound lists are broad but personalization is weak",
  "Follow-up depends on individual rep discipline",
  "Managers cannot clearly see lead quality by channel",
];

export const metadata: Metadata = {
  title: "AI Sales Automation Agency for Lead Qualification & Follow-Up | Exilence",
  description:
    "Exilence is an AI sales automation agency building AI lead qualification, inbound follow-up, outbound research, appointment booking, CRM automation, and revenue workflow systems.",
  keywords: [
    "AI sales automation agency",
    "AI sales automation",
    "AI lead qualification",
    "AI sales agent",
    "sales automation agency",
    "AI outbound sales automation",
    "AI inbound sales automation",
    "CRM automation services",
    "AI appointment booking",
    "AI follow up automation",
  ],
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    title: "AI Sales Automation Agency for Lead Qualification & Follow-Up | Exilence",
    description:
      "Custom AI sales automation for inbound leads, outbound research, CRM updates, appointment booking, and revenue workflows.",
    url: canonicalUrl,
    type: "website",
    images: [
      {
        url: "https://exilence.tech/og-image.png",
        width: 1200,
        height: 630,
        alt: "Exilence AI sales automation agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Sales Automation Agency | Exilence",
    description:
      "AI lead qualification, follow-up automation, CRM workflows, and sales operations systems.",
  },
};

function SalesAutomationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Sales Automation Agency",
    serviceType: "AI sales automation agency",
    url: canonicalUrl,
    description:
      "AI sales automation services for lead qualification, inbound follow-up, outbound research, CRM automation, appointment booking, and sales reporting workflows.",
    provider: {
      "@type": "Organization",
      name: "Exilence",
      url: "https://exilence.tech",
      logo: "https://exilence.tech/logo.png",
    },
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Canada" },
      { "@type": "Country", name: "Australia" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "India" },
    ],
    audience: {
      "@type": "BusinessAudience",
      audienceType:
        "B2B companies, service businesses, agencies, SaaS companies, and sales-led teams looking to automate lead handling and sales workflows.",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "AI Sales Automation Services",
      itemListElement: [
        "AI lead qualification agent",
        "Inbound sales follow-up automation",
        "Outbound prospect research automation",
        "AI appointment booking workflow",
        "CRM automation services",
        "Sales reporting automation",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
        },
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function ArticleSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "AI Sales Automation Agency",
    description:
      "A practical guide for buyers evaluating an AI sales automation agency for lead qualification, follow-up, CRM automation, and sales workflow implementation.",
    author: {
      "@type": "Organization",
      name: "Exilence",
      url: "https://exilence.tech",
    },
    publisher: {
      "@type": "Organization",
      name: "Exilence",
      logo: {
        "@type": "ImageObject",
        url: "https://exilence.tech/logo.png",
      },
    },
    mainEntityOfPage: canonicalUrl,
    datePublished: "2026-08-05",
    dateModified: "2026-08-05",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function CtaButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  const className =
    variant === "primary"
      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#D4D4D8]"
      : "inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/8";

  return (
    <Link href={href} className={className}>
      {children}
      <ArrowRight className="h-4 w-4" />
    </Link>
  );
}

export default function AISalesAutomationAgencyPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "AI Sales Automation Agency", item: canonicalUrl },
        ]}
      />
      <FAQSchema faqs={faqs} />
      <SalesAutomationSchema />
      <ArticleSchema />

      <main className="bg-[#0B0B0C] text-white">
        <section className="relative overflow-hidden border-b border-white/[0.08]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(89,255,241,0.1),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent_36%)]" />
          <div className="relative mx-auto max-w-[1440px] px-6 pb-20 pt-32 lg:px-20 lg:pb-24">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,1.08fr)_minmax(340px,0.72fr)] xl:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/75">
                  <span className="h-2 w-2 rounded-full bg-[#59FFF1]" />
                  AI Sales Automation Agency
                </div>
                <h1 className="mt-6 max-w-5xl text-[clamp(2.55rem,5vw,5rem)] font-bold leading-[1.03] tracking-tight">
                  AI Sales Automation Agency for Lead Qualification, Follow-Up, and CRM Workflows
                </h1>
                <p className="mt-6 max-w-3xl text-base leading-8 text-[#D4D4D8] sm:text-lg">
                  Exilence builds AI sales automation systems that qualify leads, speed up
                  follow-up, research prospects, update CRMs, book appointments, and help sales
                  teams focus on conversations that can actually convert.
                </p>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {["AI lead qualification", "Inbound follow-up", "CRM automation"].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/80"
                    >
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex flex-wrap gap-4">
                  <CtaButton href="/contact">Book a Sales Automation Call</CtaButton>
                  <CtaButton href="/ai-automation-opportunity-finder" variant="secondary">
                    Find Sales Automation Gaps
                  </CtaButton>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 lg:p-8">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Best first automation
                </p>
                <h2 className="mt-4 text-2xl font-semibold">
                  AI lead qualification plus follow-up is usually the fastest win.
                </h2>
                <div className="mt-6 space-y-4">
                  {[
                    "Captures buyer intent before the sales call",
                    "Routes better-fit leads to the right person",
                    "Creates CRM notes and qualification fields",
                    "Triggers useful follow-up while interest is fresh",
                    "Gives managers cleaner visibility into lead quality",
                  ].map((item) => (
                    <div key={item} className="flex gap-3 text-sm leading-7 text-[#D4D4D8]">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#59FFF1]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                Sales use cases
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                AI sales automation services for the work between lead capture and closed deal
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {salesWorkflows.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#111111]">
                      <Icon className="h-5 w-5 text-white/80" />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Buyer journey automation
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  What happens inside an AI sales automation system?
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  The goal is not to replace salespeople. The goal is to remove the repetitive
                  handling around each lead so your team responds faster, stays organized, and has
                  better context for every conversation.
                </p>
              </div>

              <div className="space-y-4">
                {buyerJourney.map((step, index) => (
                  <div key={step} className="rounded-2xl border border-white/10 bg-[#111111] p-6">
                    <div className="text-sm font-medium text-white/45">
                      Stage {String(index + 1).padStart(2, "0")}
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <Workflow className="h-5 w-5 text-white/80" />
                </div>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  Signals that sales automation should be a priority
                </h2>
                <div className="mt-8 grid gap-3">
                  {signals.map((signal) => (
                    <div key={signal} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-4 text-sm leading-7 text-[#D4D4D8]">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#59FFF1]" />
                      <span>{signal}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <PlugZap className="h-5 w-5 text-white/80" />
                </div>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  Sales tools and integrations
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  Exilence connects AI sales automation to the stack your team already uses so the
                  automation becomes part of the daily sales workflow.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {integrations.map((integration) => (
                    <span
                      key={integration}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80"
                    >
                      {integration}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <ClipboardList className="h-5 w-5 text-white/80" />
                </div>
                <p className="mt-5 text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  FAQs
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Questions buyers ask about AI sales automation agencies
                </h2>
              </div>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <div key={faq.question} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <h3 className="text-lg font-semibold">{faq.question}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)]">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 lg:p-10">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Next step
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Find the sales workflow AI should automate first.
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  We can help identify the highest-value automation across lead capture,
                  qualification, follow-up, CRM updates, appointment booking, and sales reporting.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <CtaButton href="/contact">Book a Sales Automation Call</CtaButton>
                  <CtaButton href="/case-study/ai-lead-generation" variant="secondary">
                    View Lead Qualification Case Study
                  </CtaButton>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111111] p-8 lg:p-10">
                <ShieldCheck className="h-8 w-8 text-[#59FFF1]" />
                <h3 className="mt-5 text-2xl font-semibold">
                  Sales automation should create pipeline clarity, not noise.
                </h3>
                <p className="mt-4 text-sm leading-7 text-[#D4D4D8]">
                  We design AI workflows with clear handoffs, CRM traceability, source context, and
                  human review where it matters.
                </p>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
