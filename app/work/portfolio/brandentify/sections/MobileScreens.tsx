"use client";

import { useState } from "react";

const Icons = {
  User: ({ className = "" }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  Sparkles: ({ className = "" }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 3l2.5 5 5.5 1-4 4 1 5.5-5-2.5-5 2.5 1-5.5-4-4 5.5-1L12 3z" />
    </svg>
  ),
  TrendingUp: ({ className = "" }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Network: ({ className = "" }: { className?: string }) => (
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
  Brain: ({ className = "" }: { className?: string }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
      <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
    </svg>
  ),
  Home: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  Heart: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Search: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Message: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Account: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-8 8-8s8 3.6 8 8" />
    </svg>
  ),
  ChevronLeft: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="15 18 9 12 15 6" />
    </svg>
  ),
  ChevronRight: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="9 18 15 12 9 6" />
    </svg>
  ),
  Check: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Calendar: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  BarChart: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  ),
  Layers: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  ),
  Globe: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  ),
  Zap: ({ className = "" }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
};

interface MobileScreensProps {
  screenType: string;
  screenContent?: {
    uiElements: string[];
  };
}

export default function MobileScreens({ screenType, screenContent }: MobileScreensProps) {
  const renderScreen = () => {
    switch (screenType) {
      case "static-profile":
        return <StaticProfileScreen />;
      case "profile-transform":
        return <ProfileTransformScreen />;
      case "dashboard":
        return <DashboardScreen />;
      case "identity-system":
        return <IdentitySystemScreen />;
      case "content-engine":
        return <ContentEngineScreen />;
      case "smart-networking":
        return <SmartNetworkingScreen />;
      case "growth-analytics":
        return <GrowthAnalyticsScreen />;
      case "architecture":
        return <ArchitectureScreen />;
      case "use-cases":
        return <UseCasesScreen />;
      case "differentiation":
        return <DifferentiationScreen />;
      case "results":
        return <ResultsScreen />;
      default:
        return <ProfileScreen />;
    }
  };

  return (
    <div className="relative w-72 h-[580px] bg-black rounded-[3rem] p-3 shadow-2xl">
      <div className="relative w-full h-full bg-gradient-to-br from-[#1A1A2E] to-[#16213E] rounded-[2.5rem] overflow-hidden">
        {renderScreen()}
      </div>
    </div>
  );
}

// Screen Components
function ProfileScreen() {
  const [activeTab, setActiveTab] = useState("posts");

  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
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

        <div className="bg-white/5 rounded-xl p-4 mb-4 cursor-pointer hover:bg-white/10 transition-all duration-200">
          <div className="flex justify-between items-start mb-2">
            <div className="text-white/60 text-xs">AI-Generated Bio</div>
            <div className="text-purple-400 text-[10px]">Edit</div>
          </div>
          <div className="text-white text-sm leading-relaxed">
            Passionate product designer crafting digital experiences that matter.
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white/5 rounded-lg p-3 text-center cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-105">
            <div className="text-white font-bold text-lg">12.5K</div>
            <div className="text-white/40 text-[10px]">Followers</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-105">
            <div className="text-white font-bold text-lg">8.2K</div>
            <div className="text-white/40 text-[10px]">Connections</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-105">
            <div className="text-white font-bold text-lg">45</div>
            <div className="text-white/40 text-[10px]">Posts</div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Home />
          <span className="text-[10px]">Home</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
          <span className="text-[10px]">Search</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
          <span className="text-[10px]">Network</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
          <span className="text-[10px]">Messages</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
          <span className="text-[10px]">Profile</span>
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function StaticProfileScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-4 mb-6 opacity-50">
          <div className="w-16 h-16 rounded-full overflow-hidden">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="John Doe" className="w-full h-full object-cover grayscale" />
          </div>
          <div>
            <div className="text-white/40 font-semibold text-lg">John Doe</div>
            <div className="text-white/30 text-sm">Product Designer</div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-4 opacity-50">
          <div className="text-white/30 text-xs mb-2">Bio</div>
          <div className="text-white/30 text-sm leading-relaxed">
            [No bio added]
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="bg-white/5 rounded-lg p-3 text-center opacity-50">
            <div className="text-white/40 font-bold text-lg">245</div>
            <div className="text-white/30 text-[10px]">Views</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center opacity-50">
            <div className="text-white/40 font-bold text-lg">12</div>
            <div className="text-white/30 text-[10px]">Connections</div>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center opacity-50">
            <div className="text-white/40 font-bold text-lg">0</div>
            <div className="text-white/30 text-[10px]">Posts</div>
          </div>
        </div>

        <div className="text-center text-white/30 text-xs mt-8">
          Low engagement. No visibility.
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4 opacity-50">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function ProfileTransformScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="text-xs text-white/40">Before</div>
          <div className="text-xs text-green-400">After</div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full overflow-hidden relative">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="John Doe" className="w-full h-full object-cover" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              <Icons.Check className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div>
            <div className="text-white font-semibold text-lg">John Doe</div>
            <div className="text-white/60 text-sm">Product Designer</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs bg-green-500/20 text-green-300 px-2 py-0.5 rounded-full">+234%</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-white/5 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="text-white/60 text-xs">Profile Views</div>
            <div className="text-green-400 text-sm font-bold">+234%</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="text-white/60 text-xs">Connections</div>
            <div className="text-green-400 text-sm font-bold">+156%</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 flex items-center justify-between cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="text-white/60 text-xs">Engagement</div>
            <div className="text-green-400 text-sm font-bold">+89%</div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function DashboardScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center relative overflow-hidden">
            <img src="/icons/tie.png" alt="Brandentify" className="w-5 h-5 object-contain" />
          </div>
          <span className="text-lg font-bold text-white">Brandentify</span>
        </div>

        <div className="text-white/60 text-sm mb-4">Your Personal Brand Dashboard</div>

        <div className="space-y-3">
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Icons.User className="text-purple-400" />
              <span className="text-white text-sm font-medium">AI Identity System</span>
            </div>
            <div className="text-white/60 text-xs">Build your AI-powered profile</div>
          </div>

          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Icons.Sparkles className="text-blue-400" />
              <span className="text-white text-sm font-medium">Content Engine</span>
            </div>
            <div className="text-white/60 text-xs">AI content suggestions & calendar</div>
          </div>

          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Icons.Network className="text-green-400" />
              <span className="text-white text-sm font-medium">Smart Networking</span>
            </div>
            <div className="text-white/60 text-xs">AI-powered connections</div>
          </div>

          <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-xl p-4 border border-orange-500/30">
            <div className="flex items-center gap-2 mb-2">
              <Icons.TrendingUp className="text-orange-400" />
              <span className="text-white text-sm font-medium">Growth Analytics</span>
            </div>
            <div className="text-white/60 text-xs">Track your brand growth</div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function IdentitySystemScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">AI Identity</div>
            <div className="text-white/50 text-xs">Build your brand</div>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full overflow-hidden">
            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face" alt="John Doe" className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <div className="text-white font-semibold">John Doe</div>
            <div className="text-white/60 text-sm">Product Designer</div>
            <div className="mt-2 flex items-center gap-2">
              <div className="flex-1 bg-white/10 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full w-[92%]" />
              </div>
              <span className="text-xs text-purple-400 font-bold">92</span>
            </div>
            <div className="text-white/40 text-[10px]">Brand Score</div>
          </div>
        </div>

        <div className="mb-4">
          <div className="text-white/60 text-xs mb-2">AI-Generated Bio</div>
          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200">
            <div className="text-white text-sm leading-relaxed">
              Passionate product designer crafting digital experiences that matter. Building the future of design, one pixel at a time.
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Icons.Sparkles className="w-3 h-3 text-purple-400" />
              <span className="text-[10px] text-purple-400">AI Generated</span>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="text-white/60 text-xs mb-2">Skills (AI Mapped)</div>
          <div className="flex flex-wrap gap-2">
            {["UI/UX Design", "Product Strategy", "Figma", "Prototyping", "Design Systems", "User Research"].map((skill, i) => (
              <span key={i} className="text-xs bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function ContentEngineScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Content Engine</div>
            <div className="text-white/50 text-xs">AI-powered content</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Icons.Sparkles className="text-blue-400" />
            <span className="text-white text-sm font-medium">AI Writing Assistant</span>
          </div>
          <div className="text-white/60 text-xs">Generate content aligned with your brand</div>
        </div>

        <div className="mb-4">
          <div className="text-white/60 text-xs mb-2">Suggested Posts</div>
          <div className="space-y-2">
            <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
              <div className="text-white text-xs mb-2">"The future of design is AI-powered..."</div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-blue-400">92% Match</span>
                <Icons.ChevronRight className="w-4 h-4 text-white/40" />
              </div>
            </div>
            <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
              <div className="text-white text-xs mb-2">"How I built my personal brand..."</div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-blue-400">88% Match</span>
                <Icons.ChevronRight className="w-4 h-4 text-white/40" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="text-white/60 text-xs mb-2">Content Calendar</div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
              <div key={i} className="flex-shrink-0 w-10 h-12 bg-white/5 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[10px] text-white/40">{day}</span>
                <div className={`w-2 h-2 rounded-full mt-1 ${i === 2 ? 'bg-blue-400' : 'bg-white/20'}`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function SmartNetworkingScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Smart Networking</div>
            <div className="text-white/50 text-xs">AI-powered connections</div>
          </div>
        </div>

        <div className="mb-4">
          <div className="text-white/60 text-xs mb-2">Suggested Connections</div>
          <div className="space-y-3">
            <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face" alt="Sarah Miller" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">Sarah Miller</div>
                  <div className="text-white/40 text-xs">Product Manager at Google</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full">95% Match</span>
                </div>
                <Icons.ChevronRight className="w-4 h-4 text-white/40" />
              </div>
              <div className="mt-2 text-white/40 text-[10px]">Why: Shared industry, complementary skills</div>
            </div>

            <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&crop=face" alt="Alex Kim" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <div className="text-white text-sm font-medium">Alex Kim</div>
                  <div className="text-white/40 text-xs">Design Lead at Apple</div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full">88% Match</span>
                </div>
                <Icons.ChevronRight className="w-4 h-4 text-white/40" />
              </div>
              <div className="mt-2 text-white/40 text-[10px]">Why: Design background, similar goals</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function GrowthAnalyticsScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Growth Analytics</div>
            <div className="text-white/50 text-xs">Track your influence</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-xl p-4 border border-orange-500/30 mb-4">
          <div className="text-white/60 text-xs mb-1">Total Brand Score</div>
          <div className="text-white text-3xl font-bold">92</div>
          <div className="flex items-center gap-1 mt-1">
            <Icons.TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-green-400 text-xs">+23% this month</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="text-white/60 text-xs mb-1">Profile Views</div>
            <div className="text-white text-xl font-bold">12.5K</div>
            <div className="text-green-400 text-[10px]">+234%</div>
          </div>
          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="text-white/60 text-xs mb-1">Engagement</div>
            <div className="text-white text-xl font-bold">8.2K</div>
            <div className="text-green-400 text-[10px]">+156%</div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-4 mb-4">
          <div className="text-white/60 text-xs mb-2">Growth Trend</div>
          <div className="flex items-end gap-2 h-24">
            {[40, 55, 45, 70, 60, 85, 92].map((height, i) => (
              <div
                key={i}
                className="flex-1 bg-gradient-to-t from-orange-500 to-amber-500 rounded-t"
                style={{ height: `${height}%` }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] text-white/40">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white cursor-pointer hover:scale-110 transition-transform duration-200">
          <Icons.TrendingUp />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function ArchitectureScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">AI Architecture</div>
            <div className="text-white/50 text-xs">System layers</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <Icons.Brain className="text-purple-400" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">AI Identity Engine</div>
                <div className="text-white/40 text-[10px]">Profile & bio generation</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                <Icons.Sparkles className="text-blue-400" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Content Intelligence</div>
                <div className="text-white/40 text-[10px]">Content suggestions & calendar</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                <Icons.Network className="text-green-400" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Networking Algorithm</div>
                <div className="text-white/40 text-[10px]">Smart connection matching</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-xl p-4 border border-orange-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
                <Icons.TrendingUp className="text-orange-400" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Growth Analytics Engine</div>
                <div className="text-white/40 text-[10px]">Brand tracking & insights</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function UseCasesScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Use Cases</div>
            <div className="text-white/50 text-xs">Who uses Brandentify</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-white/5 rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <Icons.Sparkles className="text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Creators</div>
                <div className="text-white/40 text-[10px]">Building authority</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Globe className="w-3 h-3 text-white/40" />
              <span className="text-[10px] text-white/40">United States, United Kingdom</span>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                <Icons.Zap className="text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Freelancers</div>
                <div className="text-white/40 text-[10px]">Building brand</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Globe className="w-3 h-3 text-white/40" />
              <span className="text-[10px] text-white/40">India, Singapore</span>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                <Icons.TrendingUp className="text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Founders</div>
                <div className="text-white/40 text-[10px]">Building presence</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Globe className="w-3 h-3 text-white/40" />
              <span className="text-[10px] text-white/40">United States, UAE</span>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-4 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center">
                <Icons.User className="text-white" />
              </div>
              <div>
                <div className="text-white text-sm font-medium">Professionals</div>
                <div className="text-white/40 text-[10px]">Career growth</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Icons.Globe className="w-3 h-3 text-white/40" />
              <span className="text-[10px] text-white/40">United Kingdom, United States</span>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function DifferentiationScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Why Brandentify</div>
            <div className="text-white/50 text-xs">Key differences</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-white/40 text-[10px] mb-1">Traditional</div>
                <div className="text-white/60 text-xs">Static profiles</div>
              </div>
              <div>
                <div className="text-purple-400 text-[10px] mb-1">Brandentify</div>
                <div className="text-white text-xs font-medium">AI-powered identity</div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-white/40 text-[10px] mb-1">Traditional</div>
                <div className="text-white/60 text-xs">Manual growth</div>
              </div>
              <div>
                <div className="text-purple-400 text-[10px] mb-1">Brandentify</div>
                <div className="text-white text-xs font-medium">AI-powered growth</div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-white/40 text-[10px] mb-1">Traditional</div>
                <div className="text-white/60 text-xs">Random networking</div>
              </div>
              <div>
                <div className="text-purple-400 text-[10px] mb-1">Brandentify</div>
                <div className="text-white text-xs font-medium">Smart networking</div>
              </div>
            </div>
          </div>

          <div className="bg-white/5 rounded-xl p-3 cursor-pointer hover:bg-white/10 transition-all duration-200 hover:scale-[1.02]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-white/40 text-[10px] mb-1">Traditional</div>
                <div className="text-white/60 text-xs">No insights</div>
              </div>
              <div>
                <div className="text-purple-400 text-[10px] mb-1">Brandentify</div>
                <div className="text-white text-xs font-medium">Real-time analytics</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}

function ResultsScreen() {
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2">
        <span className="text-[10px] text-white/60">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/40 rounded-sm" />
          <div className="w-3 h-1.5 bg-white/60 rounded-sm" />
        </div>
      </div>

      <div className="pt-10 px-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <Icons.ChevronLeft />
          </div>
          <div>
            <div className="text-white font-bold text-lg">Results</div>
            <div className="text-white/50 text-xs">What this changes</div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-xl p-4 border border-green-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <Icons.TrendingUp className="text-green-400" />
              <div>
                <div className="text-white text-xl font-bold">+234%</div>
                <div className="text-white/60 text-xs">Increased visibility</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-4 border border-blue-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <Icons.Zap className="text-blue-400" />
              <div>
                <div className="text-white text-xl font-bold">3x Faster</div>
                <div className="text-white/60 text-xs">Opportunity access</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl p-4 border border-purple-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <Icons.Sparkles className="text-purple-400" />
              <div>
                <div className="text-white text-xl font-bold">Stronger</div>
                <div className="text-white/60 text-xs">Personal positioning</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/20 rounded-xl p-4 border border-orange-500/30 cursor-pointer hover:scale-[1.02] transition-all duration-200">
            <div className="flex items-center gap-3">
              <Icons.Network className="text-orange-400" />
              <div>
                <div className="text-white text-xl font-bold">Scalable</div>
                <div className="text-white/60 text-xs">Personal brand</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#0B0B0C]/90 backdrop-blur border-t border-white/10 flex items-center justify-around px-4">
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Home />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Search />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Network />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Message />
        </div>
        <div className="flex flex-col items-center gap-1 text-white/60 cursor-pointer hover:text-white hover:scale-110 transition-all duration-200">
          <Icons.Account />
        </div>
      </div>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-black rounded-b-xl" />
    </>
  );
}
