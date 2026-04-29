"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesPositioningData } from "../../data/servicesData";
import { Brain, Zap, TrendingUp, Bot, Rocket, X, Sparkles } from "lucide-react";
import { useIsDesktop } from "../../hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  Intelligence: <Brain className="w-6 h-6 text-purple-400" />,
  Automation: <Zap className="w-6 h-6 text-blue-400" />,
  Growth: <TrendingUp className="w-6 h-6 text-orange-400" />,
  Revenue: <Bot className="w-6 h-6 text-green-400" />,
  Product: <Rocket className="w-6 h-6 text-pink-400" />,
};

const layerDescriptions: Record<string, string> = {
  Intelligence: "Transform raw data into actionable insights with predictive analytics and machine learning models.",
  Automation: "Deploy AI agents that handle repetitive tasks, workflows, and operations 24/7 without human intervention.",
  Growth: "Scale your marketing and acquisition with intelligent systems that optimize and adapt automatically.",
  Revenue: "Maximize customer lifetime value through personalized experiences and conversion optimization.",
  Product: "Build intelligent AI-powered platforms, SaaS products, and digital experiences that self-improve.",
};

// Pentagon positions (in degrees, starting from top)
const orbitalPositions = [0, 72, 144, 216, 288];

export default function ServicesPositioning() {
  const sectionRef = useRef<HTMLElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [hoveredLayer, setHoveredLayer] = useState<string | null>(null);
  const [showTraditional, setShowTraditional] = useState(false);
  const [mounted, setMounted] = useState(false);
  const isDesktop = useIsDesktop();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Skip orbital animations on mobile
    if (!isDesktop) return;

    const ctx = gsap.context(() => {
      // Initial entrance animation - start earlier for faster perceived load
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 85%",
        },
      });

      // Voiceover text sequence - faster animations
      tl.fromTo(
        ".voice-text-traditional",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: EASE }
      )
        .to(".voice-text-traditional", {
          opacity: 0,
          y: -20,
          duration: 0.4,
          delay: 1.0,
          ease: EASE,
          onComplete: () => setShowTraditional(false),
        })
        .fromTo(
          ".voice-text-systems",
          { opacity: 0, y: 20, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: EASE }
        );

      // Core pulse animation
      gsap.to(coreRef.current, {
        scale: 1.05,
        duration: 2,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut",
      });

      // Orbital rotation
      gsap.to(orbitRef.current, {
        rotation: 360,
        duration: 60,
        repeat: -1,
        ease: "none",
      });

      // Counter-rotate cards to keep them upright
      gsap.to(".orbit-card", {
        rotation: -360,
        duration: 60,
        repeat: -1,
        ease: "none",
      });

      // Staggered layer card entrance - faster
      tl.fromTo(
        ".orbit-card",
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.4,
          stagger: 0.08,
          ease: "back.out(1.7)",
        },
        "-=0.3"
      );

    }, sectionRef);

    return () => ctx.revert();
  }, [isDesktop]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen py-24 bg-[#0B0B0C] overflow-hidden"
    >
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] via-transparent to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Voiceover Text Section */}
        <div ref={textRef} className="text-center mb-16 h-32">
          {showTraditional && (
            <div className="voice-text-traditional">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
                <X className="w-4 h-4 text-[#D4D4D8]" />
                <span className="text-sm text-[#D4D4D8]">Traditional Approach</span>
              </div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white/80 mb-4 line-through decoration-white/30">
                Agencies deliver projects
              </h2>
              <p className="text-xl text-[#D4D4D8]">One-time deliverables, then gone</p>
            </div>
          )}

          <div className={`voice-text-systems ${showTraditional ? "opacity-0" : ""}`}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
                <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
                <span className="text-sm text-[#D4D4D8]">The Exilence Difference</span>
              </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              We build AI systems
            </h2>
            <p className="text-xl text-white/80">
              Living, evolving, self-improving ecosystems
            </p>
          </div>
        </div>

        {/* Orbital System - Desktop */}
        {isDesktop && (
          <div className="relative w-full max-w-[700px] mx-auto aspect-square">
            {/* Center Core */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
              <div
                ref={coreRef}
                className="relative w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-white/20 via-white/10 to-transparent border border-white/20 backdrop-blur-sm flex items-center justify-center"
              >
                {/* Inner pulsing rings */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/10 via-white/5 to-transparent animate-pulse" />
                <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/10 to-transparent" />

                {/* Core content */}
                <div className="relative z-10 text-center">
                  <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-1" />
                  <span className="text-xs font-medium text-white/80">SYSTEM</span>
                  <span className="text-[10px] text-white/50 block">CORE</span>
                </div>

                {/* Orbiting particles - client only to avoid hydration mismatch */}
                {mounted && [0, 60, 120, 180, 240, 300].map((angle, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 rounded-full bg-white/60 animate-pulse"
                    style={{
                      top: `${50 + 45 * Math.sin((angle * Math.PI) / 180)}%`,
                      left: `${50 + 45 * Math.cos((angle * Math.PI) / 180)}%`,
                      transform: "translate(-50%, -50%)",
                      animationDelay: `${i * 0.3}s`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Orbital Container */}
            <div
              ref={orbitRef}
              className="absolute inset-0"
              style={{ transformOrigin: "center center" }}
            >
              {servicesPositioningData.layers.map((layer, index) => {
                const angle = orbitalPositions[index];
                const radius = 35; // % from center
                const x = 50 + radius * Math.sin((angle * Math.PI) / 180);
                const y = 50 - radius * Math.cos((angle * Math.PI) / 180);

                return (
                  <div
                    key={layer.name}
                    className="orbit-card absolute"
                    style={{
                      top: `${y}%`,
                      left: `${x}%`,
                      transform: "translate(-50%, -50%)",
                      transformOrigin: "center center",
                    }}
                    onMouseEnter={() => setHoveredLayer(layer.name)}
                    onMouseLeave={() => setHoveredLayer(null)}
                  >
                    <div
                      className="relative p-4 sm:p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm cursor-pointer transition-all duration-500 hover:scale-110 hover:border-white/20 min-w-[140px] sm:min-w-[160px]"
                    >
                      {/* Icon */}
                      <div className="flex justify-center mb-2">
                        {iconMap[layer.name]}
                      </div>

                      {/* Name */}
                      <div className="text-center">
                        <span className="text-sm font-semibold text-white">
                          {layer.name}
                        </span>
                      </div>

                      {/* Expand on hover */}
                      <div
                        className={`absolute top-full left-1/2 -translate-x-1/2 mt-3 w-48 p-3 rounded-lg bg-[#0B0B0C]/95 border border-white/10 backdrop-blur-sm transition-all duration-300 ${
                          hoveredLayer === layer.name
                            ? "opacity-100 translate-y-0 pointer-events-auto"
                            : "opacity-0 -translate-y-2 pointer-events-none"
                        }`}
                      >
                        <p className="text-xs text-[#D4D4D8] leading-relaxed text-center">
                          {layerDescriptions[layer.name]}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Mobile/Tablet - Stacked Cards */}
        {!isDesktop && (
          <div className="max-w-md mx-auto space-y-4">
            {/* Core */}
            <div className="flex flex-col items-center mb-8">
              <div
                className="relative w-24 h-24 rounded-full bg-gradient-to-br from-white/20 via-white/10 to-transparent border border-white/20 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/10 via-white/5 to-transparent animate-pulse" />
                <div className="relative z-10 text-center">
                  <Sparkles className="w-6 h-6 text-purple-400 mx-auto mb-1" />
                  <span className="text-xs font-medium text-white/80">SYSTEM</span>
                  <span className="text-[10px] text-white/50 block">CORE</span>
                </div>
              </div>
            </div>

            {/* Stacked Cards */}
            {servicesPositioningData.layers.map((layer) => (
              <div
                key={layer.name}
                className="p-5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0">
                    {iconMap[layer.name]}
                  </div>
                  <div className="flex-1">
                    <span className="text-sm font-semibold text-white block mb-1">
                      {layer.name}
                    </span>
                    <p className="text-xs text-[#D4D4D8] leading-relaxed">
                      {layerDescriptions[layer.name]}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom tagline */}
        <div className="text-center mt-20">
          <p className="text-lg text-white/80">
            Five layers. One unified system. Infinite possibilities.
          </p>
        </div>
      </div>
    </section>
  );
}
