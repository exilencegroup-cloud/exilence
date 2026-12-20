"use client";

const SKILLSHOT_APP_URL = "https://skillshot.business/";

const Icons = {
  Tool: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  Sparkles: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 3l2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1L12 3z" />
    </svg>
  ),
  Share: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  ),
  TrendingUp: ({ className }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Home: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Search: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Card: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  Chart: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  ),
  User: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  // Skillshot Professional Logo
  BrandLogo: () => (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id="ss-logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#EF4444" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="9" stroke="url(#ss-logo-gradient)" strokeWidth="1.5" opacity="0.3" />
      <circle cx="12" cy="12" r="6" stroke="url(#ss-logo-gradient)" strokeWidth="2" />
      <circle cx="12" cy="12" r="3" fill="url(#ss-logo-gradient)" />
      <circle cx="12" cy="3" r="1.5" fill="url(#ss-logo-gradient)" />
      <circle cx="21" cy="12" r="1.5" fill="url(#ss-logo-gradient)" />
      <circle cx="12" cy="21" r="1.5" fill="url(#ss-logo-gradient)" />
      <circle cx="3" cy="12" r="1.5" fill="url(#ss-logo-gradient)" />
    </svg>
  ),
};

export default function PortfolioPoster() {
  const features = [
    { icon: <Icons.Tool className="text-white/80" />, label: "AI Profile Generator" },
    { icon: <Icons.Card className="text-white/80" />, label: "Digital Card Creator" },
    { icon: <Icons.Share className="text-white/80" />, label: "Smart Sharing" },
    { icon: <Icons.TrendingUp className="text-white/80" />, label: "Local Discovery" },
  ];

  return (
    <div className="relative w-full min-h-screen bg-[#0B0B0C] overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-900/20 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full px-4 md:px-6 lg:px-8 xl:px-20 py-12 md:py-20 lg:py-24 xl:py-32">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12 w-full max-w-7xl mx-auto">
          {/* Left Content */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            {/* Logo */}
            <div className="mb-6 flex items-center justify-center gap-3 lg:justify-start">
              <Icons.BrandLogo />
              <div className="text-left">
                <span className="block text-xl font-bold tracking-tight text-white sm:text-2xl">SkillShot</span>
                <span className="block text-xs font-medium uppercase tracking-wider text-[#5FD3A6]">
                  Skilled Professionals · AI Product
                </span>
              </div>
            </div>

            {/* Headline */}
            <h1 className="mb-4 text-3xl font-bold leading-tight text-white md:mb-6 md:text-4xl lg:text-5xl xl:text-6xl">
              AI-Powered Digital Identity
              <span className="block bg-gradient-to-r from-[#5FD3A6] to-[#2FBF8F] bg-clip-text text-transparent">
                for Skilled Workers
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-base md:text-lg text-gray-400 mb-6 md:mb-8 max-w-xl">
              Turn Skills into Opportunities Instantly. SkillShot is an AI-powered platform that helps gig workers like plumbers, electricians, and technicians create digital visiting cards, showcase their work, and get discovered by customers nearby.
            </p>

            {/* Key Features */}
            <div className="space-y-3 mb-8 flex flex-col items-center lg:items-start">
              {features.map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-white/80">{feature.icon}</div>
                  <span className="text-lg text-gray-300">{feature.label}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("openAIChat"));
                  }
                }}
                className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white text-[#0B0B0C] rounded-xl font-semibold hover:bg-white/90 transition-colors"
              >
                Build Your AI System
              </button>
              <a
                href={SKILLSHOT_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white/10 text-white rounded-xl font-semibold border border-white/20 hover:bg-white/20 transition-colors"
              >
                Visit Site
              </a>
            </div>
          </div>

          {/* Right Content - Phone Mockup */}
          <div className="relative flex justify-center items-center w-full order-first lg:order-last lg:w-1/2">
            <div className="relative">
            {/* Phone Frame */}
            <SkillShotPhone />

            {/* Floating Elements: always outside the phone. Beside it where there is
                room (sm-md and xl+), in a row under it otherwise (phones, lg). */}
            <div className="mt-6 flex justify-center gap-3 sm:contents lg:mt-6 lg:flex xl:contents">
              <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:right-full sm:bottom-32 sm:mr-4 lg:static lg:mr-0 xl:absolute xl:right-full xl:bottom-32 xl:mr-3">
                  <div className="text-2xl mb-1 text-white/80"><Icons.TrendingUp className="" /></div>
                  <div className="text-xs text-white font-medium">Local Discovery</div>
                  <div className="text-[10px] text-white/50">+156% Visibility</div>
              </div>
              <div className="w-36 rounded-2xl border border-white/20 bg-white/[0.12] p-3 shadow-lg shadow-black/40 backdrop-blur md:p-4 sm:absolute sm:left-full sm:top-20 sm:ml-4 lg:static lg:ml-0 xl:absolute xl:left-full xl:top-20 xl:ml-3">
                  <div className="text-2xl mb-1 text-white/80"><Icons.Sparkles className="" /></div>
                  <div className="text-xs text-white font-medium">AI-Powered</div>
                  <div className="text-[10px] text-white/50">Digital Identity</div>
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
export function SkillShotPhone({ className = "w-64 md:w-72 h-[500px] md:h-[580px]" }: { className?: string }) {
  return (
    <div className={`relative ${className} bg-black rounded-[3rem] p-3 shadow-2xl shadow-black/50`}>
      {/* Phone Screen */}
      <div className="relative w-full h-full bg-[#F4F7FA] rounded-[2.5rem] overflow-hidden">
        {/* Status Bar */}
        <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
          <span className="text-[10px] text-gray-600">9:41</span>
          <div className="flex items-center gap-1">
            <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
            <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
            <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          </div>
        </div>

        {/* App Content - Digital Card Preview */}
        <div className="pt-12 px-4">
          {/* Greeting */}
          <div className="mb-4">
            <div className="text-gray-800 text-sm">Hi, John 👋</div>
            <div className="text-gray-500 text-xs">Your digital card is ready</div>
          </div>

          {/* Digital Card */}
          <div className="bg-white rounded-3xl p-4 md:p-5 shadow-lg mb-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-[#5FD3A6] to-[#2FBF8F] rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">JD</span>
              </div>
              <div>
                <div className="text-gray-800 font-semibold">John Doe</div>
                <div className="text-gray-500 text-xs">Plumber</div>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-yellow-500 text-xs">★ 4.9</span>
                  <span className="text-gray-400 text-[10px]">(128 reviews)</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#5FD3A6] rounded-full" />
                <span className="text-gray-600 text-xs">Emergency Repairs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#5FD3A6] rounded-full" />
                <span className="text-gray-600 text-xs">Installation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#5FD3A6] rounded-full" />
                <span className="text-gray-600 text-xs">Maintenance</span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-[10px]">New York, NY</span>
                <span className="text-[#5FD3A6] text-xs font-medium">Available</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded-2xl p-3 text-center shadow-sm">
              <div className="w-8 h-8 bg-[#5FD3A6]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Icons.Share className="w-4 h-4 text-[#5FD3A6]" />
              </div>
              <span className="text-gray-600 text-[10px]">Share</span>
            </div>
            <div className="bg-white rounded-2xl p-3 text-center shadow-sm">
              <div className="w-8 h-8 bg-[#AFCBE3]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Icons.Search className="w-4 h-4 text-[#AFCBE3]" />
              </div>
              <span className="text-gray-600 text-[10px]">Discover</span>
            </div>
            <div className="bg-white rounded-2xl p-3 text-center shadow-sm">
              <div className="w-8 h-8 bg-[#5FD3A6]/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <Icons.Chart className="w-4 h-4 text-[#5FD3A6]" />
              </div>
              <span className="text-gray-600 text-[10px]">Analytics</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-white/90 backdrop-blur border-t border-gray-100 flex items-center justify-around px-4">
          <div className="flex flex-col items-center gap-1 text-[#5FD3A6]">
            <Icons.Home className="w-5 h-5" />
            <span className="text-[10px]">Home</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <Icons.Search className="w-5 h-5" />
            <span className="text-[10px]">Discover</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <Icons.Card className="w-5 h-5" />
            <span className="text-[10px]">Card</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <Icons.Chart className="w-5 h-5" />
            <span className="text-[10px]">Analytics</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <Icons.User className="w-5 h-5" />
            <span className="text-[10px]">Profile</span>
          </div>
        </div>

        {/* Phone Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
      </div>
    </div>
  );
}
