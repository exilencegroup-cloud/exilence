import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChartNoAxesColumn,
  CheckCircle2,
  ClipboardList,
  MessageSquare,
  PlugZap,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

import BreadcrumbSchema from "../components/BreadcrumbSchema";
import FAQSchema from "../components/FAQSchema";
import Footer from "../sections/Footer";

const canonicalUrl = "https://exilence.tech/ai-automation-agency";

const faqs = [
  {
    question: "What does an AI automation agency do?",
    answer:
      "An AI automation agency designs and implements AI-powered systems that automate sales, support, marketing, reporting, and operational workflows. Exilence connects AI agents, workflow automation, integrations, and business logic into systems teams can use in production.",
  },
  {
    question: "How is an AI automation agency different from a traditional automation company?",
    answer:
      "Traditional automation usually follows fixed rules. AI automation can also classify requests, summarize information, qualify leads, draft responses, recommend actions, and make context-aware decisions with human review where needed.",
  },
  {
    question: "What business processes can Exilence automate with AI?",
    answer:
      "Common AI automation use cases include lead qualification, CRM updates, sales follow-up, support triage, FAQ handling, reporting, document processing, proposal workflows, onboarding, and cross-team operational handoffs.",
  },
  {
    question: "Who should hire an AI automation agency?",
    answer:
      "Companies should consider an AI automation agency when manual work is slowing sales, support, operations, reporting, or customer follow-up, and when the business needs custom automation connected to its existing tools.",
  },
  {
    question: "How much do AI automation services cost?",
    answer:
      "Cost depends on workflow complexity, data readiness, integration depth, and reliability requirements. Most companies should begin with one high-value workflow, validate impact, then expand into a broader automation roadmap.",
  },
  {
    question: "Can Exilence integrate AI automation with our existing tools?",
    answer:
      "Yes. Exilence builds AI automation around the systems companies already use, including CRMs, support platforms, email, spreadsheets, Slack, Notion, Airtable, n8n, Zapier, databases, dashboards, and custom APIs.",
  },
];

const useCases = [
  {
    title: "AI Sales Automation",
    description:
      "Qualify inbound leads, enrich records, route opportunities, summarize calls, and trigger tailored follow-up before prospects go cold.",
    icon: Bot,
  },
  {
    title: "AI Customer Support Automation",
    description:
      "Classify tickets, answer repetitive questions, summarize customer context, and escalate complex issues with cleaner handoffs.",
    icon: MessageSquare,
  },
  {
    title: "AI Marketing Automation",
    description:
      "Turn campaigns, content, CRM signals, and audience data into automated follow-up, repurposing, and performance insights.",
    icon: Sparkles,
  },
  {
    title: "AI Reporting Automation",
    description:
      "Replace manual reporting with AI summaries, exception alerts, dashboards, and business intelligence workflows.",
    icon: ChartNoAxesColumn,
  },
  {
    title: "Operations Workflow Automation",
    description:
      "Automate approvals, onboarding, fulfillment handoffs, internal requests, and recurring admin work across teams.",
    icon: Workflow,
  },
  {
    title: "AI Integration Services",
    description:
      "Connect AI models and agents to CRMs, inboxes, knowledge bases, databases, documents, internal tools, and APIs.",
    icon: PlugZap,
  },
];

const industries = [
  "Ecommerce",
  "SaaS",
  "Professional services",
  "Staffing and recruitment",
  "Healthcare",
  "Real estate",
  "Education",
  "Manufacturing",
  "Logistics",
  "Agencies",
  "Fitness",
  "Legal services",
];

const deliverySteps = [
  {
    title: "Audit the customer journey and workflows",
    description:
      "We map how leads, customers, requests, data, approvals, and reporting move through the business today.",
  },
  {
    title: "Prioritize automation by business value",
    description:
      "We rank opportunities by impact, difficulty, data readiness, integration effort, and speed to measurable value.",
  },
  {
    title: "Design the AI automation system",
    description:
      "We define agents, prompts, workflow rules, integrations, human review points, failure handling, and reporting loops.",
  },
  {
    title: "Build, test, and deploy",
    description:
      "We ship production-ready automation with security, monitoring, edge-case testing, and practical team adoption support.",
  },
  {
    title: "Improve the system after launch",
    description:
      "We refine prompts, workflows, outputs, dashboards, and integrations as real usage reveals higher-value improvements.",
  },
];

const integrations = [
  "HubSpot",
  "Salesforce",
  "Pipedrive",
  "Zendesk",
  "Intercom",
  "Gmail",
  "Google Workspace",
  "Slack",
  "Notion",
  "Airtable",
  "Google Sheets",
  "n8n",
  "Zapier",
  "Make",
  "OpenAI",
  "Claude",
  "Gemini",
  "Custom APIs",
];

const caseStudies = [
  {
    title: "How We Reduced Customer Support Work by 70% Using AI Agents",
    href: "/case-study/ai-customer-support-agent-reduced-support-work-70-percent",
    description:
      "A practical AI support automation system built to reduce repetitive support workload and improve handoff quality.",
  },
  {
    title: "How AI Qualified Leads Automatically for a Staffing Company",
    href: "/case-study/ai-lead-generation",
    description:
      "A lead qualification workflow that helped a staffing business prioritize better-fit opportunities faster.",
  },
  {
    title: "AI Automation Opportunity Finder",
    href: "/case-study/ai-automation-opportunity-finder-website-ai-audit-tool",
    description:
      "Why Exilence built a public tool to help businesses identify where AI automation can create leverage.",
  },
];

export const metadata: Metadata = {
  title: "AI Automation Agency for Sales, Support & Operations | Exilence",
  description:
    "Exilence is an AI automation agency building custom AI automation systems for sales, support, marketing, reporting, operations, CRM workflows, and business process automation.",
  keywords: [
    "AI automation agency",
    "AI automation company",
    "AI business automation agency",
    "business automation services",
    "custom AI automation",
    "AI automation services",
    "AI sales automation",
    "AI support automation",
    "AI workflow automation",
    "AI integration services",
  ],
  alternates: {
    canonical: canonicalUrl,
  },
  openGraph: {
    title: "AI Automation Agency for Sales, Support & Operations | Exilence",
    description:
      "Build AI automation systems that reduce manual work, improve customer follow-up, and connect business workflows.",
    url: canonicalUrl,
    type: "website",
    images: [
      {
        url: "https://exilence.tech/og-image.png",
        width: 1200,
        height: 630,
        alt: "Exilence AI automation agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation Agency for Sales, Support & Operations | Exilence",
    description:
      "Custom AI automation for sales, support, marketing, reporting, and operations.",
  },
};

function AutomationAgencySchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Automation Agency",
    serviceType: "AI automation agency",
    url: canonicalUrl,
    description:
      "AI automation agency services for sales automation, customer support automation, marketing automation, reporting automation, operations workflows, and custom AI business automation.",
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
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "Australia" },
      { "@type": "Country", name: "India" },
    ],
    audience: {
      "@type": "BusinessAudience",
      audienceType:
        "Companies looking for AI automation services, business automation services, and custom AI workflow implementation.",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "AI Automation Agency Services",
      itemListElement: [
        "AI sales automation",
        "AI customer support automation",
        "AI marketing automation",
        "AI reporting automation",
        "AI workflow automation",
        "AI integration services",
        "Business process automation with AI",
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

function WebPageSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "AI Automation Agency",
    url: canonicalUrl,
    description:
      "A commercial landing page for companies evaluating an AI automation agency to automate sales, support, marketing, reporting, and operations.",
    about: [
      { "@type": "Thing", name: "AI automation agency" },
      { "@type": "Thing", name: "AI automation services" },
      { "@type": "Thing", name: "business automation services" },
      { "@type": "Thing", name: "custom AI automation" },
      { "@type": "Thing", name: "AI workflow automation" },
    ],
    mainEntity: {
      "@type": "Service",
      name: "AI Automation Agency",
    },
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".ai-automation-agency-summary"],
    },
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

export default function AIAutomationAgencyPage() {
  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "AI Automation Agency", item: canonicalUrl },
        ]}
      />
      <FAQSchema faqs={faqs} />
      <AutomationAgencySchema />
      <WebPageSchema />

      <main className="bg-[#0B0B0C] text-white">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B0B0C]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(89,255,241,0.1),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent_36%)]" />
          <div className="relative mx-auto max-w-[1440px] px-6 pb-20 pt-32 lg:px-20 lg:pb-24">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.72fr)] xl:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/75">
                  <span className="h-2 w-2 rounded-full bg-[#59FFF1]" />
                  AI Automation Agency
                </div>
                <h1 className="mt-6 max-w-5xl text-[clamp(2.55rem,5vw,5rem)] font-bold leading-[1.03] tracking-tight">
                  AI Automation Agency for Sales, Support, Marketing, Reporting, and Operations
                </h1>
                <p className="ai-automation-agency-summary mt-6 max-w-3xl text-base leading-8 text-[#D4D4D8] sm:text-lg">
                  Exilence builds custom AI automation systems that reduce manual work, improve
                  customer follow-up, connect business tools, and turn repetitive workflows into
                  reliable operating systems.
                </p>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {[
                    "AI automation company",
                    "Custom AI automation",
                    "Business automation services",
                  ].map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/80"
                    >
                      {item}
                    </div>
                  ))}
                </div>

                <div className="mt-10 flex flex-wrap gap-4">
                  <CtaButton href="/contact">Book an AI Automation Consultation</CtaButton>
                  <CtaButton href="/ai-automation-opportunity-finder" variant="secondary">
                    Find AI Opportunities
                  </CtaButton>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 lg:p-8">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  What we automate
                </p>
                <div className="mt-6 space-y-4">
                  {[
                    "Inbound lead qualification and CRM handoffs",
                    "Support triage, summaries, and escalation workflows",
                    "Marketing follow-up, content operations, and campaign reporting",
                    "Internal reporting, approvals, onboarding, and operations tasks",
                    "AI agents connected to the systems your team already uses",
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
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Agency fit
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Built for companies that need practical automation, not AI theater
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  "Sales teams losing time to manual lead follow-up",
                  "Support teams answering the same questions repeatedly",
                  "Operators pulling reports and updating tools by hand",
                  "Founders who need AI automation tied to measurable ROI",
                ].map((item) => (
                  <div key={item} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <p className="text-sm leading-7 text-[#D4D4D8]">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                Key use cases
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                AI automation services across the customer journey and back office
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {useCases.map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-[#111111]">
                      <Icon className="h-5 w-5 text-white/80" />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Delivery approach
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  How Exilence turns AI automation ideas into working systems
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  The strongest AI automation projects begin with workflow clarity. We start with
                  the business process, then choose the right mix of AI agents, workflow rules,
                  integrations, dashboards, and human review.
                </p>
              </div>

              <div className="space-y-4">
                {deliverySteps.map((step, index) => (
                  <div key={step.title} className="rounded-2xl border border-white/10 bg-[#111111] p-6">
                    <div className="text-sm font-medium text-white/45">
                      Step {String(index + 1).padStart(2, "0")}
                    </div>
                    <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                      {step.description}
                    </p>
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
                  <Settings2 className="h-5 w-5 text-white/80" />
                </div>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  Industries we serve
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  Exilence builds AI business automation for service businesses, online businesses,
                  sales-led teams, operational teams, and companies where manual workflows limit
                  growth.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  {industries.map((industry) => (
                    <span
                      key={industry}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80"
                    >
                      {industry}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <PlugZap className="h-5 w-5 text-white/80" />
                </div>
                <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
                  Integrations and automation stack
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  We connect AI automation to the tools already inside your business so the system
                  supports real work instead of becoming another disconnected app.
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
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Proof and examples
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Case studies connected to AI automation outcomes
                </h2>
              </div>
              <div className="grid gap-5">
                {caseStudies.map((study) => (
                  <Link
                    key={study.href}
                    href={study.href}
                    className="group rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:bg-white/[0.07]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-xl font-semibold">{study.title}</h3>
                        <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                          {study.description}
                        </p>
                      </div>
                      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-white/45 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                    </div>
                  </Link>
                ))}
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
                  Questions buyers ask before hiring an AI automation agency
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
                  Consultation CTA
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Want to know what AI automation should handle first?
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  Start with a focused audit. We will identify the workflows most likely to
                  reduce manual work, improve response speed, or create revenue leverage.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <CtaButton href="/contact">Book AI Automation Consultation</CtaButton>
                  <CtaButton href="/services/ai-automation" variant="secondary">
                    View AI Automation Services
                  </CtaButton>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111111] p-8 lg:p-10">
                <ShieldCheck className="h-8 w-8 text-[#59FFF1]" />
                <h3 className="mt-5 text-2xl font-semibold">Start narrow, prove value, then scale.</h3>
                <p className="mt-4 text-sm leading-7 text-[#D4D4D8]">
                  The best first AI automation is usually not the flashiest idea. It is the
                  workflow with clear volume, measurable friction, accessible data, and a business
                  owner who will use it.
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
