"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesResultsData } from "../../data/servicesData";
import { BarChart3, Zap, Clock, TrendingUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  chart: <BarChart3 className="w-8 h-8" />,
  zap: <Zap className="w-8 h-8" />,
  clock: <Clock className="w-8 h-8" />,
  trending: <TrendingUp className="w-8 h-8" />,
};

export default function ServicesResults() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".results-title",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );

      gsap.fromTo(
        ".result-card",
        { y: 60, opacity: 0, scale: 0.9 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: ".results-grid",
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      {/* Background glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-blue-500/5" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="results-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {servicesResultsData.title}
          </h2>
        </div>

        {/* Results Grid */}
        <div className="results-grid grid grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesResultsData.results.map((result) => (
            <div
              key={result.label}
              className="result-card group p-8 rounded-2xl bg-gradient-to-br from-white/[0.05] to-white/[0.02] border border-white/10 backdrop-blur-sm hover:border-white/20 hover:bg-white/[0.08] transition-all duration-500 text-center"
            >
              {/* Icon */}
              <div className="flex justify-center mb-4 text-white/80 group-hover:text-white/80 transition-colors">
                {iconMap[result.icon]}
              </div>

              {/* Value */}
              <div className="text-4xl lg:text-5xl font-bold text-white mb-2">
                {result.value}
              </div>

              {/* Label */}
              <div className="text-[#D4D4D8] text-sm">{result.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
