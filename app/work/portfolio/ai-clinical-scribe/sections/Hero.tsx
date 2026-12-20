"use client";

import { CloudOff, CloudUpload, Languages, Mic, Receipt, Sparkles } from "lucide-react";
import { SummaryView } from "../../../../sections/InteractivePrototype";
import { ScribeWindow } from "./shared";

// Same layout as the other work-page heroes (see skillshot/sections/PortfolioPoster.tsx):
// brand mark + product name, headline, intro, feature list, two buttons on the
// left; the product on the right with two floating cards.

const BrandLogo = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden>
    <defs>
      <linearGradient id="cs-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00F0FF" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
    <rect x="3" y="3" width="18" height="18" rx="5" stroke="url(#cs-logo-gradient)" strokeWidth="1.5" opacity="0.35" />
    <path d="M12 7v10M7 12h10" stroke="url(#cs-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="18" cy="6" r="2" fill="url(#cs-logo-gradient)" />
  </svg>
);

const FEATURES = [
  { icon: Mic, label: "Real-time Transcription" },
  { icon: CloudUpload, label: "EMR Integration" },
  { icon: Languages, label: "Multi-language" },
  { icon: CloudOff, label: "Offline Capable" },
];

export default function Hero() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0B0B0C]">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full px-4 pb-12 pt-28 md:px-6 md:py-20 lg:px-8 lg:py-24 xl:px-20 xl:py-32">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 lg:flex-row lg:gap-12">
          {/* Left Content */}
          <div className="w-full text-center lg:w-1/2 lg:text-left">
            {/* Logo */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:justify-start">
              <BrandLogo />
              <div className="text-left">
                <span className="block text-xl font-bold tracking-tight text-white sm:text-2xl">AI Clinical Scribe Platform</span>
                <span className="block text-xs font-medium uppercase tracking-wider text-[#00F0FF]">
                  Healthcare · AI Product
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:mb-6 md:text-4xl lg:text-5xl xl:text-6xl">
              Consultations, Transcribed
              <span className="block bg-gradient-to-r from-[#00F0FF] to-blue-400 bg-clip-text text-transparent">
                and Documented Automatically
              </span>
            </h1>

            {/* Subtext */}
            <p className="mx-auto mb-6 max-w-xl text-base text-gray-400 md:mb-8 md:text-lg lg:mx-0">
              An AI medical scribe that listens to the doctor-patient consultation and writes the clinical
              note, the summary and the billing codes by itself. Less admin for clinicians, and a more
              complete record for every visit.
            </p>

            {/* Key Features */}
            <div className="mb-8 flex flex-col items-center space-y-3 lg:items-start">
              {FEATURES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-white/80" aria-hidden />
                  <span className="text-lg text-gray-300">{label}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col justify-center gap-4 pt-4 sm:flex-row lg:justify-start">
              <button
                onClick={() => window.dispatchEvent(new CustomEvent("openAIChat"))}
                className="w-full rounded-xl bg-white px-4 py-2 font-semibold text-[#0B0B0C] transition-colors hover:bg-white/90 sm:w-auto md:px-6 md:py-3"
              >
                Build Your AI System
              </button>
              <a
                href="#screens"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto md:px-6 md:py-3"
              >
                View Demo
              </a>
            </div>
          </div>

          {/* Right Content - App Mockup */}
          <div className="relative order-first flex w-full items-center justify-center lg:order-last lg:w-1/2">
            <div className="relative w-full max-w-xl">
              <ScribeWindow nav={2}>
                <SummaryView />
              </ScribeWindow>

              {/* Floating Elements: in a row under the product, never on top of it */}
              <div className="mt-6 flex justify-center gap-3">
                <div className="w-40 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4">
                <Sparkles className="mb-1 h-6 w-6 text-white/80" aria-hidden />
                <div className="text-xs font-medium text-white">AI-Powered</div>
                <div className="text-[10px] text-white/50">Clinical Notes</div>
                </div>
                <div className="w-40 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4">
                <Receipt className="mb-1 h-6 w-6 text-white/80" aria-hidden />
                <div className="text-xs font-medium text-white">ICD-10 &amp; CPT</div>
                <div className="text-[10px] text-white/50">Billing Codes</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
