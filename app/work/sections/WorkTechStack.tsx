"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workTechStackData } from "../../data/workData";
import { Cpu, Workflow, Code, Database, Plug, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  "AI Models": Cpu,
  Automation: Workflow,
  Development: Code,
  "Data & Analytics": Database,
  Integrations: Plug,
};

export default function WorkTechStack() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".techstack-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".tech-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: card, start: "top 90%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="techstack-header mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">Technology</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white">{workTechStackData.title}</h2>
          <p className="mt-4 text-lg text-[#D4D4D8]">{workTechStackData.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {workTechStackData.stacks.map((stack, i) => {
            const Icon = iconMap[stack.category] || Cpu;
            return (
              <div
                key={i}
                className="tech-card bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:border-pink-500/30 hover:bg-white/[0.05] transition-all duration-500 group"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-pink-500/10 rounded-xl group-hover:bg-pink-500/20 transition-colors">
                    <Icon className="w-6 h-6 text-pink-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{stack.category}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {stack.items.map((item, j) => (
                    <span
                      key={j}
                      className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm text-white/70"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
