import type { Metadata } from "next";
import { Suspense } from "react";
import { Check } from "lucide-react";

import BreadcrumbSchema from "../components/BreadcrumbSchema";
import FAQSchema from "../components/FAQSchema";
import Footer from "../sections/Footer";
import { PILOT_OFFER } from "../data/offer";
import PilotCheckoutForm from "./PilotCheckoutForm";

const canonicalUrl = "https://exilence.tech/pilot";

const steps = [
  { title: "Day 0: pay and book kickoff", body: "Choose the workflow, pay securely by card and pick a kickoff time." },
  { title: "Days 1 to 2: agree the target", body: "A 30-minute kickoff to agree one measurable target and connect your tools." },
  { title: "Days 3 to 12: build and test", body: "We build the automation and test it on your real cases, with human approval where it matters." },
  { title: "Days 13 to 14: go live", body: "It goes live with monitoring, and you get a results report against the target." },
];

const faqs = [
  {
    question: "What counts as one workflow?",
    answer:
      "One repeatable job with a clear start and finish, such as replying to new leads, booking appointments or screening candidates, connected to up to 2 of your tools.",
  },
  {
    question: "How does the refund work?",
    answer: PILOT_OFFER.guarantee,
  },
  {
    question: "What do I need to provide?",
    answer:
      "Access to the tools the workflow uses (for example your CRM, inbox or calendar) and about one hour of your time across the 14 days.",
  },
  {
    question: "What happens after the pilot?",
    answer:
      "You keep the automation. If you want more, we can extend it to more workflows or build a full AI agent, priced separately. There is no lock-in.",
  },
];

export const metadata: Metadata = {
  title: `AI Automation Pilot: One Workflow Live in ${PILOT_OFFER.days} Days for ${PILOT_OFFER.priceLabel} | Exilence`,
  description: `Automate one business workflow in ${PILOT_OFFER.days} days for a fixed ${PILOT_OFFER.priceLabel}, with a measurable target and a full refund if it is missed.`,
  alternates: { canonical: canonicalUrl },
};

export default function PilotPage() {
  return (
    <main className="relative bg-[#0B0B0C] pt-28 text-white">
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Pilot", item: canonicalUrl },
        ]}
      />
      <FAQSchema faqs={faqs} />

      <section className="px-6 pb-16 sm:px-10 lg:px-20">
        <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[1fr_480px]">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">{PILOT_OFFER.name}</p>
            <h1 className="mt-3 text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-tight">
              One workflow automated and live in {PILOT_OFFER.days} days, for {PILOT_OFFER.priceLabel}
            </h1>
            <p className="mt-5 text-lg leading-8 text-[#D4D4D8]">{PILOT_OFFER.summary}</p>
            <p className="mt-4 rounded-lg border border-white/15 bg-white/[0.04] p-4 text-base text-white">
              {PILOT_OFFER.guarantee}
            </p>

            <h2 className="mt-12 text-xl font-semibold">What is included</h2>
            <ul className="mt-5 grid gap-3">
              {PILOT_OFFER.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-[#D4D4D8]">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-white" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h2 className="mt-12 text-xl font-semibold">How the {PILOT_OFFER.days} days work</h2>
            <ol className="mt-5 grid gap-4">
              {steps.map((step) => (
                <li key={step.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
                  <p className="font-medium text-white">{step.title}</p>
                  <p className="mt-1 text-[#D4D4D8]">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <Suspense fallback={null}>
              <PilotCheckoutForm />
            </Suspense>
          </div>
        </div>
      </section>

      <section id="pilot-terms" className="px-6 pb-20 sm:px-10 lg:px-20">
        <div className="mx-auto max-w-[1200px]">
          <h2 className="text-2xl font-semibold">Pilot questions and terms</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {faqs.map((faq) => (
              <div key={faq.question} className="py-6">
                <h3 className="text-lg font-medium text-white">{faq.question}</h3>
                <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
