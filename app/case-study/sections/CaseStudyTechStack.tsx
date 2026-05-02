"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cpu, Layers, Plug, Bot, Server } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  "AI Models": Cpu,
  "Automation": Layers,
  "Integrations": Plug,
  "Agent Frameworks": Bot,
  "Backend": Server
};

interface CaseStudyTechStackProps {
  data: any;
  designHints?: any;
}

export default function CaseStudyTechStack({ data, designHints }: CaseStudyTechStackProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".tech-header", 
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
        <div className="tech-header text-center mb-16">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">{data.label}</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.categories.map((category: any, i: number) => {
            const Icon = iconMap[category.title] || Server;
            return (
              <div 
                key={i}
                className="tech-card bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all duration-500"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-white/10 rounded-lg">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white">{category.title}</h3>
                </div>
                <ul className="space-y-3">
                  {category.items.map((item: string, j: number) => (
                    <li key={j} className="flex items-center gap-3 text-[#D4D4D8]">
                      <span className="w-1.5 h-1.5 bg-white/50 rounded-full" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
