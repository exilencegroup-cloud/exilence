"use client";

import { Activity, Bot, CandlestickChart, LayoutDashboard, PieChart, Sparkles } from "lucide-react";

// Same layout as the other work-page heroes (see skillshot/sections/PortfolioPoster.tsx):
// brand mark + product name, headline, intro, feature list, two buttons on the
// left; the product on the right with two floating cards.

const BrandLogo = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden>
    <defs>
      <linearGradient id="q-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#q-logo-gradient)" strokeWidth="2" />
    <path d="M15 15a3 3 0 11-6 0 3 3 0 016 0z" fill="url(#q-logo-gradient)" />
    <path d="M9 7l6 0" stroke="url(#q-logo-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 10l4 0" stroke="url(#q-logo-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M15 15l2 2" stroke="url(#q-logo-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 14l1-1 1 1" stroke="url(#q-logo-gradient)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Taken from the page's own "Core Product Experience" section.
const FEATURES = [
  { icon: LayoutDashboard, label: "Unified Investment Dashboard" },
  { icon: Activity, label: "Live Market Data" },
  { icon: CandlestickChart, label: "Deep Market Analysis" },
  { icon: Bot, label: "AI Trading Companion" },
];

export default function Hero() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0B0B0C]">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full px-4 pb-12 pt-28 md:px-6 md:py-20 lg:px-8 lg:py-24 xl:px-20 xl:py-32">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 lg:flex-row lg:gap-12">
          {/* Left Content */}
          <div className="w-full text-center lg:w-1/2 lg:text-left">
            {/* Logo */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:justify-start">
              <BrandLogo />
              <div className="text-left">
                <span className="block text-2xl font-bold tracking-tight text-white">Q</span>
                <span className="block text-xs font-medium uppercase tracking-wider text-purple-300">
                  Financial Intelligence · AI Product
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:mb-6 md:text-4xl lg:text-5xl xl:text-6xl">
              AI-Powered Financial
              <span className="block bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                Intelligence Platform
              </span>
            </h1>

            {/* Subtext */}
            <p className="mx-auto mb-6 max-w-xl text-base text-gray-400 md:mb-8 md:text-lg lg:mx-0">
              Real-time insights, advanced analytics, and AI-driven decision support for modern investors.
              Q helps investors analyze markets, track assets, and make data-backed decisions across crypto,
              stocks, and commodities.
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
                href="#product-experience"
                className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2 font-semibold text-white transition-colors hover:bg-white/20 sm:w-auto md:px-6 md:py-3"
              >
                View Demo
              </a>
            </div>
          </div>

          {/* Right Content - Dashboard Mockup */}
          <div className="relative order-first flex w-full items-center justify-center lg:order-last lg:w-1/2">
            <div className="relative w-full max-w-xl">
              <QDashboard />

              {/* Floating Elements: in a row under the product, never on top of it */}
              <div className="mt-6 flex justify-center gap-3">
                <div className="w-40 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4">
                <Sparkles className="mb-1 h-6 w-6 text-white/80" aria-hidden />
                <div className="text-xs font-medium text-white">AI-Powered</div>
                <div className="text-[10px] text-white/50">Market Insights</div>
                </div>
                <div className="w-40 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4">
                <PieChart className="mb-1 h-6 w-6 text-white/80" aria-hidden />
                <div className="text-xs font-medium text-white">Multi-Asset</div>
                <div className="text-[10px] text-white/50">Crypto · Stocks · Commodities</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The hero dashboard, shared with Q's card on /work (WorkFeatured).
// `fixed` keeps the two-column layout regardless of the viewport, for the
// scaled-down still in the card.
export function QDashboard({ fixed = false }: { fixed?: boolean }) {
  const span = fixed ? "col-span-2" : "sm:col-span-2";
  return (
    <div className="relative rounded-2xl border border-[#1F1F23] bg-[#111113] p-4 shadow-2xl shadow-purple-900/20 md:p-6">
      {/* Dashboard Header */}
      <div className="mb-5 flex items-center justify-between border-b border-[#1F1F23] pb-4">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500" />
          <div className="h-3 w-3 rounded-full bg-yellow-500" />
          <div className="h-3 w-3 rounded-full bg-green-500" />
        </div>
        <div className="text-sm text-gray-500">Q Dashboard</div>
      </div>

      {/* Dashboard Content */}
      <div className={`grid gap-3 md:gap-4 ${fixed ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
        {/* Portfolio Overview */}
        <div className={`rounded-xl bg-[#16161A] p-3 md:p-4 ${span}`}>
          <div className="mb-2 text-sm text-gray-400">Portfolio Overview</div>
          <div className="mb-4 text-2xl font-bold text-white md:text-3xl">$1,247,832</div>
          <div className="flex h-24 items-end gap-1 rounded-lg bg-[#0A0A0B] p-2 md:h-28 md:gap-2 md:p-3">
            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((height, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm bg-gradient-to-t from-purple-600 to-blue-500"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
        </div>

        {/* Asset Allocation */}
        <div className="rounded-xl bg-[#16161A] p-3 md:p-4">
          <div className="mb-4 text-sm text-gray-400">Allocation</div>
          <div className="space-y-3">
            {[
              { name: "Crypto", w: "w-[45%]", c: "bg-purple-500" },
              { name: "Stocks", w: "w-[35%]", c: "bg-blue-500" },
              { name: "Commodities", w: "w-[20%]", c: "bg-green-500" },
            ].map((a) => (
              <div key={a.name}>
                <div className="mb-1 text-xs text-gray-500">{a.name}</div>
                <div className="h-2 overflow-hidden rounded-full bg-[#0A0A0B]">
                  <div className={`h-full ${a.c} ${a.w}`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Prices */}
        <div className="rounded-xl bg-[#16161A] p-3 md:p-4">
          <div className="mb-3 text-sm text-gray-400">Live Prices</div>
          <div className="space-y-2">
            {[
              { name: "BTC", price: "$67,432", change: "+2.4%", up: true },
              { name: "ETH", price: "$3,521", change: "+1.8%", up: true },
              { name: "AAPL", price: "$182", change: "-0.5%", up: false },
            ].map((asset) => (
              <div key={asset.name} className="flex items-center justify-between rounded-lg bg-[#0A0A0B] p-2">
                <span className="text-sm text-white">{asset.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-white">{asset.price}</span>
                  <span className={`text-xs ${asset.up ? "text-green-400" : "text-red-400"}`}>{asset.change}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insight */}
        <div className={`rounded-xl border border-purple-500/20 bg-gradient-to-br from-purple-900/20 to-blue-900/20 p-3 md:p-4 ${span}`}>
          <div className="mb-2 text-sm text-purple-300">AI Insight</div>
          <p className="text-xs text-gray-300">
            Market volatility increasing. Consider rebalancing crypto allocation to reduce risk exposure.
          </p>
        </div>
      </div>
    </div>
  );
}
