"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Server, Users, Zap, Building2, Rocket } from "lucide-react";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { useAIConsultant } from "../context/AIConsultantContext";

gsap.registerPlugin(ScrollTrigger);

const cards = [
  { icon: Server, title: "AI Infrastructure & Systems", gradient: "from-violet-500/20 to-purple-600/20" },
  { icon: Users, title: "Customer Intelligence Systems", gradient: "from-blue-500/20 to-cyan-600/20" },
  { icon: Zap, title: "Autonomous Marketing Systems", gradient: "from-emerald-500/20 to-teal-600/20" },
  { icon: Building2, title: "Enterprise AI Transformation", gradient: "from-amber-500/20 to-orange-600/20" },
  { icon: Rocket, title: "AI Growth Systems", gradient: "from-rose-500/20 to-red-600/20" },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const tlRef = useRef<gsap.core.Tween | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const magneticPosition = useRef({ x: 0, y: 0 });
  const isDesktop = useIsDesktop();
  const isInitialMount = useRef(true);
  const { openChat } = useAIConsultant();

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      gsap.set(contentRef.current?.querySelectorAll(".animate-in") || [], {
        opacity: 1,
        y: 0,
      });
      // Responsive initial positioning
      const isXLargeInitial = typeof window !== 'undefined' && window.innerWidth >= 1280;
      const initialRadius = isXLargeInitial ? 260 : 200;

      gsap.set(cardsRef.current, (el: HTMLDivElement | null) => {
        if (!el) return;
        const index = cardsRef.current.indexOf(el);
        const angleStep = 360 / cards.length;
        const baseAngle = index * angleStep;
        const rad = (baseAngle * Math.PI) / 180;
        const y = -Math.sin(rad) * initialRadius;
        const depth = Math.cos(rad);
        const scale = gsap.utils.mapRange(-1, 1, 0.7, 1, depth);
        const blur = gsap.utils.mapRange(-1, 1, 6, 0, depth);
        const brightness = gsap.utils.mapRange(-1, 1, 0.6, 1, depth);
        const opacity = gsap.utils.mapRange(-1, 1, 0.4, 1, depth);
        const zIndex = Math.round(((depth + 1) / 2) * 99) + 1;
        return {
          y,
          x: 0,
          rotationX: 0,
          rotationY: 0,
          scale,
          opacity,
          zIndex,
          filter: `blur(${blur}px) brightness(${brightness})`,
        };
      });
      return;
    }
    // Only run orbit animation on desktop
    if (!isDesktop) {
      tlRef.current?.kill();
      return;
    }
    
    const ctx = gsap.context(() => {
      const total = cards.length;
      // Responsive orbit radius based on screen width
      const isXLarge = window.innerWidth >= 1280;
      const radius = isXLarge ? 260 : 200; // 260px for xl screens, 200px for lg
      const angleStep = 360 / total;

      // Set initial positions for all cards
      cardsRef.current.forEach((el, i) => {
        if (!el) return;
        const baseAngle = i * angleStep;
        const rad = (baseAngle * Math.PI) / 180;
        const y = -Math.sin(rad) * radius;
        const depth = Math.cos(rad);
        const scale = gsap.utils.mapRange(-1, 1, 0.7, 1, depth);
        const blur = gsap.utils.mapRange(-1, 1, 6, 0, depth);
        const brightness = gsap.utils.mapRange(-1, 1, 0.6, 1, depth);
        const opacity = gsap.utils.mapRange(-1, 1, 0.4, 1, depth);
        // Z-index based on DEPTH not Y position
        // depth = cos(angle): -1 = back of circle, 1 = front of circle
        // Map to z-index: 1 (back) to 100 (front)
        const zIndex = Math.round(((depth + 1) / 2) * 99) + 1;
        
        gsap.set(el, {
          y: y,
          x: 0,
          rotationX: 0,
          rotationY: 0,
          scale: scale,
          opacity: opacity,
          zIndex: zIndex,
          filter: `blur(${blur}px) brightness(${brightness})`,
        });
      });

      // Animation driver
      const state = { rotation: 0 };

      tlRef.current = gsap.to(state, {
        rotation: 360,
        duration: 24,
        ease: "none",
        repeat: -1,
        onUpdate: () => {
          const r = state.rotation;

          cardsRef.current.forEach((el, i) => {
            if (!el) return;
            const baseAngle = i * angleStep;
            const angle = baseAngle + r;
            const rad = (angle * Math.PI) / 180;
            
            // Circular position
            const y = -Math.sin(rad) * radius;
            const depth = Math.cos(rad); // -1 = back, 1 = front
            
            // Scale and effects based on depth
            const scale = gsap.utils.mapRange(-1, 1, 0.7, 1, depth);
            const blur = gsap.utils.mapRange(-1, 1, 6, 0, depth);
            const brightness = gsap.utils.mapRange(-1, 1, 0.6, 1, depth);
            
            // Z-index based on DEPTH - cards at back of circle (depth < 0) should be behind cards at front (depth > 0)
            // depth = cos(angle): -1 = back, 1 = front
            // Map to z-index: 1 (back) to 100 (front)
            const zIndex = Math.round(((depth + 1) / 2) * 99) + 1;
            
            // Opacity based on depth - dim at back, bright at front
            const opacity = gsap.utils.mapRange(-1, 1, 0.4, 1, depth);

            gsap.set(el, {
              y: y,
              x: 0,
              rotationX: 0,
              rotationY: 0,
              scale: scale,
              opacity: opacity,
              zIndex: zIndex,
              filter: `blur(${blur}px) brightness(${brightness})`,
            });
          });
        },
      });

      // Content entrance animation
      gsap.from(contentRef.current?.querySelectorAll(".animate-in") || [], {
        y: 60, opacity: 0, duration: 1, stagger: 0.15, ease: "power3.out", delay: 0.3,
      });
    }, sectionRef);

    return () => { tlRef.current?.kill(); ctx.revert(); };
  }, [isDesktop]);

  // Magnetic button effect for CTA
  useEffect(() => {
    const button = buttonRef.current;
    if (!button) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = button.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const distanceX = e.clientX - centerX;
      const distanceY = e.clientY - centerY;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
      
      const magneticRadius = 100;
      
      if (distance < magneticRadius) {
        const strength = 0.3;
        magneticPosition.current = {
          x: distanceX * strength,
          y: distanceY * strength,
        };
      } else {
        magneticPosition.current = { x: 0, y: 0 };
      }
    };

    const handleMouseLeave = () => {
      magneticPosition.current = { x: 0, y: 0 };
    };

    const animate = () => {
      gsap.to(button, {
        x: magneticPosition.current.x,
        y: magneticPosition.current.y,
        duration: 0.3,
        ease: "power2.out",
      });
      requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    button.addEventListener("mouseleave", handleMouseLeave);
    const animationFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      button.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative min-h-screen w-full overflow-hidden flex items-center bg-[#0B0B0C]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#111111] to-[#0B0B0C]" />
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
        backgroundSize: "100px 100px",
      }} />

      <div className="relative w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 xl:pl-[100px] xl:pr-20">
        <div className="flex flex-col items-start justify-center min-h-screen py-20 lg:py-0">
          
          {/* TEXT LAYER - Aligned with menu, behind orbit cards */}
          <div
            ref={contentRef}
            className="relative lg:absolute lg:left-8 xl:left-[100px] lg:top-1/2 lg:-translate-y-1/2 flex flex-col items-start justify-center pointer-events-none z-10 mb-8 lg:mb-0 lg:mt-16"
          >
            <div className="inline-flex flex-col items-start text-left">
              <h1 className="animate-in text-[clamp(1.75rem,6vw,6rem)] font-bold leading-[1.1] tracking-tight">
                We Build <span className="text-[#D4D4D8]">Digital</span> Powerhouses
              </h1>
              <p className="animate-in mt-4 lg:mt-6 text-base sm:text-lg lg:text-xl text-[#D4D4D8] leading-relaxed">
                AI-driven web and app experiences for brands that want to dominate.
              </p>
              <button
                ref={buttonRef}
                onClick={openChat}
                className="mt-6 lg:mt-8 inline-flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105 pointer-events-auto relative z-30"
              >
                <span className="relative z-10">Start a Project</span>
                <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
          
          {/* Desktop Orbit Cards - Hidden on mobile */}
          <div
            className="hidden lg:flex absolute inset-0 items-center justify-center pointer-events-none z-20"
          >
            <div
              ref={containerRef}
              className="absolute w-[400px] h-[400px] xl:w-[500px] xl:h-[500px] translate-x-[300px] xl:translate-x-[520px]"
            >
              {cards.map((card, i) => {
                const IconComponent = card.icon;
                return (
                  <div
                    key={i}
                    ref={(el) => { cardsRef.current[i] = el; }}
                    className="absolute w-[200px] h-[200px] xl:w-[260px] xl:h-[260px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-2xl overflow-hidden bg-gradient-to-br bg-[#111111] border border-white/[0.2] shadow-2xl pointer-events-auto flex flex-col items-center justify-center p-4 xl:p-6"
                    style={{ willChange: "transform, opacity, filter" }}
                  >
                    <div className={`w-16 h-16 xl:w-20 xl:h-20 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center mb-3 xl:mb-4`}>
                      <IconComponent className="w-8 h-8 xl:w-10 xl:h-10 text-[#D4D4D8]" />
                    </div>
                    <span className="text-[#D4D4D8] text-sm xl:text-lg font-semibold text-center leading-tight">{card.title}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile/Tablet Card Grid */}
          <div className="lg:hidden w-full mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {cards.map((card, i) => {
                const IconComponent = card.icon;
                return (
                  <div
                    key={i}
                    className="relative h-32 rounded-xl overflow-hidden bg-[#111111] border border-white/[0.2] flex items-center gap-4 p-4"
                  >
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center flex-shrink-0`}>
                      <IconComponent className="w-6 h-6 text-[#D4D4D8]" />
                    </div>
                    <span className="text-[#D4D4D8] font-semibold text-sm text-left leading-tight">{card.title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden absolute bottom-4 sm:bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#D4D4D8] text-sm" style={{ zIndex: 30 }}>
        <span className="tracking-widest uppercase text-xs">Scroll</span>
        <div className="w-px h-8 sm:h-10 md:h-12 bg-gradient-to-b from-[#A1A1AA] to-transparent" />
      </div>
    </section>
  );
}
