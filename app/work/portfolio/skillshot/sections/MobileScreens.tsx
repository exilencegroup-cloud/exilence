"use client";

import { useState, useEffect } from "react";

interface MobileScreensProps {
  activeScreen: number;
  screenType: string;
}

const Icons = {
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
  Share: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
    </svg>
  ),
  Edit: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Phone: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  ),
  Message: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Star: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  ),
  MapPin: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  ),
  Plus: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Settings: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  ),
  Close: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Bell: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  ),
  Send: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Copy: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  QrCode: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <path d="M3 14h7v7H3z" />
    </svg>
  ),
  Back: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  ),
  TrendingUp: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  ChevronRight: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M9 18l6-6-6-6" />
    </svg>
  ),
  Wrench: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
    </svg>
  ),
  Zap: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Hammer: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M15 12l-3.5-3.5a2.5 2.5 0 0 0-3.54 0L4 12.46a2.5 2.5 0 0 0 0 3.54l5.46 5.46a2.5 2.5 0 0 0 3.54 0l4.46-4.46a2.5 2.5 0 0 0 0-3.54L15 12z" />
      <path d="M14 4l6 6" />
    </svg>
  ),
  Brush: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      <path d="M2 22l4-4" />
    </svg>
  ),
  CheckCircle: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Award: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  Shield: ({ className }: { className?: string }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  ),
};

// Unique Physical Visiting Card Designs
function PlumberCard({ card, onClick }: { card: any; onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-[#1a3a2a] rounded-2xl p-5 shadow-xl shadow-black/30 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden h-[250px] flex flex-col">
      {/* Subtle paper texture */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />

      {/* Gold border */}
      <div className="absolute inset-0 border-2 border-[#d4af37] rounded-2xl" />

      {/* Top section */}
      <div className="relative flex items-start justify-between mb-4 flex-shrink-0">
        <div className="flex items-center gap-3">
          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" alt={card.name} className="w-14 h-14 rounded-full object-cover border-2 border-[#d4af37]" />
          <div>
            <div className="text-[#d4af37] font-bold text-lg">{card.name}</div>
            <div className="text-white/70 text-xs">Licensed Plumber</div>
          </div>
        </div>
        <Icons.Wrench className="w-8 h-8 text-[#d4af37]/50" />
      </div>

      {/* Certification badge */}
      <div className="absolute top-2 right-2 bg-[#d4af37] text-[#1a3a2a] text-[8px] font-bold px-2 py-1 rounded">
        LICENSED
      </div>

      {/* Services */}
      <div className="space-y-2 mb-3 flex-1">
        {card.skills.map((skill: string, i: number) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-[#d4af37] rounded-full" />
            <span className="text-white/90 text-xs">{skill}</span>
          </div>
        ))}
      </div>

      {/* Bottom section */}
      <div className="pt-3 border-t border-[#d4af37]/30 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-1 text-white/60 text-[10px]">
          <Icons.MapPin className="w-3 h-3" />
          {card.location}
        </div>
        <div className="flex items-center gap-1 text-[#d4af37] text-xs">
          <Icons.Star className="w-3 h-3 fill-current" />
          {card.rating}
        </div>
      </div>
    </div>
  );
}

function ElectricianCard({ card, onClick }: { card: any; onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-gradient-to-br from-[#2c3e50] to-[#1a252f] rounded-2xl p-5 shadow-xl shadow-black/30 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden h-[250px] flex flex-col">
      {/* Lightning accent */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-[#f39c12]/10 rounded-full" />

      <div className="relative flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4 flex-shrink-0">
          <div className="w-16 h-16 relative">
            <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop" alt={card.name} className="w-16 h-16 rounded-xl object-cover" />
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
              <Icons.CheckCircle className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div>
            <div className="text-white font-bold text-lg">{card.name}</div>
            <div className="text-[#f39c12] text-xs font-medium">Master Electrician</div>
            <div className="flex items-center gap-1 mt-1">
              <Icons.Award className="w-3 h-3 text-[#f39c12]" />
              <span className="text-white/60 text-[10px]">Certified</span>
            </div>
          </div>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-2 gap-2 mb-3 flex-1">
          {card.skills.slice(0, 4).map((skill: string, i: number) => (
            <div key={i} className="bg-white/10 rounded-lg px-2 py-1.5 text-center">
              <span className="text-white/90 text-[10px]">{skill}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10 flex-shrink-0">
          <div className="text-white/50 text-[10px]">{card.location}</div>
          <div className="flex items-center gap-2">
            <div className="text-[#f39c12] text-xs font-bold">★ {card.rating}</div>
            <div className="text-white/40 text-[10px]">({card.reviews})</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CarpenterCard({ card, onClick }: { card: any; onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-[#8B4513] rounded-2xl p-5 shadow-xl shadow-black/30 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden h-[250px] flex flex-col">
      {/* Traditional layout */}
      <div className="relative border-2 border-[#DEB887] rounded-xl p-4 flex flex-col h-full">
        {/* Top border decoration */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#DEB887]" />
        
        <div className="text-center mb-3 flex-shrink-0">
          <div className="text-[#DEB887] font-bold text-xl tracking-wide">{card.name.toUpperCase()}</div>
          <div className="text-white/80 text-xs tracking-widest mt-1">MASTER CRAFTSMAN</div>
        </div>

        {/* Center photo */}
        <div className="flex justify-center mb-3 flex-shrink-0">
          <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" alt={card.name} className="w-12 h-12 rounded-full object-cover border-2 border-[#DEB887]" />
        </div>

        {/* Services */}
        <div className="space-y-1 mb-3 flex-1">
          {card.skills.map((skill: string, i: number) => (
            <div key={i} className="flex items-center gap-2 justify-center">
              <div className="w-1 h-1 bg-[#DEB887] rounded-full" />
              <span className="text-white/90 text-[10px] uppercase">{skill}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-[#DEB887]/30 flex items-center justify-between flex-shrink-0">
          <div className="text-white/60 text-[9px]">{card.location}</div>
          <div className="text-[#DEB887] text-[10px]">★ {card.rating}</div>
        </div>
      </div>
    </div>
  );
}

function PainterCard({ card, onClick }: { card: any; onClick: () => void }) {
  return (
    <div onClick={onClick} className="bg-gradient-to-br from-[#e74c3c] to-[#c0392b] rounded-2xl p-5 shadow-xl shadow-black/30 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden h-[250px] flex flex-col">
      {/* Paint splash effect */}
      <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-[#f39c12]/20 rounded-full" />
      <div className="absolute -left-4 -top-4 w-20 h-20 bg-[#3498db]/20 rounded-full" />
      
      <div className="relative flex flex-col h-full">
        {/* Minimalist header */}
        <div className="flex items-center gap-3 mb-4 flex-shrink-0">
          <img src="https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop" alt={card.name} className="w-14 h-14 rounded-xl object-cover shadow-md" />
          <div>
            <div className="text-white font-bold text-lg">{card.name}</div>
            <div className="text-white/70 text-xs">Professional Painter</div>
          </div>
        </div>

        {/* Color palette dots */}
        <div className="flex gap-2 mb-3 flex-shrink-0">
          <div className="w-4 h-4 rounded-full bg-[#e74c3c]" />
          <div className="w-4 h-4 rounded-full bg-[#3498db]" />
          <div className="w-4 h-4 rounded-full bg-[#f39c12]" />
          <div className="w-4 h-4 rounded-full bg-[#2ecc71]" />
        </div>

        {/* Services */}
        <div className="space-y-2 mb-3 flex-1">
          {card.skills.map((skill: string, i: number) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
              <span className="text-white/90 text-xs">{skill}</span>
            </div>
          ))}
        </div>

        {/* Footer with badge */}
        <div className="pt-3 border-t border-white/20 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-1 text-white/60 text-[10px]">
            <Icons.MapPin className="w-3 h-3" />
            {card.location}
          </div>
          <div className="bg-white/20 px-2 py-1 rounded-full">
            <span className="text-white text-[10px] font-medium">★ {card.rating}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TraditionalCard({ card, onClick }: { card: any; onClick: () => void }) {
  const professionImages: Record<string, string> = {
    "Contractor": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=100&h=100&fit=crop",
    "Designer": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop",
    "default": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop"
  };

  const imageUrl = professionImages[card.profession] || professionImages.default;

  return (
    <div onClick={onClick} className="bg-white rounded-2xl p-5 shadow-xl shadow-gray-400/50 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden border border-gray-200 h-[250px] flex flex-col">
      {/* Classic business card layout */}
      <div className="relative flex flex-col h-full">
        {/* Company header with photo */}
        <div className="flex items-center gap-3 mb-4 pb-3 border-b-2 border-gray-800 flex-shrink-0">
          <img src={imageUrl} alt={card.name} className="w-10 h-10 rounded-lg object-cover" />
          <div>
            <div className="text-gray-800 font-bold text-sm uppercase tracking-wide">{card.name}</div>
            <div className="text-gray-500 text-[10px] uppercase">{card.profession}</div>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="space-y-2 mb-3 flex-1">
          <div className="flex items-center gap-2">
            <Icons.Phone className="w-3 h-3 text-gray-400" />
            <span className="text-gray-600 text-[10px]">+1 (555) 123-4567</span>
          </div>
          <div className="flex items-center gap-2">
            <Icons.MapPin className="w-3 h-3 text-gray-400" />
            <span className="text-gray-600 text-[10px]">{card.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Icons.Message className="w-3 h-3 text-gray-400" />
            <span className="text-gray-600 text-[10px]">john@email.com</span>
          </div>
        </div>

        {/* Services */}
        <div className="bg-gray-50 rounded-lg p-3 mb-3 flex-shrink-0">
          <div className="text-gray-500 text-[9px] uppercase mb-1">Specialties</div>
          <div className="flex flex-wrap gap-1">
            {card.skills.map((skill: string, i: number) => (
              <span key={i} className="text-gray-700 text-[9px]">• {skill}</span>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center justify-between flex-shrink-0">
          <div className="text-gray-400 text-[9px]">Verified Professional</div>
          <div className="flex items-center gap-1">
            <Icons.Star className="w-3 h-3 text-yellow-500 fill-current" />
            <span className="text-gray-700 text-[10px] font-medium">{card.rating}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModernMinimalCard({ card, onClick }: { card: any; onClick: () => void }) {
  const professionImages: Record<string, string> = {
    "Designer": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop",
    "default": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop"
  };

  const imageUrl = professionImages[card.profession] || professionImages.default;

  return (
    <div onClick={onClick} className="bg-[#f8f9fa] rounded-2xl p-6 shadow-xl shadow-gray-400/50 cursor-pointer active:scale-[1.02] transition-all duration-200 relative overflow-hidden h-[250px] flex flex-col">
      {/* Minimalist design */}
      <div className="relative flex flex-col h-full">
        {/* Header with image on left and details on right */}
        <div className="flex items-center gap-4 mb-4 flex-shrink-0">
          <img src={imageUrl} alt={card.name} className="w-16 h-16 rounded-full object-cover border-2 border-gray-200 flex-shrink-0" />
          <div className="flex-1">
            <div className="text-gray-800 font-bold text-lg">{card.name}</div>
            <div className="text-gray-500 text-xs uppercase tracking-wider">{card.profession}</div>
          </div>
        </div>

        {/* Divider */}
        <div className="w-12 h-0.5 bg-gray-300 mb-4 flex-shrink-0" />

        {/* Services */}
        <div className="space-y-2 mb-3 flex-1">
          {card.skills.map((skill: string, i: number) => (
            <div key={i} className="text-gray-600 text-xs">{skill}</div>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-gray-200 flex items-center justify-between flex-shrink-0">
          <div className="text-gray-400 text-[10px]">{card.location}</div>
          <div className="text-gray-300 text-xs">★ {card.rating}</div>
        </div>
      </div>
    </div>
  );
}

// Interactive Mobile App Prototype
export default function MobileScreens({ activeScreen, screenType }: MobileScreensProps) {
  const [currentTab, setCurrentTab] = useState("home");
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [showShareSheet, setShowShareSheet] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [messagesTab, setMessagesTab] = useState("requests");

  // Sync activeScreen from parent Try It buttons to control mobile screen content
  useEffect(() => {
    const screenMap: Record<number, string> = {
      0: "home",
      1: "cards",
      2: "messages",
      3: "analytics",
      4: "profile",
    };
    setCurrentTab(screenMap[activeScreen] || "home");
    setSelectedCard(null);
    setShowSearch(false);
    setShowShareSheet(false);
  }, [activeScreen]);

  const renderScreen = () => {
    if (showSearch) return <SearchScreen onBack={() => setShowSearch(false)} />;
    if (selectedCard) return <FullCardScreen card={selectedCard} onBack={() => setSelectedCard(null)} onShare={() => setShowShareSheet(true)} />;
    if (showShareSheet) return <ShareBottomSheet onClose={() => setShowShareSheet(false)} onBack={() => setShowShareSheet(false)} />;
    
    switch (currentTab) {
      case "home":
        return <HomeScreen onCardSelect={setSelectedCard} onSearch={() => setShowSearch(true)} />;
      case "cards":
        return <CardsScreen onCardSelect={setSelectedCard} />;
      case "messages":
        return <MessagesScreen tab={messagesTab} onTabChange={setMessagesTab} />;
      case "analytics":
        return <AnalyticsScreen />;
      case "profile":
        return <ProfileScreen onCardSelect={setSelectedCard} />;
      default:
        return <HomeScreen onCardSelect={setSelectedCard} onSearch={() => setShowSearch(true)} />;
    }
  };

  return (
    <div className="relative w-64 md:w-72 h-[500px] md:h-[580px] bg-gray-200 rounded-[3rem] p-3 shadow-2xl shadow-gray-400/50 border border-gray-300">
      <div className="relative w-full h-full bg-[#F4F7FA] rounded-[2.5rem] overflow-hidden flex flex-col">
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden" style={{ scrollbarWidth: 'thin', scrollbarColor: '#d1d5db #F4F7FA' }}>
          <style jsx>{`
            .::-webkit-scrollbar {
              width: 6px;
            }
            .::-webkit-scrollbar-track {
              background: #F4F7FA;
            }
            .::-webkit-scrollbar-thumb {
              background: #d1d5db;
              border-radius: 3px;
            }
          `}</style>
          {renderScreen()}
        </div>
        <BottomNavigation currentTab={currentTab} onTabChange={setCurrentTab} />
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-20 h-5 bg-gray-800 rounded-b-xl z-50" />
      </div>
    </div>
  );
}

// Bottom Navigation Component
function BottomNavigation({ currentTab, onTabChange }: { currentTab: string; onTabChange: (tab: string) => void }) {
  const tabs = [
    { id: "home", icon: Icons.Home, label: "Home" },
    { id: "cards", icon: Icons.Card, label: "Cards" },
    { id: "messages", icon: Icons.Message, label: "Messages" },
    { id: "analytics", icon: Icons.Chart, label: "Analytics" },
    { id: "profile", icon: Icons.User, label: "Profile" },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 bg-white/90 backdrop-blur border-t border-gray-100 flex items-center justify-around px-2 z-40">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center gap-1 transition-all duration-200 active:scale-95 ${currentTab === tab.id ? "text-[#5FD3A6]" : "text-gray-400"}`}
        >
          <tab.icon className="w-5 h-5" />
          <span className="text-[10px]">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// Home Screen
function HomeScreen({ onCardSelect, onSearch }: { onCardSelect: (card: any) => void; onSearch: () => void }) {
  const categories = ["All", "Plumbers", "Electricians", "Carpenters", "Painters"];
  const [selectedCategory, setSelectedCategory] = useState("All");

  const cards = [
    { id: 1, name: "Lisa Chen", profession: "Designer", rating: 4.9, reviews: 89, design: "minimal", skills: ["Interior Design", "Space Planning", "Consultation"], location: "Jersey City, NJ" },
    { id: 2, name: "John Doe", profession: "Plumber", rating: 4.9, reviews: 128, design: "plumber", skills: ["Emergency Repairs", "Installation", "Maintenance"], location: "New York, NY" },
    { id: 3, name: "Sarah Johnson", profession: "Electrician", rating: 4.8, reviews: 96, design: "electrician", skills: ["Wiring", "Panel Installation", "Repairs"], location: "Brooklyn, NY" },
    { id: 4, name: "Mike Wilson", profession: "Carpenter", rating: 4.7, reviews: 84, design: "carpenter", skills: ["Furniture", "Cabinets", "Repairs"], location: "Queens, NY" },
    { id: 5, name: "Emma Davis", profession: "Painter", rating: 4.8, reviews: 72, design: "painter", skills: ["Interior", "Exterior", "Restoration"], location: "Manhattan, NY" },
    { id: 6, name: "Robert Brown", profession: "Contractor", rating: 4.6, reviews: 65, design: "traditional", skills: ["Renovation", "Construction", "Project Management"], location: "Staten Island, NY" },
  ];

  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-3 shadow-sm flex items-center gap-3 mb-4 cursor-pointer active:scale-95 transition-transform" onClick={onSearch}>
        <Icons.Search className="w-5 h-5 text-gray-400" />
        <span className="text-gray-400 text-sm">Search professionals...</span>
      </div>

      {/* Categories */}
      <div className="flex gap-2 justify-between mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-2 rounded-full text-xs font-medium transition-all duration-200 active:scale-95 flex-1 text-center ${selectedCategory === cat ? "bg-[#5FD3A6] text-white" : "bg-white text-gray-600"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Card List */}
      <div className="space-y-4">
        {cards.map((card) => {
          switch (card.design) {
            case "plumber":
              return <PlumberCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "electrician":
              return <ElectricianCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "carpenter":
              return <CarpenterCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "painter":
              return <PainterCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "traditional":
              return <TraditionalCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "minimal":
              return <ModernMinimalCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            default:
              return <TraditionalCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
          }
        })}
      </div>
    </div>
  );
}

// Cards Screen
function CardsScreen({ onCardSelect }: { onCardSelect: (card: any) => void }) {
  const userCards = [
    { id: 1, name: "John Doe", profession: "Plumber", design: "plumber", isPrimary: true, skills: ["Emergency Repairs", "Installation", "Maintenance"], location: "New York, NY", rating: 4.9, reviews: 128 },
    { id: 2, name: "John Doe", profession: "Emergency Services", design: "electrician", isPrimary: false, skills: ["Emergency Response", "24/7 Service", "Quick Repairs"], location: "New York, NY", rating: 4.8, reviews: 96 },
    { id: 3, name: "John Doe", profession: "General Contractor", design: "traditional", isPrimary: false, skills: ["Renovation", "Construction", "Project Management"], location: "New York, NY", rating: 4.7, reviews: 84 },
  ];

  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-gray-800 text-lg font-semibold">Saved Cards</h2>
        <button className="w-8 h-8 bg-[#5FD3A6] rounded-full flex items-center justify-center active:scale-95 transition-transform">
          <Icons.Settings className="w-4 h-4 text-white" />
        </button>
      </div>

      <div className="space-y-4">
        {userCards.map((card) => {
          switch (card.design) {
            case "plumber":
              return <PlumberCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "electrician":
              return <ElectricianCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            case "traditional":
              return <TraditionalCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
            default:
              return <TraditionalCard key={card.id} card={card} onClick={() => onCardSelect(card)} />;
          }
        })}
      </div>
    </div>
  );
}

// Messages Screen
function MessagesScreen({ tab, onTabChange }: { tab: string; onTabChange: (tab: string) => void }) {
  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      <h2 className="text-gray-800 text-lg font-semibold mb-4">Messages</h2>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => onTabChange("requests")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95 ${tab === "requests" ? "bg-[#5FD3A6] text-white" : "bg-white text-gray-600"}`}
        >
          Requests
        </button>
        <button
          onClick={() => onTabChange("messages")}
          className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all duration-200 active:scale-95 ${tab === "messages" ? "bg-[#5FD3A6] text-white" : "bg-white text-gray-600"}`}
        >
          Messages
        </button>
      </div>

      {tab === "requests" ? (
        <div className="space-y-3">
          {[
            { name: "Alice Smith", message: "Plumbing repair needed", time: "2h ago", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop" },
            { name: "Carol White", message: "Kitchen renovation quote", time: "5h ago", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop" }
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm cursor-pointer active:scale-[1.02] transition-all duration-200">
              <div className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-full object-cover" />
                <div className="flex-1">
                  <div className="text-gray-800 font-medium text-sm">{item.name}</div>
                  <div className="text-gray-400 text-xs">{item.message}</div>
                </div>
                <div className="text-[10px] text-gray-400">{item.time}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {[
            { name: "Bob Johnson", message: "Thanks for the help!", time: "1h ago", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" },
            { name: "David Lee", message: "When can you start?", time: "3h ago", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop" }
          ].map((item, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm cursor-pointer active:scale-[1.02] transition-all duration-200">
              <div className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-full object-cover" />
                <div className="flex-1">
                  <div className="text-gray-800 font-medium text-sm">{item.name}</div>
                  <div className="text-gray-400 text-xs">{item.message}</div>
                </div>
                <div className="text-[10px] text-gray-400">{item.time}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Analytics Screen
function AnalyticsScreen() {
  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      <h2 className="text-gray-800 text-lg font-semibold mb-4">Your Growth</h2>

      {/* Main Metric */}
      <div className="bg-gradient-to-br from-[#5FD3A6] to-[#2FBF8F] rounded-3xl p-5 shadow-lg mb-4">
        <div className="text-white/80 text-sm mb-1">Total Views</div>
        <div className="text-4xl font-bold text-white mb-1">1,234</div>
        <div className="flex items-center gap-1 text-white/80 text-sm">
          <Icons.TrendingUp className="w-4 h-4" />
          +23% this month
        </div>
      </div>

      {/* Supporting Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-gray-400 text-xs mb-1">Leads</div>
          <div className="text-2xl font-bold text-gray-800">89</div>
          <div className="text-[#5FD3A6] text-xs">+15%</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-gray-400 text-xs mb-1">Calls</div>
          <div className="text-2xl font-bold text-gray-800">45</div>
          <div className="text-[#5FD3A6] text-xs">+8%</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-gray-400 text-xs mb-1">Messages</div>
          <div className="text-2xl font-bold text-gray-800">32</div>
          <div className="text-[#5FD3A6] text-xs">+12%</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="text-gray-400 text-xs mb-1">Conversion</div>
          <div className="text-2xl font-bold text-gray-800">51%</div>
          <div className="text-[#5FD3A6] text-xs">+5%</div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="text-gray-800 text-sm font-medium mb-3">Views Over Time</div>
        <div className="h-24 flex items-end gap-1">
          {[40, 60, 45, 80, 70, 90, 100].map((height, i) => (
            <div key={i} className={`flex-1 rounded-t transition-all duration-300 active:scale-y-110 ${i >= 3 ? "bg-[#5FD3A6]" : "bg-[#AFCBE3]"}`} style={{ height: `${height}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// Profile Screen
function ProfileScreen({ onCardSelect }: { onCardSelect: (card: any) => void }) {
  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      <h2 className="text-gray-800 text-lg font-semibold mb-4">Profile</h2>

      {/* Profile Card */}
      <div className="bg-gradient-to-br from-[#D6E6F2] to-[#AFCBE3] rounded-3xl p-5 shadow-lg mb-4 cursor-pointer active:scale-[1.02] transition-all duration-200" onClick={() => onCardSelect({ name: "John Doe", profession: "Plumber", design: "plumber", skills: ["Emergency Repairs", "Installation", "Maintenance"], location: "New York, NY", rating: 4.9, reviews: 128 })}>
        <div className="flex items-center gap-4">
          <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop" alt="John Doe" className="w-16 h-16 rounded-full object-cover border-2 border-white" />
          <div>
            <div className="text-gray-800 font-bold text-lg">John Doe</div>
            <div className="text-gray-500 text-sm">Plumber</div>
            <div className="flex items-center gap-1 mt-1">
              <span className="text-yellow-500 text-sm">★ 4.9</span>
              <span className="text-gray-400 text-xs">(128)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Button */}
      <button className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between mb-3 active:scale-[1.02] transition-all duration-200">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#5FD3A6]/10 rounded-xl flex items-center justify-center">
            <Icons.Edit className="w-5 h-5 text-[#5FD3A6]" />
          </div>
          <span className="text-gray-800 text-sm font-medium">Edit Profile</span>
        </div>
        <Icons.ChevronRight className="w-5 h-5 text-gray-400" />
      </button>

      {/* Settings */}
      <div className="space-y-3">
        <button className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between active:scale-[1.02] transition-all duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#AFCBE3]/10 rounded-xl flex items-center justify-center">
              <Icons.Bell className="w-5 h-5 text-[#AFCBE3]" />
            </div>
            <span className="text-gray-800 text-sm font-medium">Notifications</span>
          </div>
          <Icons.ChevronRight className="w-5 h-5 text-gray-400" />
        </button>

        <button className="w-full bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between active:scale-[1.02] transition-all duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center">
              <Icons.User className="w-5 h-5 text-gray-600" />
            </div>
            <span className="text-gray-800 text-sm font-medium">Account Settings</span>
          </div>
          <Icons.ChevronRight className="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </div>
  );
}

// Full Card Screen
function FullCardScreen({ card, onBack, onShare }: { card: any; onBack: () => void; onShare: () => void }) {
  const [cardStyle, setCardStyle] = useState(0);

  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="w-8 h-8 bg-white rounded-full flex items-center justify-center active:scale-95 transition-transform">
          <Icons.Back className="w-4 h-4 text-gray-600" />
        </button>
        <div className="text-gray-800 text-lg font-semibold">Digital Card</div>
        <button onClick={onShare} className="w-8 h-8 bg-[#5FD3A6]/10 rounded-full flex items-center justify-center active:scale-95 transition-transform">
          <Icons.Share className="w-4 h-4 text-[#5FD3A6]" />
        </button>
      </div>

      {/* Card */}
      <div>
        {(() => {
          switch (card.design) {
            case "plumber":
              return <PlumberCard card={card} onClick={() => {}} />;
            case "electrician":
              return <ElectricianCard card={card} onClick={() => {}} />;
            case "carpenter":
              return <CarpenterCard card={card} onClick={() => {}} />;
            case "painter":
              return <PainterCard card={card} onClick={() => {}} />;
            case "traditional":
              return <TraditionalCard card={card} onClick={() => {}} />;
            case "minimal":
              return <ModernMinimalCard card={card} onClick={() => {}} />;
            default:
              return <PlumberCard card={card} onClick={() => {}} />;
          }
        })()}
      </div>

      {/* Style Indicators */}
      <div className="flex items-center justify-center gap-2 mb-4">
        {[0, 1, 2].map((i) => (
          <div key={i} onClick={() => setCardStyle(i)} className={`w-2 h-2 rounded-full cursor-pointer transition-all duration-200 active:scale-125 ${cardStyle === i ? "bg-[#5FD3A6]" : "bg-gray-300"}`} />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button className="w-full py-3 bg-[#5FD3A6] text-white rounded-2xl font-medium flex items-center justify-center gap-2 active:scale-[1.02] transition-all duration-200">
          <Icons.Phone className="w-4 h-4" />
          Call Now
        </button>
        <button className="w-full py-3 bg-[#AFCBE3] text-white rounded-2xl font-medium flex items-center justify-center gap-2 active:scale-[1.02] transition-all duration-200">
          <Icons.Message className="w-4 h-4" />
          Send Message
        </button>
      </div>
    </div>
  );
}

// Search Screen
function SearchScreen({ onBack }: { onBack: () => void }) {
  return (
    <div className="w-full bg-[#F4F7FA] pt-14 px-4 pb-20">
      {/* Status Bar */}
      <div className="absolute top-0 left-0 right-0 h-8 flex items-center justify-between px-6 pt-2 bg-white/80 backdrop-blur">
        <span className="text-[10px] text-gray-600">9:41</span>
        <div className="flex items-center gap-1">
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-400 rounded-sm" />
          <div className="w-3 h-1.5 bg-gray-600 rounded-sm" />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack} className="w-8 h-8 bg-white rounded-full flex items-center justify-center active:scale-95 transition-transform">
          <Icons.Back className="w-4 h-4 text-gray-600" />
        </button>
        <div className="flex-1 bg-white rounded-2xl p-3 shadow-sm flex items-center gap-3">
          <Icons.Search className="w-5 h-5 text-gray-400" />
          <input type="text" placeholder="Search professionals..." className="flex-1 text-sm outline-none bg-transparent" />
        </div>
      </div>

      {/* Recent Searches */}
      <div className="mb-4">
        <div className="text-gray-400 text-xs mb-2">Recent Searches</div>
        <div className="space-y-2">
          {["Plumber near me", "Electrician Brooklyn", "Carpenter Queens"].map((search, i) => (
            <div key={i} className="bg-white rounded-xl p-3 shadow-sm flex items-center gap-3 cursor-pointer active:scale-[1.02] transition-all duration-200">
              <Icons.Search className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600 text-sm">{search}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Share Bottom Sheet
function ShareBottomSheet({ onClose, onBack }: { onClose: () => void; onBack: () => void }) {
  return (
    <div className="absolute inset-0 bg-black/50 z-50 flex items-end">
      <div className="w-full bg-white rounded-t-3xl p-6 transform transition-transform duration-300">
        <div className="flex items-center justify-between mb-6">
          <div className="text-gray-800 text-lg font-semibold">Share Card</div>
          <button onClick={onBack} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center active:scale-95 transition-transform">
            <Icons.Close className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        <div className="space-y-3">
          <button className="w-full bg-green-50 rounded-2xl p-4 flex items-center gap-4 cursor-pointer active:scale-[1.02] transition-all duration-200">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-xl">💬</span>
            </div>
            <div className="text-left">
              <div className="text-gray-800 font-medium">WhatsApp</div>
              <div className="text-gray-400 text-xs">Share via WhatsApp</div>
            </div>
          </button>

          <button className="w-full bg-[#5FD3A6]/10 rounded-2xl p-4 flex items-center gap-4 cursor-pointer active:scale-[1.02] transition-all duration-200">
            <div className="w-12 h-12 bg-[#5FD3A6] rounded-xl flex items-center justify-center">
              <Icons.Copy className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <div className="text-gray-800 font-medium">Copy Link</div>
              <div className="text-gray-400 text-xs">Copy card link to clipboard</div>
            </div>
          </button>

          <button className="w-full bg-[#AFCBE3]/10 rounded-2xl p-4 flex items-center gap-4 cursor-pointer active:scale-[1.02] transition-all duration-200">
            <div className="w-12 h-12 bg-[#AFCBE3] rounded-xl flex items-center justify-center">
              <Icons.QrCode className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <div className="text-gray-800 font-medium">QR Code</div>
              <div className="text-gray-400 text-xs">Show QR code for scanning</div>
            </div>
          </button>
        </div>

        <button onClick={onClose} className="w-full mt-6 py-3 bg-gray-100 text-gray-600 rounded-2xl font-medium active:scale-[1.02] transition-all duration-200">
          Cancel
        </button>
      </div>
    </div>
  );
}
