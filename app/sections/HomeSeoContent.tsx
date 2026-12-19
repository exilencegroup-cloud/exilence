import Link from "next/link";

// Server-rendered homepage copy: explains what Exilence does in plain words and
// links to the key service, industry, and guide pages (crawlable internal links).

const services = [
  {
    title: "AI agent development",
    href: "/services/autonomous-agent-systems",
    body: "Custom AI agents that answer customers, qualify leads, book meetings, and update your CRM, with human approval for sensitive actions.",
  },
  {
    title: "AI automation services",
    href: "/services/ai-automation",
    body: "Workflow automation across sales, support, operations, and reporting that removes repetitive work from your team.",
  },
  {
    title: "AI sales automation",
    href: "/services/ai-sales-automation",
    body: "Instant lead response, scoring, follow-up sequences, and pipeline updates so no inquiry goes cold.",
  },
  {
    title: "n8n automation",
    href: "/services/n8n-automation",
    body: "Reliable n8n workflows, API integrations, and self-hosted setups, including AI agent orchestration.",
  },
  {
    title: "AI integration",
    href: "/services/ai-integration",
    body: "Connect OpenAI, Claude, or Gemini to your CRM, helpdesk, knowledge base, and internal tools.",
  },
  {
    title: "AI consulting",
    href: "/services/ai-consulting",
    body: "Workflow audits, opportunity discovery, and an implementation roadmap before you build.",
  },
];

const industries = [
  { label: "E-commerce", href: "/industries/e-commerce" },
  { label: "SaaS", href: "/industries/saas" },
  { label: "Real estate", href: "/industries/real-estate" },
  { label: "Healthcare", href: "/industries/healthcare" },
  { label: "Staffing and recruitment", href: "/industries/staffing-recruitment" },
  { label: "Legal services", href: "/industries/legal-services" },
  { label: "Agencies", href: "/industries/agencies" },
  { label: "Logistics", href: "/industries/logistics" },
];

const steps = [
  {
    title: "Discover",
    body: "We map one high-value workflow, the tools it touches, and how success will be measured.",
  },
  {
    title: "Pilot",
    body: "We build a focused first version in weeks, connected to your real systems and data.",
  },
  {
    title: "Launch",
    body: "We test with real cases, add guardrails and approvals, and go live with monitoring.",
  },
  {
    title: "Scale",
    body: "We improve accuracy from real usage and extend automation to the next workflows.",
  },
];

const faqs = [
  {
    question: "What does an AI automation company do?",
    answer:
      "An AI automation company designs and builds systems that use AI to handle repetitive business work, such as answering customer questions, qualifying leads, processing documents, and producing reports. Exilence builds these as custom AI agents and workflows connected to the tools you already use.",
    link: { label: "How AI can automate your business", href: "/ai-guides/how-can-ai-automate-my-business" },
  },
  {
    question: "How much does AI automation cost?",
    answer:
      "Cost depends on how many workflows and tools are involved. A single workflow is a small project, while multi-system AI agents and custom platforms are larger builds with ongoing running costs for AI models and hosting.",
    link: { label: "AI automation cost guide", href: "/ai-guides/how-much-does-ai-automation-cost" },
  },
  {
    question: "How long does it take to build an AI agent?",
    answer:
      "A focused AI agent usually launches in two to four weeks. Agents connected to several business tools with approval rules take four to eight weeks, and larger multi-agent systems take a few months.",
    link: { label: "AI agent timeline guide", href: "/ai-guides/how-long-does-it-take-to-build-an-ai-agent" },
  },
  {
    question: "Do you work with businesses outside India?",
    answer:
      "Yes. Exilence works with companies in the United States, Canada, the United Kingdom, the UAE, Australia, New Zealand, Europe, and India, collaborating remotely across time zones.",
    link: { label: "Contact Exilence", href: "/contact" },
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function HomeSeoContent() {
  return (
    <section
      aria-labelledby="home-about-heading"
      className="relative bg-[#0B0B0C] px-6 py-20 sm:px-10 lg:px-20 lg:py-28"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
            What we do
          </p>
          <h2
            id="home-about-heading"
            className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight text-white"
          >
            AI automation and AI agent development for growing businesses
          </h2>
          <p className="mt-6 text-lg leading-8 text-[#D4D4D8]">
            Exilence is an AI automation company that designs, builds, and runs custom AI agents
            and workflow automation for small and mid-size businesses, SaaS companies, and
            e-commerce brands. We connect AI to the systems you already use, such as your CRM,
            inbox, helpdesk, and calendar, so it can complete real work: replying to leads in
            minutes, resolving routine support requests, keeping records up to date, and turning
            data into reports your team can act on.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Link
              key={service.href}
              href={service.href}
              className="rounded-lg border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <h3 className="text-lg font-semibold text-white">{service.title}</h3>
              <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">{service.body}</p>
            </Link>
          ))}
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold text-white">How we work</h2>
            <ol className="mt-6 grid gap-4">
              {steps.map((step, index) => (
                <li key={step.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
                  <span className="text-sm font-semibold text-white/45">0{index + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-[#D4D4D8]">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-white">Industries we automate</h2>
            <p className="mt-4 leading-7 text-[#D4D4D8]">
              Every industry has its own repetitive workflows. These pages show the AI systems we
              build for each one.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {industries.map((industry) => (
                <Link
                  key={industry.href}
                  href={industry.href}
                  className="rounded-full border border-white/15 px-4 py-2 text-sm text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
                >
                  AI for {industry.label.toLowerCase()}
                </Link>
              ))}
            </div>
            <Link
              href="/industries"
              className="mt-6 inline-block text-sm font-medium text-white/70 transition-colors hover:text-white"
            >
              All industries →
            </Link>
          </div>
        </div>

        <div className="mt-20">
          <h2 className="text-2xl font-semibold text-white">Common questions</h2>
          <div className="mt-6 divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.03]">
            {faqs.map((faq) => (
              <div key={faq.question} className="p-6">
                <h3 className="text-lg font-semibold text-white">{faq.question}</h3>
                <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
                <Link
                  href={faq.link.href}
                  className="mt-3 inline-block text-sm font-medium text-white/70 transition-colors hover:text-white"
                >
                  {faq.link.label} →
                </Link>
              </div>
            ))}
          </div>
          <Link
            href="/ai-guides"
            className="mt-6 inline-block text-sm font-medium text-white/70 transition-colors hover:text-white"
          >
            Browse all AI guides →
          </Link>
        </div>
      </div>
    </section>
  );
}
