import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Typical outcomes right after the hero. Figures are design targets from the solution blueprints,
// not results of one named client, and are labelled that way on the page.
const results = [
  {
    value: "70%",
    label: "less support work",
    detail: "AI customer support agent",
    href: "/case-study/ai-customer-support-agent-reduced-support-work-70-percent",
  },
  {
    value: "2–3x",
    label: "more qualified leads",
    detail: "AI lead generation for SaaS",
    href: "/case-study/ai-lead-generation",
  },
  {
    value: "35–50%",
    label: "ecommerce revenue growth",
    detail: "AI revenue systems",
    href: "/case-study/ai-revenue-systems",
  },
  {
    value: "40–60%",
    label: "lower operational costs",
    detail: "AI operations automation",
    href: "/case-study/ai-operational-automation",
  },
];

export default function HomeResults() {
  return (
    <section
      aria-labelledby="home-results-heading"
      className="relative border-y border-white/10 bg-[#0B0B0C] px-6 py-16 sm:px-10 lg:px-20 lg:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
              Typical outcomes
            </p>
            <h2
              id="home-results-heading"
              className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight text-white"
            >
              What these AI systems are built to deliver
            </h2>
          </div>
          <Link
            href="/work"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#D4D4D8] transition-colors hover:text-white"
          >
            See our work
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-lg border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <p className="text-4xl font-semibold tracking-tight text-white">{item.value}</p>
              <p className="mt-2 text-base font-medium text-[#D4D4D8]">{item.label}</p>
              <p className="mt-4 flex items-center gap-1.5 text-sm text-white/50 transition-colors group-hover:text-white/80">
                {item.detail}
                <ArrowRight className="h-3.5 w-3.5" />
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-base text-[#D4D4D8]">
            Find out where AI can save your team time, with a free scan of your website.
          </p>
          <Link
            href="/ai-automation-opportunity-finder"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-[#D4D4D8]"
          >
            Get your free AI automation report
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
