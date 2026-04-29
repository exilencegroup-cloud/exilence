"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workSystemBreakdownData } from "../../data/workData";
import { Brain, TrendingUp, Bot, Rocket, Box, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  brain: Brain,
  trending: TrendingUp,
  bot: Bot,
  rocket: Rocket,
  box: Box,
};

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  purple: { bg: "bg-purple-500/10", text: "text-purple-400", border: "border-purple-500/20" },
  green: { bg: "bg-green-500/10", text: "text-green-400", border: "border-green-500/20" },
  blue: { bg: "bg-blue-500/10", text: "text-blue-400", border: "border-blue-500/20" },
  orange: { bg: "bg-orange-500/10", text: "text-orange-400", border: "border-orange-500/20" },
  pink: { bg: "bg-pink-500/10", text: "text-pink-400", border: "border-pink-500/20" },
};

export default function WorkSystemBreakdown() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".breakdown-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".layer-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card,
          { x: -30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.6, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left: Header */}
          <div className="breakdown-header lg:sticky lg:top-32">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
              <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
              <span className="text-sm text-white/70">System Architecture</span>
            </div>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white leading-tight">
              {workSystemBreakdownData.title}
            </h2>
            <p className="mt-6 text-lg text-[#D4D4D8]">
              {workSystemBreakdownData.subtitle}
            </p>
          </div>

          {/* Right: Layer Cards */}
          <div className="space-y-4">
            {workSystemBreakdownData.layers.map((layer, i) => {
              const Icon = iconMap[layer.icon] || Box;
              const colors = colorMap[layer.color];
              return (
                <div
                  key={i}
                  className={`layer-card flex items-center gap-4 p-6 bg-white/[0.03] border ${colors.border} rounded-xl hover:bg-white/[0.05] transition-all duration-500 group`}
                >
                  <div className={`flex-shrink-0 w-14 h-14 flex items-center justify-center ${colors.bg} rounded-xl`}>
                    <Icon className={`w-7 h-7 ${colors.text}`} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{layer.title}</h3>
                    <p className="text-[#D4D4D8]">{layer.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
