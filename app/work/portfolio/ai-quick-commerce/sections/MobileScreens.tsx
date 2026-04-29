"use client";

import React, { useState } from "react";

// Custom Icon Components matching the app theme
const Icons = {
  // Navigation
  Home: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
    </svg>
  ),
  Shop: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
    </svg>
  ),
  Account: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  ),

  // Actions
  Search: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
  Cart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  ),
  Add: () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 4v16m8-8H4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
    </svg>
  ),
  ChevronRight: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ChevronLeft: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Status
  Check: () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
  ),
  ArrowRight: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M13 7l5 5m0 0l-5 5m5-5H6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Communication
  Phone: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Message: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Location
  Location: () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
  ),

  // Security
  Lock: () => (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
    </svg>
  ),

  // Performance
  Lightning: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Menu
  Menu: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Close
  Close: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // AI/Tech
  Brain: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Delivery
  Truck: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0zm-7-2h7M5 17H4m-1-4V5a2 2 0 012-2h14a2 2 0 012 2v10H4m-1 0h14" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Analytics
  Chart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Settings
  Settings: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Grid
  Grid: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),

  // Payment Icons
  ApplePay: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
    </svg>
  ),
  Card: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z" />
    </svg>
  ),
  UPI: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M17 1.01L7 1c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-1.99-2-1.99zM17 19H7V5h10v14z" />
    </svg>
  ),

  // Additional Icons
  Box: () => (
    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 6h-2.18c.11-.31.18-.65.18-1 0-1.66-1.34-3-3-3-1.05 0-1.96.54-2.5 1.35l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z" />
    </svg>
  ),
  Heart: () => (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  ),
};

// Animation utilities
const animations = {
  tap: "active:scale-95 transition-transform duration-150 ease-out",
  card: "active:scale-[1.02] transition-all duration-200 ease-out",
  slideUp: "animate-slide-up",
  fadeIn: "animate-fade-in",
  shimmer: "animate-shimmer",
};

// Touch Indicator Component - Minimal always-visible ring at interaction points
function TouchIndicator() {
  return (
    <div className="absolute -top-1 -right-1 w-2 h-2">
      <div className="w-2 h-2 rounded-full border border-white/30 animate-pulse" />
    </div>
  );
}

// Bottom sheet component with drag support
function BottomSheet({ children, expanded }: { children: React.ReactNode; expanded?: boolean }) {
  const [isExpanded, setIsExpanded] = useState(expanded || false);
  
  return (
    <div 
      className={`absolute bottom-0 left-0 right-0 bg-[#0A0A0B]/95 backdrop-blur-xl rounded-t-3xl border-t border-white/10 transition-transform duration-300 ease-out ${isExpanded ? 'translate-y-0' : 'translate-y-[20%]'}`}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      {/* Drag Handle */}
      <div className="flex justify-center py-3">
        <div className="w-12 h-1 bg-white/20 rounded-full" />
      </div>
      {children}
    </div>
  );
}

// Floating card component
function FloatingCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white/5 rounded-2xl p-4 border border-white/5 shadow-xl shadow-black/20 ${animations.card} cursor-pointer ${className}`}>
      {children}
    </div>
  );
}

// Interactive button with tap feedback
function InteractiveButton({ children, onClick, className = "" }: { children: React.ReactNode; onClick?: () => void; className?: string }) {
  return (
    <button
      className={`${animations.tap} cursor-pointer ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

interface MobileScreenProps {
  screenType: string;
  isActive: boolean;
}

export default function MobileScreens({ screenType, isActive }: MobileScreenProps) {
  const screens: Record<string, React.ReactNode> = {
    problem: <ProblemScreen />,
    vision: <VisionScreen />,
    personalization: <PersonalizationScreen />,
    inventory: <InventoryScreen />,
    ordering: <OrderingScreen />,
    delivery: <DeliveryScreen />,
    vendor: <VendorScreen />,
    payments: <PaymentsScreen />,
    analytics: <AnalyticsScreen />,
    architecture: <ArchitectureScreen />,
    scalability: <ScalabilityScreen />,
    results: <ResultsScreen />,
  };

  return screens[screenType] || <div>Screen not found</div>;
}

// Screen 1: Problem Screen - Poor UX ecommerce
function ProblemScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5">
        <div className="text-base font-semibold text-white">Home</div>
      </div>

      {/* Error Toast */}
      <div className="mx-4 mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
        <div className="text-sm text-red-400 font-medium">Error loading products</div>
        <div className="text-xs text-red-400/70 mt-1">Please try again</div>
      </div>

      {/* Product List */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white/5 rounded-xl p-3 border border-white/5">
              {/* Skeleton Image */}
              <div className="w-full h-24 bg-white/5 rounded-lg animate-pulse mb-3" />
              {/* Skeleton Title */}
              <div className="w-20 h-3 bg-white/5 rounded animate-pulse mb-2" />
              {/* Skeleton Price */}
              <div className="w-12 h-3 bg-white/5 rounded animate-pulse mb-3" />
              {/* Out of Stock Badge */}
              <div className="px-2 py-1 bg-red-500/10 text-red-400 text-xs rounded-md inline-block">
                Out of Stock
              </div>
              {/* Disabled Button */}
              <div className="w-full mt-2 py-2 bg-white/5 text-white/30 text-xs rounded-lg text-center">
                Add to Cart
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Loading Indicator */}
      <div className="p-4 flex justify-center">
        <div className="w-6 h-6 border-2 border-white/10 border-t-white/30 rounded-full animate-spin" />
      </div>
    </div>
  );
}

// Screen 2: Vision Screen - Mobile-first ecommerce home with interactions
function VisionScreen() {
  const [cartCount, setCartCount] = useState(3);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  const addToCart = () => {
    setCartCount(prev => prev + 1);
  };

  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col relative">
      {/* Background Layer - Subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Top Bar - Logo + Location + Search */}
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-5 h-5 bg-white rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-black rounded-full" />
            </div>
            <div className="text-sm font-bold text-white tracking-tight">RapidRoute</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-white/50 text-xs flex items-center gap-1">
              <span>New York, NY</span>
              <svg className="w-2 h-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
            <div className={`flex-1 px-3 py-2 bg-white/5 rounded-xl flex items-center ${animations.card}`}>
              <span className="text-xs text-white/40">Search...</span>
            </div>
          </div>
        </div>

        {/* Horizontal Category - No scroll, drag to move */}
        <div className="px-3 pb-2">
          <div className="flex gap-2">
            {["All", "Electronics", "Fashion", "Home"].map((cat, i) => (
              <InteractiveButton
                key={i}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all duration-200 ${
                  selectedCategory === i ? "bg-white text-black scale-105" : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
                onClick={() => setSelectedCategory(i)}
              >
                {cat}
              </InteractiveButton>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-20">
          {/* Hero Product Card - Tap for detail */}
          <div className="px-3 mb-3">
            <FloatingCard className="bg-gradient-to-br from-white/10 to-white/5 overflow-hidden p-4">
              <div className="flex flex-col gap-3">
                <img
                  src="https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=300&h=300&fit=crop"
                  alt="Featured"
                  className="w-full h-40 object-cover rounded-2xl"
                />
                <div>
                  <div className="text-xs text-white/50 mb-1">Featured</div>
                  <div className="text-sm font-semibold text-white mb-1">Wireless Earbuds Pro</div>
                  <div className="text-lg font-bold text-white mb-2">$79.99</div>
                  <div className="relative">
                    <TouchIndicator />
                    <InteractiveButton
                      onClick={addToCart}
                      className="w-full py-2.5 bg-white text-black rounded-xl text-sm font-semibold"
                    >
                      Quick Add
                    </InteractiveButton>
                  </div>
                </div>
              </div>
            </FloatingCard>
          </div>

          {/* Personalized Feed Section */}
          <div className="px-3">
            <div className="text-sm font-semibold text-white mb-2">For You</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { name: "Smart Watch Series 5", price: "$199.99", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop" },
                { name: "Gaming Mouse", price: "$49.99", image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&h=300&fit=crop" },
                { name: "Bluetooth Speaker", price: "$59.99", image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop" },
              ].map((product, i) => (
                <FloatingCard key={i} className="p-2 flex flex-col gap-2 overflow-hidden">
                  <img src={product.image} alt={product.name} className="w-full h-24 object-cover rounded-xl" />
                  <div className="flex flex-col gap-1">
                    <div className="text-xs text-white font-medium leading-tight">{product.name}</div>
                    <div className="text-xs text-white font-semibold">{product.price}</div>
                    <div className="relative">
                      <TouchIndicator />
                      <InteractiveButton
                        onClick={addToCart}
                        className="w-full py-1.5 bg-white text-black rounded-lg text-xs font-semibold"
                      >
                        Add
                      </InteractiveButton>
                    </div>
                  </div>
                </FloatingCard>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Layer - Bottom Navigation */}
        <div className="absolute bottom-0 left-0 right-0 bg-[#0A0A0B]/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 z-20">
          <div className="flex justify-between items-center">
            <div className="flex flex-col items-center gap-1 cursor-pointer">
              <div className="text-white"><Icons.Home /></div>
              <span className="text-xs text-white">Home</span>
            </div>
            <div className="flex flex-col items-center gap-1 cursor-pointer">
              <div className="text-white/60"><Icons.Heart /></div>
              <span className="text-xs text-white/60">Favourite</span>
            </div>
            <div className="flex flex-col items-center gap-1 relative cursor-pointer">
              <div className="text-white/60 relative">
                <Icons.Cart />
                {cartCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-white text-black text-[10px] rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </div>
                )}
              </div>
              <span className="text-xs text-white/60">Cart</span>
            </div>
            <div className="flex flex-col items-center gap-1 cursor-pointer">
              <div className="text-white/60"><Icons.Account /></div>
              <span className="text-xs text-white/60">Account</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Screen 3: Personalization Screen - Bottom sheet with interactions
function PersonalizationScreen() {
  const [isSheetExpanded, setIsSheetExpanded] = useState(false);

  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col relative">
      {/* Background Layer - Blurred Product Feed */}
      <div className="absolute inset-0 blur-sm opacity-30">
        {/* Logo at top */}
        <div className="p-4 pb-8">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-white/20 rounded-lg flex items-center justify-center">
              <div className="w-3 h-3 bg-white/40 rounded-full" />
            </div>
            <div className="text-xl font-bold text-white/20 tracking-tight">RapidRoute</div>
          </div>
        </div>
        <div className="p-4 space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white/5 rounded-2xl h-24" />
          ))}
        </div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 h-full flex flex-col justify-end">
        {/* Floating Bottom Sheet with drag support */}
        <BottomSheet expanded={isSheetExpanded}>
          {/* Sheet Content */}
          <div className="px-4 pb-8">
            <div className="mb-3">
              <div className="text-sm font-semibold text-white mb-1">AI Recommendations</div>
              <div className="flex items-center gap-1 text-green-400 text-xs">
                <div className="text-green-400"><Icons.Check /></div>
                <span>Personalized</span>
              </div>
            </div>

            {/* Category Suggestions - One line only */}
            <div className="mb-4">
              <div className="text-xs text-white/50 mb-2">Explore these categories</div>
              <div className="flex gap-2">
                {["Electronics", "Audio", "Accessories", "Smart Home"].map((cat, i) => (
                  <InteractiveButton
                    key={i}
                    className="px-3 py-1.5 bg-white/5 text-white/70 text-xs rounded-full hover:bg-white/10 transition-colors"
                  >
                    {cat}
                  </InteractiveButton>
                ))}
              </div>
            </div>

            {/* Recommended Products */}
            <div className="space-y-3">
              {[
                { name: "Premium Headphones", price: "$149.99", match: "98%", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&h=300&fit=crop" },
                { name: "Wireless Charger", price: "$39.99", match: "95%", image: "https://images.unsplash.com/photo-1591815302525-756a9bcc3425?w=300&h=300&fit=crop" },
                { name: "Phone Case", price: "$24.99", match: "92%", image: "https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=300&h=300&fit=crop" },
              ].map((product, i) => (
                <FloatingCard key={i} className="p-3 flex gap-3 overflow-hidden">
                  <img src={product.image} alt={product.name} className="w-16 h-16 object-cover rounded-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white font-medium mb-1 truncate">{product.name}</div>
                    <div className="text-xs text-white font-semibold mb-2">{product.price}</div>
                    <div className="flex items-center gap-2">
                      <div className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-md">
                        {product.match} match
                      </div>
                      <div className="text-xs text-white/40">AI-picked</div>
                    </div>
                  </div>
                </FloatingCard>
              ))}
            </div>
          </div>
        </BottomSheet>
      </div>
    </div>
  );
}

// Screen 4: Inventory Screen - Segmented sections with swipe actions
function InventoryScreen() {
  const [selectedFilter, setSelectedFilter] = useState(0);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col relative">
      {/* Background Layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Header */}
        <div className="px-4 pt-4 pb-3 flex items-center gap-3">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center cursor-pointer">
            <div className="text-white"><Icons.ChevronLeft /></div>
          </div>
          <div>
            <div className="text-2xl font-bold text-white mb-1">Inventory</div>
            <div className="text-sm text-white/50">Stock levels</div>
          </div>
        </div>

        {/* Sticky Filter - Interactive */}
        <div className="px-4 pb-3">
          <div className="flex gap-2">
            {["All", "Low Stock", "Critical"].map((filter, i) => (
              <InteractiveButton
                key={i}
                className={`px-4 py-2 rounded-full text-sm transition-all duration-200 ${
                  selectedFilter === i ? "bg-white text-black scale-105" : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
                onClick={() => setSelectedFilter(i)}
              >
                {filter}
              </InteractiveButton>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto pb-24">
          {/* In Stock Section */}
          <div className="px-4 mb-4">
            <div className="text-xs text-white/50 mb-2 uppercase tracking-wider">In Stock</div>
            <div className="space-y-2">
              {[
                { name: "Wireless Earbuds", units: 24, vendor: "TechCorp" },
                { name: "Smart Watch", units: 156, vendor: "WatchCo" },
              ].map((product, i) => (
                <FloatingCard key={i} className="p-3 flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-400 rounded-full flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm text-white">{product.name}</div>
                    <div className="text-xs text-white/40">{product.vendor}</div>
                  </div>
                  <div className="text-sm text-white/50">{product.units}</div>
                </FloatingCard>
              ))}
            </div>
          </div>

          {/* Low Stock Section */}
          <div className="px-4 mb-4">
            <div className="text-xs text-white/50 mb-2 uppercase tracking-wider">Low Stock</div>
            <div className="space-y-2">
              {[
                { name: "Laptop Stand", units: 5, vendor: "DeskPro" },
              ].map((product, i) => (
                <FloatingCard key={i} className="p-3 flex items-center gap-3">
                  <div className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-sm text-white">{product.name}</div>
                    <div className="text-xs text-white/40">{product.vendor}</div>
                  </div>
                  <div className="text-sm text-white/50">{product.units}</div>
                </FloatingCard>
              ))}
            </div>
          </div>

          {/* Critical Section */}
          <div className="px-4">
            <div className="text-xs text-white/50 mb-2 uppercase tracking-wider">Critical</div>
            <div className="space-y-2">
              {[
                { name: "USB-C Hub", units: 0, vendor: "ConnectX" },
              ].map((product, i) => (
                <FloatingCard key={i} className="p-3 flex items-center gap-3 border-red-500/20">
                  <div className="w-2 h-2 bg-red-400 rounded-full flex-shrink-0 animate-pulse" />
                  <div className="flex-1">
                    <div className="text-sm text-white">{product.name}</div>
                    <div className="text-xs text-white/40">{product.vendor}</div>
                  </div>
                  <div className="text-sm text-white/50">{product.units}</div>
                </FloatingCard>
              ))}
            </div>
          </div>
        </div>

        {/* Floating Alert Chip */}
        <div className="absolute bottom-4 left-4 right-4 z-20">
          <div className="bg-amber-500 border border-amber-500 rounded-2xl px-4 py-3 flex items-center gap-3">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-sm text-black font-medium">5 items need restock</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Screen 5: Ordering Screen - Draggable bottom sheet checkout
function OrderingScreen() {
  const [isSheetExpanded, setIsSheetExpanded] = useState(true);

  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col relative">
      {/* Background Layer - Cart View */}
      <div className="absolute inset-0 bg-[#0A0A0B]">
        <div className="p-4 pt-8">
          <div className="text-2xl font-bold text-white mb-4">Your Cart</div>
          <div className="space-y-3">
            {[
              { name: "Wireless Earbuds", qty: 1, price: "$79.99", image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=300&h=300&fit=crop" },
              { name: "Smart Watch", qty: 1, price: "$199.99", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&h=300&fit=crop" },
              { name: "USB-C Hub", qty: 1, price: "$39.99", image: "https://images.unsplash.com/photo-1625948515291-696130d10856?w=300&h=300&fit=crop" },
            ].map((item, i) => (
              <FloatingCard key={i} className="p-3 flex gap-3">
                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl" />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="text-sm text-white font-medium">{item.name}</div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white font-semibold">{item.price}</span>
                    <span className="text-xs text-white/50">Qty: {item.qty}</span>
                  </div>
                </div>
              </FloatingCard>
            ))}
          </div>
        </div>
      </div>

      {/* Content Layer */}
      <div className="relative z-10 h-full flex flex-col justify-end">
        {/* Draggable Bottom Sheet - Checkout */}
        <BottomSheet expanded={isSheetExpanded}>
          {/* Sheet Content */}
          <div className="px-4 pb-8">
            <div className="flex items-center justify-between mb-4">
              <div className="text-lg font-semibold text-white">Checkout</div>
              <div className="text-xl font-bold text-white">$319.97</div>
            </div>

            {/* Delivery ETA */}
            <FloatingCard className="p-4 mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <div className="text-green-400"><Icons.Lightning /></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">Express Delivery</div>
                  <div className="text-xs text-white/50">Arrives in 15-20 min</div>
                </div>
              </div>
            </FloatingCard>

            {/* Address */}
            <FloatingCard className="p-4 mb-3">
              <div className="flex items-center gap-3">
                <div className="text-white/60"><Icons.Location /></div>
                <div className="flex-1">
                  <div className="text-sm text-white">123 Main Street</div>
                  <div className="text-xs text-white/50">New York, NY 10001</div>
                </div>
              </div>
            </FloatingCard>

            {/* Payment Method */}
            <FloatingCard className="p-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="text-white/80"><Icons.Card /></div>
                <div className="flex-1">
                  <div className="text-sm text-white">Visa •••• 4242</div>
                </div>
              </div>
            </FloatingCard>

            {/* Place Order Button */}
            <InteractiveButton className="w-full py-4 bg-white text-black rounded-2xl text-base font-semibold text-center">
              Place Order
            </InteractiveButton>
          </div>
        </BottomSheet>
      </div>
    </div>
  );
}

// Screen 6: Delivery Screen - Map dominant (70%), floating bottom card, subtle motion
function DeliveryScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden relative">
      {/* Dominant Map - 70% of screen */}
      <div className="absolute inset-0 top-0 bottom-[30%]">
        <img
          src="https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?w=800&h=1200&fit=crop"
          alt="Map"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
        {/* Subtle Route Line with animation */}
        <div className="absolute top-1/3 left-1/4 w-0.5 h-40 bg-gradient-to-b from-green-500/60 to-blue-500/60 rotate-45" />
        {/* Driver Location - animated pulse */}
        <div className="absolute top-1/3 left-1/4">
          <div className="w-4 h-4 bg-green-500 rounded-full shadow-lg shadow-green-500/50 animate-pulse" />
          <div className="absolute inset-0 w-6 h-6 bg-green-500/30 rounded-full animate-ping" />
        </div>
        {/* Destination */}
        <div className="absolute bottom-1/4 right-1/3 w-4 h-4 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50" />
      </div>

      {/* Minimal Top Bar - Back Button only */}
      <div className="absolute top-4 left-4 z-10">
        <div className="w-10 h-10 bg-[#0A0A0B]/90 backdrop-blur rounded-full flex items-center justify-center">
          <div className="text-white"><Icons.ChevronLeft /></div>
        </div>
      </div>

      {/* Floating Bottom Card - 30% of screen */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#0A0A0B]/95 backdrop-blur-xl rounded-t-3xl border-t border-white/10 p-4">
        {/* ETA - Large and prominent */}
        <div className="text-center mb-4">
          <div className="text-4xl font-bold text-white mb-1">8:42 PM</div>
          <div className="text-sm text-green-400">On time • 12 min away</div>
        </div>

        {/* Driver Info - Compact */}
        <div className="flex items-center gap-3 mb-3">
          <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop" alt="Driver" className="w-12 h-12 object-cover rounded-full" />
          <div className="flex-1">
            <div className="text-sm text-white font-medium">John Smith</div>
            <div className="text-xs text-white/50">Toyota Camry</div>
          </div>
          <div className="flex gap-2">
            <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
              <div className="text-white"><Icons.Phone /></div>
            </div>
            <div className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
              <div className="text-white"><Icons.Message /></div>
            </div>
          </div>
        </div>

        {/* Status - Minimal pills */}
        <div className="flex gap-2">
          <div className="flex-1 py-2 bg-green-500/10 border border-green-500/20 rounded-xl text-center">
            <div className="text-xs text-green-400">Picked Up</div>
          </div>
          <div className="flex-1 py-2 bg-white/10 border border-white/20 rounded-xl text-center">
            <div className="text-xs text-white">On the Way</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Screen 7: Vendor Screen - Compact vertical scroll with summary strip
function VendorScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center cursor-pointer">
          <div className="text-white"><Icons.ChevronLeft /></div>
        </div>
        <div>
          <div className="text-2xl font-bold text-white mb-1">Vendors</div>
          <div className="text-sm text-white/50">Partner management</div>
        </div>
      </div>

      {/* Top Summary Strip */}
      <div className="px-4 pb-4">
        <div className="flex gap-4">
          <div className="flex-1 bg-white/5 rounded-xl p-3">
            <div className="text-xs text-white/50 mb-1">Total</div>
            <div className="text-lg font-bold text-white">24</div>
          </div>
          <div className="flex-1 bg-white/5 rounded-xl p-3">
            <div className="text-xs text-white/50 mb-1">Active</div>
            <div className="text-lg font-bold text-white">18</div>
          </div>
          <div className="flex-1 bg-white/5 rounded-xl p-3">
            <div className="text-xs text-white/50 mb-1">Avg Rating</div>
            <div className="text-lg font-bold text-white">4.7</div>
          </div>
        </div>
      </div>

      {/* Vertical Scroll Vendor List */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="space-y-3">
          {[
            { name: "TechCorp", orders: 234, rating: 4.8, performance: 92 },
            { name: "WatchCo", orders: 189, rating: 4.7, performance: 88 },
            { name: "DeskPro", orders: 156, rating: 4.5, performance: 85 },
            { name: "ConnectX", orders: 98, rating: 4.6, performance: 90 },
          ].map((vendor, i) => (
            <div key={i} className="bg-white/5 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <div className="text-sm text-white font-medium">{vendor.name}</div>
                  <div className="text-xs text-white/50">{vendor.orders} orders today</div>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className={`w-2 h-2 rounded-sm ${i <= Math.floor(vendor.rating) ? "bg-amber-400" : "bg-white/20"}`} />
                  ))}
                </div>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full">
                <div className="h-full bg-green-400 rounded-full" style={{ width: `${vendor.performance}%` }} />
              </div>
              <div className="text-xs text-white/40 mt-2">Performance</div>
            </div>
          ))}
        </div>
      </div>

      {/* Swipe Hint */}
      <div className="absolute bottom-4 left-0 right-0 text-center">
        <div className="text-xs text-white/30">Swipe left for actions</div>
      </div>
    </div>
  );
}

// Screen 8: Payments Screen - List layout with sticky CTA
function PaymentsScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="text-2xl font-bold text-white mb-1">Payment</div>
        <div className="text-sm text-white/50">$319.97</div>
      </div>

      {/* Payment Methods List */}
      <div className="flex-1 overflow-y-auto px-4 pb-24">
        <div className="space-y-2">
          {[
            { name: "Apple Pay", subtext: "Connected", icon: <Icons.ApplePay />, selected: true },
            { name: "Visa •••• 4242", subtext: "Bank of America", icon: <Icons.Card />, selected: false },
            { name: "UPI", subtext: "linked@upi.com", icon: <Icons.UPI />, selected: false },
          ].map((method, i) => (
            <div key={i} className="flex items-center gap-4 py-3 px-4">
              <div className="text-white/80">{method.icon}</div>
              <div className="flex-1">
                <div className="text-sm text-white">{method.name}</div>
                <div className="text-xs text-white/40">{method.subtext}</div>
              </div>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${method.selected ? "bg-white border-white" : "border-white/30"}`}>
                {method.selected && <div className="w-2.5 h-2.5 bg-black rounded-full" />}
              </div>
            </div>
          ))}
        </div>

        {/* Add New Method */}
        <div className="mt-6 flex items-center gap-3 py-3">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <div className="text-white"><Icons.Add /></div>
          </div>
          <div className="text-sm text-white">Add new payment method</div>
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="absolute bottom-0 left-0 right-0 bg-[#0A0A0B]/95 backdrop-blur-xl border-t border-white/10 px-4 py-4">
        <div className="w-full py-4 bg-white text-black rounded-2xl text-base font-semibold text-center">
          Continue Payment
        </div>
        <div className="flex justify-center items-center gap-2 mt-3">
          <div className="text-green-400"><Icons.Lock /></div>
          <span className="text-xs text-white/50">Secure checkout</span>
        </div>
      </div>
    </div>
  );
}

// Screen 9: Analytics Screen - ONE hero metric, tabs, insights
function AnalyticsScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center cursor-pointer">
          <div className="text-white"><Icons.ChevronLeft /></div>
        </div>
        <div>
          <div className="text-2xl font-bold text-white mb-1">Analytics</div>
          <div className="text-sm text-white/50">Last 30 days</div>
        </div>
      </div>

      {/* ONE Hero Metric */}
      <div className="px-4 mb-4">
        <div className="bg-gradient-to-br from-white/10 to-white/5 rounded-3xl p-6 border border-white/10">
          <div className="text-sm text-white/50 mb-2">Total Revenue</div>
          <div className="text-5xl font-bold text-white mb-2">$12,458</div>
          <div className="text-xs text-green-400">Revenue increased 12% this week</div>
        </div>
      </div>

      {/* Horizontal Swipeable Metric Cards */}
      <div className="px-4 mb-4">
        <div className="flex gap-3 overflow-x-auto pb-2">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 min-w-[120px]">
            <div className="text-xs text-white/50 mb-1">Orders</div>
            <div className="text-2xl font-bold text-white">847</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 min-w-[120px]">
            <div className="text-xs text-white/50 mb-1">Customers</div>
            <div className="text-2xl font-bold text-white">1.2k</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5 min-w-[120px]">
            <div className="text-xs text-white/50 mb-1">Avg Order</div>
            <div className="text-2xl font-bold text-white">$47</div>
          </div>
        </div>
      </div>

      {/* Chart Tabs */}
      <div className="px-4 mb-4">
        <div className="flex gap-2">
          {["Revenue", "Orders", "Users"].map((tab, i) => (
            <div key={i} className={`px-4 py-2 rounded-full text-sm ${i === 0 ? "bg-white text-black" : "bg-white/5 text-white/70"}`}>
              {tab}
            </div>
          ))}
        </div>
      </div>

      {/* ONE Chart Section */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
          <div className="text-sm text-white font-medium mb-4">Revenue Trend</div>
          <div className="h-32 flex items-end gap-2">
            {[40, 65, 45, 80, 55, 90, 70, 60, 75, 85, 70, 95].map((h, i) => (
              <div key={i} className="flex-1 bg-white/20 rounded-t" style={{ height: `${h}%` }} />
            ))}
          </div>
          <div className="flex justify-between mt-3 text-xs text-white/50">
            <span>Week 1</span>
            <span>Week 4</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Screen 10: Architecture Screen - Stacked layers with tap interaction
function ArchitectureScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center cursor-pointer">
          <div className="text-white"><Icons.ChevronLeft /></div>
        </div>
        <div>
          <div className="text-2xl font-bold text-white mb-1">Architecture</div>
          <div className="text-sm text-white/50">System layers</div>
        </div>
      </div>

      {/* Stacked Layers */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="space-y-2">
          {[
            { name: "AI Engine", icon: <Icons.Brain />, desc: "Personalization & recommendations" },
            { name: "Inventory System", icon: <Icons.Box />, desc: "Real-time stock management" },
            { name: "Delivery Engine", icon: <Icons.Truck />, desc: "Route optimization" },
            { name: "Analytics", icon: <Icons.Chart />, desc: "Performance insights" },
          ].map((layer, i) => (
            <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/5">
              <div className="flex items-center gap-4">
                <div className="text-white/80">{layer.icon}</div>
                <div className="flex-1">
                  <div className="text-sm text-white font-medium">{layer.name}</div>
                  <div className="text-xs text-white/40">{layer.desc}</div>
                </div>
                <div className="text-white/50"><Icons.ChevronRight /></div>
              </div>
            </div>
          ))}
        </div>

        {/* Connection Note */}
        <div className="mt-6 text-center">
          <div className="text-xs text-white/30">Tap layer for details</div>
        </div>
      </div>
    </div>
  );
}

// Screen 11: Scalability Screen - Reduced map, horizontal scroll regions, top summary
function ScalabilityScreen() {
  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-3 flex items-center gap-3">
        <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center cursor-pointer">
          <div className="text-white"><Icons.ChevronLeft /></div>
        </div>
        <div>
          <div className="text-2xl font-bold text-white mb-1">Global Scale</div>
          <div className="text-sm text-white/50">Operating in 12 regions</div>
        </div>
      </div>

      {/* Google Map at Top */}
      <div className="h-32 relative mb-4 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&h=400&fit=crop"
          alt="World Map"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/10" />
        {/* Region Nodes */}
        <div className="absolute top-6 left-8 w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50" />
        <div className="absolute top-8 right-12 w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50" />
        <div className="absolute bottom-6 left-1/3 w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50" />
        <div className="absolute bottom-5 right-8 w-2 h-2 bg-green-400 rounded-full shadow-lg shadow-green-400/50" />
      </div>

      {/* Horizontal Scroll Region Cards */}
      <div className="px-4 mb-4">
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[
            { name: "United States", flag: "🇺🇸", orders: "2.4k", growth: "+12%" },
            { name: "UAE", flag: "🇦🇪", orders: "1.8k", growth: "+8%" },
            { name: "India", flag: "🇮🇳", orders: "3.2k", growth: "+15%" },
            { name: "UK", flag: "🇬🇧", orders: "1.5k", growth: "+10%" },
          ].map((region, i) => (
            <div key={i} className="bg-white/5 rounded-2xl p-4 border border-white/5 min-w-[140px]">
              <div className="text-2xl mb-2">{region.flag}</div>
              <div className="text-sm text-white font-medium mb-1">{region.name}</div>
              <div className="text-xs text-white/50 mb-2">{region.orders}/day</div>
              <div className="text-xs text-green-400">{region.growth}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="flex-1 overflow-y-auto px-4 pb-8">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <div className="text-xs text-white/50 mb-1">Total Orders</div>
            <div className="text-xl font-bold text-white">8.9k</div>
          </div>
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <div className="text-xs text-white/50 mb-1">Avg Growth</div>
            <div className="text-xl font-bold text-white">+11%</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Screen 12: Results Screen - Animated progress bars and count-up
function ResultsScreen() {
  const [animated, setAnimated] = useState(false);

  // Simulate animation on mount
  React.useEffect(() => {
    setTimeout(() => setAnimated(true), 100);
  }, []);

  return (
    <div className="w-full h-full bg-[#0A0A0B] overflow-hidden flex flex-col relative">
      {/* Background Layer */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />

      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full">
        {/* Hero Stat - BIG Number with animation */}
        <div className="px-4 pt-8 pb-6">
          <div className="text-sm text-white/50 mb-2">Overall Growth</div>
          <div className={`text-7xl font-bold text-white mb-2 transition-all duration-700 ease-out ${animated ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
            +42%
          </div>
          <div className="text-base text-white/70">Revenue increase in 6 months</div>
        </div>

        {/* Before/After Comparison */}
        <div className="px-4 mb-4">
          <FloatingCard className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs text-white/50 mb-1">Before</div>
                <div className="text-2xl font-bold text-white/40">20%</div>
                <div className="text-xs text-white/30">Conversion</div>
              </div>
              <div className="text-green-400"><Icons.ArrowRight /></div>
              <div className="text-right">
                <div className="text-xs text-white/50 mb-1">After</div>
                <div className="text-2xl font-bold text-green-400">42%</div>
                <div className="text-xs text-green-400/70">Conversion</div>
              </div>
            </div>
          </FloatingCard>
        </div>

        {/* Supporting Metrics */}
        <div className="px-4 mb-4">
          <div className="grid grid-cols-2 gap-3">
            <FloatingCard className="p-4">
              <div className="text-xs text-white/50 mb-1">Order Speed</div>
              <div className="text-2xl font-bold text-white">2.5x</div>
            </FloatingCard>
            <FloatingCard className="p-4">
              <div className="text-xs text-white/50 mb-1">Satisfaction</div>
              <div className="text-2xl font-bold text-white">96%</div>
            </FloatingCard>
          </div>
        </div>

        {/* Progress Indicators - Animated */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          <div className="space-y-3">
            <FloatingCard className="p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white">Order Processing</span>
                <span className="text-sm text-green-400 font-medium">75%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-400 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: animated ? "75%" : "0%" }}
                />
              </div>
            </FloatingCard>

            <FloatingCard className="p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-white">Failure Reduction</span>
                <span className="text-sm text-green-400 font-medium">45%</span>
              </div>
              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-green-400 rounded-full transition-all duration-1000 ease-out delay-200"
                  style={{ width: animated ? "45%" : "0%" }}
                />
              </div>
            </FloatingCard>
          </div>
        </div>
      </div>
    </div>
  );
}
