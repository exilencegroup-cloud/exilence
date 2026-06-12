import type { Metadata } from "next";
import Link from "next/link";
import Footer from "../sections/Footer";
import { aiGuidePages } from "../data/seoLandingPages";

export const metadata: Metadata = {
  title: "AI Automation Guides | Exilence",
  description:
    "Practical AI automation guides for business owners covering AI agents, sales automation, cost reduction, customer support, CRM automation, and process automation.",
  alternates: {
    canonical: "https://exilence.tech/ai-guides",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AiGuidesIndexPage() {
  return (
    <main className="bg-[#0B0B0C] text-white">
      <section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 sm:px-10 lg:px-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.1),transparent_26%),radial-gradient(circle_at_80%_20%,rgba(58,117,255,0.16),transparent_30%)]" />
        <div className="relative mx-auto max-w-[1100px]">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-white/50">
            AI automation guides
          </p>
          <h1 className="max-w-4xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
            Practical answers for building AI into your business.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D4D4D8]">
            Clear, operator-focused guides on AI agents, automation cost,
            workflow automation, sales growth, customer support, and business
            intelligence systems.
          </p>
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10 lg:px-20">
        <div className="mx-auto grid max-w-[1100px] gap-5 md:grid-cols-2">
          {aiGuidePages.map((guide) => (
            <Link
              key={guide.slug}
              href={`/ai-guides/${guide.slug}`}
              className="rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
            >
              <h2 className="text-2xl font-semibold">{guide.question}</h2>
              <p className="mt-4 leading-7 text-[#D4D4D8]">
                {guide.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
