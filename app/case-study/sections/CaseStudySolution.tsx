"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bot, Workflow, MessageSquare, Network, Check } from "lucide-react";
import { SolutionData } from "../../types/contracts";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  support: MessageSquare,
  automation: Workflow,
  sales: Bot,
  orchestration: Network
};

interface CaseStudySolutionProps {
  data: SolutionData;
  designHints?: any;
}

export default function CaseStudySolution({ data, designHints }: CaseStudySolutionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // Only run GSAP animations on client side
    if (typeof window === 'undefined') return;
    
    const ctx = gsap.context(() => {
      gsap.fromTo(".solution-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".solution-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { y: 50, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.7, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-[#0B0B0C] py-20 lg:py-24">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-green-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="solution-header mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-green-400">Solution</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data?.title}</h2>
          <p className="mt-4 text-lg text-[#D4D4D8] max-w-3xl mx-auto">{data?.description}</p>
        </div>

        {/* Solution Components Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(data?.components || []).map((component: any, i: number) => {
            const Icon = iconMap[component?.icon] || Bot;
            return (
              <div 
                key={i}
                className="solution-card group bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-green-500/30 hover:bg-white/[0.05] transition-all duration-500"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-14 h-14 flex items-center justify-center bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                    <Icon className="w-7 h-7 text-green-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{component?.title}</h3>
                    <p className="text-[#D4D4D8]">{component?.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* SEO Keywords */}
        <div className="mt-12 flex flex-wrap justify-center gap-3 lg:mt-14">
          {(data?.keywords || []).map((keyword: string, i: number) => (
            <span key={i} className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-white/80">
              {keyword}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
