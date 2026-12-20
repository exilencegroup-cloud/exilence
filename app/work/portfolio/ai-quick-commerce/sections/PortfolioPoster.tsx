"use client";

// Custom Icon Components matching the app theme
const Icons = {
  Home: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
    </svg>
  ),
  Heart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  ),
  Cart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Account: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),
  Lightning: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Brain: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Box: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
    </svg>
  ),
  Truck: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zm-7-2h7M5 17H4m-1-4V5a2 2 0 012-2h14a2 2 0 012 2v10H4m-1 0h14" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Chart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  // RapidRoute Professional Logo
  BrandLogo: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="rr-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <path d="M8 4L4 8v8l4 4h8l4-4V8l-4-4H8z" fill="url(#rr-logo-gradient)" opacity="0.1" />
      <path d="M7 7l3 3 5-5" stroke="url(#rr-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 10l3 3 5-5" stroke="url(#rr-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
      <circle cx="18" cy="18" r="2" fill="url(#rr-logo-gradient)" />
      <path d="M18 16v4m-2-2h4" stroke="url(#rr-logo-gradient)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
};

export default function PortfolioPoster() {
  return (
    <div className="relative w-full min-h-screen bg-[#0B0B0C] overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0A0A0B] via-[#111111] to-[#0B0B0C]" />

      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Glowing Orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />

      {/* Main Content */}
      <div className="relative z-10 min-h-screen flex flex-col justify-center py-24 sm:py-28 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 w-full">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <Icons.BrandLogo />
                <div className="text-left">
                  <span className="block text-xl font-bold tracking-tight text-white sm:text-2xl">RapidRoute</span>
                  <span className="block text-xs font-medium uppercase tracking-wider text-blue-400">
                    Quick Commerce · AI Product
                  </span>
                </div>
              </div>

              {/* Headline */}
              <div>
                <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:mb-6 md:text-4xl lg:text-5xl xl:text-6xl">
                  AI-Powered
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                    Quick Commerce
                  </span>
                </h1>
                <p className="text-base md:text-xl text-gray-400 leading-relaxed">
                  Deliver in 10 minutes with intelligent routing, real-time inventory, and personalized shopping experiences.
                </p>
              </div>

              {/* Key Features */}
              <div className="space-y-4">
                {[
                  { icon: <Icons.Lightning />, label: "10-Minute Delivery" },
                  { icon: <Icons.Brain />, label: "AI-Powered Personalization" },
                  { icon: <Icons.Box />, label: "Real-Time Inventory" },
                  { icon: <Icons.Truck />, label: "Live Tracking" },
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="text-white/80">{feature.icon}</div>
                    <span className="text-lg text-gray-300">{feature.label}</span>
                  </div>
                ))}
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("openAIChat"));
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white text-black rounded-xl font-semibold hover:bg-gray-100 transition-colors"
                >
                  Build Your Platform
                </button>
                <button
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      const scrollSection = document.getElementById("portfolio-scroll-section");
                      if (scrollSection) {
                        scrollSection.scrollIntoView({ behavior: "smooth" });
                      }
                    }
                  }}
                  className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white/10 text-white rounded-xl font-semibold border border-white/20 hover:bg-white/20 transition-colors"
                >
                  View Demo
                </button>
              </div>
            </div>

            {/* Right Content - Phone Mockup */}
            <div className="flex justify-center w-full order-first lg:order-last">
              <div className="relative">
              {/* Phone Frame */}
              <RapidRoutePhone />

              {/* Floating Elements: always outside the phone. Beside it where there is
                  room (sm-md and xl+), in a row under it otherwise (phones, lg). */}
              <div className="mt-6 flex justify-center gap-3 sm:contents lg:mt-6 lg:flex xl:contents">
                <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:right-full sm:bottom-32 sm:mr-4 lg:static lg:mr-0 xl:absolute xl:right-full xl:bottom-32 xl:mr-3">
                  <div className="text-2xl mb-1 text-white/80"><Icons.Chart /></div>
                  <div className="text-xs text-white font-medium">Order Accuracy</div>
                  <div className="text-[10px] text-white/50">99.9%</div>
                </div>
                <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:left-full sm:top-20 sm:ml-4 lg:static lg:ml-0 xl:absolute xl:left-full xl:top-20 xl:ml-3">
                  <div className="text-2xl mb-1 text-white/80"><Icons.Truck /></div>
                  <div className="text-xs text-white font-medium">Conversion Rate</div>
                  <div className="text-[10px] text-white/50">+50%</div>
                </div>
              </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// The hero phone, shared with the project's card on /work (WorkFeatured).
export function RapidRoutePhone({ className = "w-64 md:w-72 h-[500px] md:h-[580px]" }: { className?: string }) {
  return (
    <div className={`relative ${className} bg-black rounded-[3rem] p-3 shadow-2xl shadow-black/50`}>
      {/* Phone Screen */}
      <div className="w-full h-full bg-[#0A0A0B] rounded-[2.5rem] overflow-hidden relative">
        {/* Screen Content - Vision Screen */}
        <div className="w-full h-full bg-[#0A0A0B] flex flex-col">
          {/* Top Bar */}
          <div className="px-4 pt-3 pb-2">
            <div className="flex items-center gap-1.5 mb-2">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="rr-phone-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                <path d="M8 4L4 8v8l4 4h8l4-4V8l-4-4H8z" fill="url(#rr-phone-gradient)" opacity="0.1" />
                <path d="M7 7l3 3 5-5" stroke="url(#rr-phone-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="18" cy="18" r="2" fill="url(#rr-phone-gradient)" />
              </svg>
              <div className="text-xs font-bold text-white tracking-tight">RapidRoute</div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-white/50 text-[10px]">New York, NY ▼</span>
              <div className="flex-1 px-2 py-1 bg-white/5 rounded flex items-center">
                <span className="text-[10px] text-white/40">Search...</span>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="px-3 pb-2">
            <div className="flex gap-1">
              {["All", "Electronics", "Fashion", "Home"].map((cat, i) => (
                <div key={i} className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap ${
                  i === 0 ? "bg-white text-black" : "bg-white/5 text-white/70"
                }`}>
                  {cat}
                </div>
              ))}
            </div>
          </div>

          {/* Hero Product */}
          <div className="px-3 mb-3">
            <div className="bg-white/5 rounded-2xl p-3 relative">
              <div className="w-full h-24 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl mb-2 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"
                  alt="Smart Watch"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-xs text-white font-medium mb-1">Smart Watch</div>
              <div className="text-xs text-white/70 mb-2">$199.99</div>
              <div className="px-3 py-1 bg-white text-black rounded-lg text-[10px] font-semibold text-center">
                Add
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="px-3 grid grid-cols-2 gap-2">
            {[
              { name: "Gaming Mouse", price: "$49.99", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=200&h=200&fit=crop" },
              { name: "Bluetooth Speaker", price: "$59.99", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=200&h=200&fit=crop" },
              { name: "Wireless Earbuds", price: "$79.99", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=200&h=200&fit=crop" },
              { name: "Power Bank", price: "$39.99", image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=200&h=200&fit=crop" },
            ].map((product, i) => (
              <div key={i} className="bg-white/5 rounded-xl p-2">
                <div className="w-full h-16 bg-gradient-to-br from-white/10 to-white/5 rounded-lg mb-1 overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-[10px] text-white font-medium mb-0.5 truncate">{product.name}</div>
                <div className="text-[10px] text-white/70">{product.price}</div>
              </div>
            ))}
          </div>

          {/* Bottom Nav */}
          <div className="mt-auto px-4 py-2 flex items-center justify-between">
            <div className="flex flex-col items-center gap-0.5">
              <div className="text-white"><Icons.Home /></div>
              <span className="text-[8px] text-white">Home</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <div className="text-white/50"><Icons.Heart /></div>
              <span className="text-[8px] text-white/50">Fav</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <div className="text-white"><Icons.Cart /></div>
              <span className="text-[8px] text-white">Cart</span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <div className="text-white/50"><Icons.Account /></div>
              <span className="text-[8px] text-white/50">Account</span>
            </div>
          </div>
        </div>
      </div>

      {/* Phone Notch */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </div>
  );
}
