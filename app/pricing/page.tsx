import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import BreadcrumbSchema from "../components/BreadcrumbSchema";
import FAQSchema from "../components/FAQSchema";
import PricingSection from "../sections/PricingSection";
import Footer from "../sections/Footer";
import { PILOT_OFFER, PRIMARY_CTA } from "../data/offer";

const canonicalUrl = "https://exilence.tech/pricing";

const faqs = [
  {
    question: "How much does AI automation cost with Exilence?",
    answer: `A fixed-price pilot that automates one workflow costs ${PILOT_OFFER.priceLabel} and goes live in ${PILOT_OFFER.days} days. Custom AI agents connected to several business tools start from $8,000. Ongoing monitoring and improvement plans start from $500 a month.`,
  },
  {
    question: "What happens if the pilot does not work?",
    answer: PILOT_OFFER.guarantee,
  },
  {
    question: "Are there running costs after launch?",
    answer:
      "Yes, usually small. AI model usage and hosting for a single workflow typically cost $20 to $300 a month, paid directly to the providers so you keep full control of your accounts.",
  },
  {
    question: "How do I know which workflow to automate first?",
    answer:
      "Get the free AI automation report. It scans your website, suggests the automations with the biggest time savings, and estimates what each would cost.",
  },
  {
    question: "Do you work with businesses outside India?",
    answer:
      "Yes. We work remotely with businesses in the United States, Canada, the United Kingdom, the UAE, Australia, New Zealand, Europe and India.",
  },
];

export const metadata: Metadata = {
  title: "AI Automation Pricing: Pilots from $1,500 | Exilence",
  description:
    "Transparent AI automation pricing. Start with a fixed-price $1,500 pilot that automates one workflow in 14 days, then scale to custom AI agents from $8,000.",
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: "AI Automation Pricing: Pilots from $1,500 | Exilence",
    description: "Start with one workflow automated in 14 days for a fixed $1,500, with a money-back target.",
    url: canonicalUrl,
    type: "website",
  },
};

export default function PricingPage() {
  return (
    <main className="relative bg-[#0B0B0C] pt-24 text-white">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Pricing", item: canonicalUrl },
        ]}
      />
      <FAQSchema faqs={faqs} />

      <PricingSection headingLevel="h1" />

      <section className="px-6 pb-20 sm:px-10 lg:px-20">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="text-2xl font-semibold text-white">Pricing questions</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-6">
                <h3 className="text-lg font-medium text-white">{faq.question}</h3>
                <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col gap-4 rounded-lg border border-white/10 bg-white/[0.03] p-7 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-base text-[#D4D4D8]">Not sure where to start? Get a free report on your business first.</p>
            <Link
              href={PRIMARY_CTA.href}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0B0B0C] hover:bg-[#D4D4D8]"
            >
              {PRIMARY_CTA.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
