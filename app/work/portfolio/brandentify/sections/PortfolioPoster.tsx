"use client";

const Icons = {
  User: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  Sparkles: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 3l2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1L12 3z" />
    </svg>
  ),
  TrendingUp: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Network: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="3" />
      <circle cx="6" cy="6" r="3" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="18" r="3" />
      <line x1="9" y1="9" x2="12" y2="12" />
      <line x1="15" y1="9" x2="12" y2="12" />
      <line x1="9" y1="15" x2="12" y2="12" />
      <line x1="15" y1="15" x2="12" y2="12" />
    </svg>
  ),
  Brain: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
    </svg>
  ),
  Home: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Heart: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Search: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Message: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Account: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  // Brandentify Professional Logo
  BrandLogo: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="bd-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <path d="M12 2L10 6H14L12 2Z" fill="url(#bd-logo-gradient)" />
      <path d="M12 6V12" stroke="url(#bd-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M8 12L12 18L16 12" stroke="url(#bd-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 18V22" stroke="url(#bd-logo-gradient)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
};

export default function PortfolioPoster() {
  const features = [
    { icon: <Icons.User className="text-white/80" />, label: "AI Identity System" },
    { icon: <Icons.Sparkles className="text-white/80" />, label: "Content Engine" },
    { icon: <Icons.Network className="text-white/80" />, label: "Smart Networking" },
    { icon: <Icons.TrendingUp className="text-white/80" />, label: "Growth Analytics" },
  ];

  return (
    <div className="relative w-full min-h-screen bg-[#0B0B0C] overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 py-12 md:py-20 lg:py-24 xl:py-32">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          {/* Left Content */}
          <div className="w-full lg:w-1/2">
            {/* Logo */}
            <div className="mb-6 flex items-center gap-3">
              <Icons.BrandLogo />
              <div className="text-left">
                <span className="block text-xl font-bold tracking-tight text-white sm:text-2xl">Brandentify</span>
                <span className="block text-xs font-medium uppercase tracking-wider text-purple-400">
                  Personal Branding · AI Product
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:mb-6 md:text-4xl lg:text-5xl xl:text-6xl">
              Build Your Identity.
              <span className="block bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Grow Your Influence.
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-base md:text-lg text-gray-400 mb-6 md:mb-8 max-w-xl">
              Brandentify is an AI-powered professional networking platform designed to help individuals build, manage, and scale their personal brand using intelligent systems, content automation, and smart networking.
            </p>

            {/* Key Features */}
            <div className="space-y-3 mb-8">
              {features.map((feature, i) => (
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
                Build Your AI System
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
          <div className="relative flex justify-center order-first lg:order-last">
            <div className="relative">
            {/* Phone Frame */}
            <BrandentifyPhone />

            {/* Floating Elements: always outside the phone. Beside it where there is
                room (sm-md), in a row under it otherwise (phones, desktop: the phone sits at the right edge). */}
            <div className="mt-6 flex justify-center gap-3 sm:contents lg:mt-6 lg:flex">
              <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:right-full sm:bottom-32 sm:mr-4 lg:static lg:mr-0">
                  <div className="text-2xl mb-1 text-white/80"><Icons.TrendingUp className="" /></div>
                  <div className="text-xs text-white font-medium">Brand Growth</div>
                  <div className="text-[10px] text-white/50">+127% Influence</div>
              </div>
              <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:left-full sm:top-20 sm:ml-4 lg:static lg:ml-0">
                  <div className="text-2xl mb-1 text-white/80"><Icons.Brain className="" /></div>
                  <div className="text-xs text-white font-medium">AI-Powered</div>
                  <div className="text-[10px] text-white/50">Personal Branding</div>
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
export function BrandentifyPhone({ className = "w-64 md:w-72 h-[500px] md:h-[580px]" }: { className?: string }) {
  return (
    <div className={`relative ${className} bg-black rounded-[3rem] p-3 shadow-2xl shadow-black/50`}>
      {/* Phone Screen */}
      <div className="relative w-full h-full bg-gradient-to-br from-[#1A1A2E] to-[#16213E] rounded-[2.5rem] overflow-hidden">
        {/* Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
          <span className="text-[10px] text-white/60">9:41</span>
          <div className="flex items-center gap-1">
            <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
            <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
            <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          </div>
        </div>

        {/* Profile Screen Content */}
        <div className="pt-10 px-4">
          {/* Profile Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-full overflow-hidden">
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="John Doe" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="text-white font-semibold text-lg">John Doe</div>
              <div className="text-white/60 text-sm">Product Designer</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full">Pro</span>
                <span className="text-xs text-white/40">Brand Score: 92</span>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white/5 rounded-xl p-4 mb-4">
            <div className="text-white/60 text-xs mb-2">AI-Generated Bio</div>
            <div className="text-white text-sm leading-relaxed">
              Passionate product designer crafting digital experiences that matter. Building the future of design, one pixel at a time.
            </div>
          </div>

          {/* Skills */}
          <div className="mb-4">
            <div className="text-white/60 text-xs mb-2">Skills</div>
            <div className="flex flex-wrap gap-2">
              {["UI/UX Design", "Product Strategy", "Figma", "Prototyping"].map((skill, i) => (
                <span key={i} className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <div className="text-white font-bold text-lg">12.5K</div>
              <div className="text-white/40 text-[10px]">Followers</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <div className="text-white font-bold text-lg">8.2K</div>
              <div className="text-white/40 text-[10px]">Connections</div>
            </div>
            <div className="bg-white/5 rounded-lg p-3 text-center">
              <div className="text-white font-bold text-lg">45</div>
              <div className="text-white/40 text-[10px]">Posts</div>
            </div>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="text-white/60 text-xs mb-2">Recent Activity</div>
            <div className="space-y-2">
              <div className="bg-white/5 rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Icons.TrendingUp className="w-4 h-4 text-green-400" />
                </div>
                <div className="flex-1">
                  <div className="text-white text-xs font-medium">Profile views +23%</div>
                  <div className="text-white/40 text-[10px]">This week</div>
                </div>
              </div>
              <div className="bg-white/5 rounded-lg p-3 flex items-center gap-3">
                <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Icons.Sparkles className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex-1">
                  <div className="text-white text-xs font-medium">New connection suggestion</div>
                  <div className="text-white/40 text-[10px]">95% match</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
          <div className="flex flex-col items-center gap-1 text-white/60">
            <Icons.Home className="" />
            <span className="text-[10px]">Home</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white/60">
            <Icons.Search className="" />
            <span className="text-[10px]">Search</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white">
            <Icons.Network className="" />
            <span className="text-[10px]">Network</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white/60">
            <Icons.Message className="" />
            <span className="text-[10px]">Messages</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-white/60">
            <Icons.Account className="" />
            <span className="text-[10px]">Profile</span>
          </div>
        </div>

        {/* Phone Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
      </div>
    </div>
  );
}
