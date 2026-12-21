import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PILOT_OFFER, PRICING_TIERS } from "../data/offer";

// Public starting prices. Shown on the homepage and the /pricing page.
export default function PricingSection({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <section
      aria-labelledby="pricing-heading"
      className="relative bg-[#0B0B0C] px-6 py-20 sm:px-10 lg:px-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Pricing</p>
          <Heading
            id="pricing-heading"
            className="mt-3 text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-tight text-white"
          >
            Start small, prove the return, then scale
          </Heading>
          <p className="mt-5 text-lg leading-8 text-[#D4D4D8]">
            Every engagement starts with one workflow and one measurable target. You see the result in
            {` ${PILOT_OFFER.days}`} days before you commit to anything bigger.
          </p>
        </div>

        <div className="mt-12 grid gap-4 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col rounded-lg border p-7 ${
                tier.highlight ? "border-white/40 bg-white/[0.07]" : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-white/55">{tier.name}</p>
              <p className="mt-4 text-4xl font-semibold tracking-tight text-white">{tier.price}</p>
              <p className="mt-1 text-sm text-white/50">{tier.cadence}</p>
              <p className="mt-5 flex-1 text-base leading-7 text-[#D4D4D8]">{tier.description}</p>
              <Link
                href={tier.cta.href}
                className={`mt-7 inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors ${
                  tier.highlight
                    ? "bg-white text-[#0B0B0C] hover:bg-[#D4D4D8]"
                    : "border border-white/20 text-white hover:border-white/40"
                }`}
              >
                {tier.cta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-lg border border-white/10 bg-white/[0.03] p-7">
          <p className="text-lg font-semibold text-white">What the {PILOT_OFFER.priceLabel} pilot includes</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {PILOT_OFFER.includes.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[#D4D4D8]">
                <Check className="mt-1 h-4 w-4 shrink-0 text-white" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-white/60">{PILOT_OFFER.guarantee}</p>
        </div>
      </div>
    </section>
  );
}
