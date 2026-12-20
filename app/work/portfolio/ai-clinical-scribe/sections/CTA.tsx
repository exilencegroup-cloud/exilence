"use client";

import Link from "next/link";

export default function CTA() {
  return (
    <section className="relative w-full overflow-hidden bg-[#0B0B0C] py-12 md:py-20 lg:py-24 xl:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#00F0FF]/10 via-transparent to-transparent" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center md:px-6 lg:px-8 xl:px-20">
        <div className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#00F0FF]">
          Build Your AI Product
        </div>
        <h2 className="mb-4 text-2xl font-bold leading-tight text-white md:mb-6 md:text-3xl lg:text-4xl xl:text-5xl">
          If AI can write the clinical note…
          <br />
          <span className="text-gray-400">what could it take off your team's plate?</span>
        </h2>
        <p className="mx-auto mb-8 max-w-2xl text-base text-gray-400 md:mb-10 md:text-lg">
          We design and build AI products for regulated, high-stakes work, from the first prototype to
          the system your people use every day.
        </p>
        <div className="flex flex-col justify-center gap-4 sm:flex-row">
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("openAIChat"))}
            className="w-full rounded-xl bg-white px-4 py-2 font-semibold text-[#0B0B0C] transition-opacity hover:opacity-90 sm:w-auto md:px-6 md:py-3"
          >
            Build Your AI Product with Exilence
          </button>
          <Link
            href="/contact"
            className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto md:px-6 md:py-3"
          >
            Start Your Project
          </Link>
        </div>
      </div>
    </section>
  );
}
