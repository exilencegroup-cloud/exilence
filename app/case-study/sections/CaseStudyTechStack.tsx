"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cpu, Layers, Plug, Bot, Server } from "lucide-react";
import { TechStackData } from "../../types/contracts";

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
  data: TechStackData;
  designHints?: Record<string, any>;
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
    <section ref={sectionRef} className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="tech-header mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">Technology Stack</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8">
          <p className="text-[#D4D4D8] mb-6">{data.description}</p>
          <div className="flex flex-wrap gap-3">
            {(data.technologies || []).map((tech: string, i: number) => (
              <span key={i} className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-white/80">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
