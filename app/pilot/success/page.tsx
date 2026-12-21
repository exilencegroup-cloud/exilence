import type { Metadata } from "next";
import Link from "next/link";

import Footer from "../../sections/Footer";
import { BRAND } from "../../lib/brandSystem";
import { PILOT_OFFER } from "../../data/offer";

export const metadata: Metadata = {
  title: "Pilot confirmed | Exilence",
  robots: { index: false, follow: false },
};

export default function PilotSuccessPage() {
  return (
    <main className="relative bg-[#0B0B0C] pt-32 text-white">
      <section className="px-6 pb-24 sm:px-10 lg:px-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Payment received</p>
          <h1 className="mt-3 text-[clamp(2rem,4vw,3rem)] font-semibold leading-tight">Your pilot is confirmed</h1>
          <p className="mt-5 text-lg leading-8 text-[#D4D4D8]">
            Book your 30-minute kickoff now. We will agree the measurable target and the tools to connect, and the{" "}
            {PILOT_OFFER.days}-day clock starts once we have access. A confirmation email and your Stripe receipt are on
            their way.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link
              href={BRAND.calendlyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-white px-8 py-4 font-semibold text-[#0B0B0C] hover:bg-[#D4D4D8]"
            >
              Book your kickoff call
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-white/20 px-8 py-4 font-medium text-[#D4D4D8] hover:text-white"
            >
              Back to the homepage
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
