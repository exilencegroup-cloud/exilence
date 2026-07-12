import Link from "next/link";
import type { ReactNode } from "react";
import {
  Bot,
  ChartNoAxesColumn,
  MessageSquare,
  PlugZap,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

import BreadcrumbSchema from "./BreadcrumbSchema";
import FAQSchema from "./FAQSchema";
import Footer from "../sections/Footer";
import type { ServiceSeoIcon, ServiceSeoPageConfig } from "../data/serviceSeoPages";

const iconMap: Record<ServiceSeoIcon, typeof Bot> = {
  bot: Bot,
  workflow: Workflow,
  message: MessageSquare,
  chart: ChartNoAxesColumn,
  layers: Sparkles,
  plug: PlugZap,
  settings: Settings2,
  shield: ShieldCheck,
};

interface ServiceSeoPageProps {
  config: ServiceSeoPageConfig;
}

function CtaLink({
  href,
  children,
  variant = "primary",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  external?: boolean;
}) {
  const className =
    variant === "primary"
      ? "inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#D4D4D8]"
      : "inline-flex items-center justify-center rounded-lg border border-white/15 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/8";

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default function ServiceSeoPage({ config }: ServiceSeoPageProps) {
  const relatedPages = [
    {
      title: "AI Automation Opportunity Finder",
      href: "/ai-automation-opportunity-finder",
      description:
        "Scan a public website and get a practical first-pass view of automation opportunities.",
    },
    {
      title: "AI Agent Development",
      href: "/services/autonomous-agent-systems",
      description:
        "Explore custom AI agents for support, lead qualification, and operational execution.",
    },
    {
      title: "Custom AI Software Development",
      href: "/services/ai-product-architecture",
      description:
        "See how Exilence designs and ships full AI products, internal tools, and custom systems.",
    },
  ].filter((page) => page.href !== `/services/${config.slug}`);

  return (
    <>
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Services", item: "https://exilence.tech/services" },
          { name: config.title, item: `https://exilence.tech/services/${config.slug}` },
        ]}
      />
      <FAQSchema faqs={config.faqs} />

      <main className="bg-[#0B0B0C] text-white">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B0B0C]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.05),transparent_35%)]" />
          <div className="relative mx-auto max-w-[1440px] px-6 pb-20 pt-32 lg:px-20">
            <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/75">
                  <span className="h-2 w-2 rounded-full bg-white/70" />
                  {config.eyebrow}
                </div>
                <h1 className="mt-6 max-w-5xl text-[clamp(2.4rem,5vw,4.8rem)] font-bold leading-[1.05] tracking-tight">
                  {config.title}
                </h1>
                <p className="mt-6 max-w-3xl text-base leading-8 text-[#D4D4D8] sm:text-lg">
                  {config.description}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  {config.heroPoints.map((point) => (
                    <span
                      key={point}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80"
                    >
                      {point}
                    </span>
                  ))}
                </div>

                <div className="mt-10 flex flex-wrap gap-4">
                  <CtaLink href="/ai-automation-opportunity-finder">
                    Find AI Opportunities
                  </CtaLink>
                  <CtaLink href="https://calendly.com/exilence" variant="secondary" external>
                    Book AI Strategy Call
                  </CtaLink>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 lg:p-8">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Overview
                </p>
                <h2 className="mt-4 text-2xl font-semibold leading-tight">
                  {config.overviewTitle}
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  {config.overviewDescription}
                </p>

                <div className="mt-8 grid gap-3">
                  {config.fit.map((item) => (
                    <div
                      key={item}
                      className="rounded-xl border border-white/10 bg-[#111111] px-4 py-4 text-sm leading-6 text-white/85"
                    >
                      {item}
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
                Capabilities
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                What we deliver
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {config.capabilities.map((item) => {
                const Icon = iconMap[item.icon];

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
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
            <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Use Cases
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Where this service creates leverage
                </h2>
                <div className="mt-10 space-y-5">
                  {config.workflows.map((item) => (
                    <div
                      key={item.title}
                      className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                    >
                      <h3 className="text-xl font-semibold">{item.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Delivery Process
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  How we implement it
                </h2>
                <div className="mt-10 space-y-5">
                  {config.deliverySteps.map((step, index) => (
                    <div
                      key={step.title}
                      className="rounded-2xl border border-white/10 bg-[#111111] p-6"
                    >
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
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Integrations
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Platforms and systems we connect
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  We build around the stack you already use instead of forcing a disconnected
                  workflow that the team has to learn from scratch.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {config.integrations.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/80"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                Outcomes
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                What teams get from the right implementation
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
              {config.outcomes.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                >
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-white/[0.08] py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  FAQs
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Questions teams usually ask before building
                </h2>
              </div>

              <div className="space-y-4">
                {config.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
                  >
                    <h3 className="text-lg font-semibold">{faq.question}</h3>
                    <p className="mt-3 text-sm leading-7 text-[#D4D4D8]">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-24">
          <div className="mx-auto max-w-[1440px] px-6 lg:px-20">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 lg:p-10">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Next Step
                </p>
                <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                  Want to see where this fits in your business?
                </h2>
                <p className="mt-5 max-w-2xl text-sm leading-7 text-[#D4D4D8] sm:text-base">
                  Use the AI Automation Opportunity Finder for a fast first-pass audit, or
                  book a strategy call if you already know the system you want to build.
                </p>
                <div className="mt-8 flex flex-wrap gap-4">
                  <CtaLink href="/ai-automation-opportunity-finder">
                    Try the Opportunity Finder
                  </CtaLink>
                  <CtaLink href="https://calendly.com/exilence" variant="secondary" external>
                    Book AI Strategy Call
                  </CtaLink>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111111] p-8 lg:p-10">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Related Pages
                </p>
                <div className="mt-6 space-y-4">
                  {relatedPages.map((page) => (
                    <Link
                      key={page.href}
                      href={page.href}
                      className="block rounded-xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:bg-white/[0.07]"
                    >
                      <h3 className="text-lg font-semibold">{page.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-[#D4D4D8]">
                        {page.description}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <Footer />
      </main>
    </>
  );
}
