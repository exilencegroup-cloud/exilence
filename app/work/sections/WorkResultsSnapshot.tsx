"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workResultsData } from "../../data/workData";
import { BarChart3, Zap, Clock, DollarSign, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  chart: BarChart3,
  zap: Zap,
  clock: Clock,
  dollar: DollarSign,
};

export default function WorkResultsSnapshot() {
  const sectionRef = useRef<HTMLElement>(null);
  const countRef = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".results-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".result-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card,
          { y: 50, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.7, delay: i * 0.1, ease: "back.out(1.7)", scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 via-transparent to-green-500/5 pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="results-header mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">Results</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white">{workResultsData.title}</h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {workResultsData.results.map((result, i) => {
            const Icon = iconMap[result.icon] || BarChart3;
            return (
              <div
                key={i}
                className="result-card bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-center hover:border-green-500/30 hover:bg-white/[0.05] transition-all duration-500 group"
              >
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-green-500/10 rounded-2xl group-hover:bg-green-500/20 transition-colors">
                  <Icon className="w-8 h-8 text-green-400" />
                </div>
                <div
                  ref={(el) => { countRef.current[i] = el; }}
                  className="text-5xl lg:text-6xl font-bold text-white mb-3"
                >
                  {result.value}
                </div>
                <div className="text-[#D4D4D8]">{result.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
