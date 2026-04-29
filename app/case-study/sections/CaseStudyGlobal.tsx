"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Globe } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyGlobalProps {
  data: any;
}

export default function CaseStudyGlobal({ data }: CaseStudyGlobalProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".global-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".location-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { scale: 0.8, opacity: 0 }, 
          { scale: 1, opacity: 1, duration: 0.6, delay: i * 0.1, ease: "back.out(1.7)", scrollTrigger: { trigger: card, start: "top 90%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-10 pointer-events-none">
        <div className="absolute inset-0 border border-white/20 rounded-full" />
        <div className="absolute inset-8 border border-white/10 rounded-full" />
        <div className="absolute inset-16 border border-white/5 rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="global-header text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6">
            <Globe className="w-4 h-4 text-white/70" />
            <span className="text-sm text-white/70">{data.label}</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-4">{data.title}</h2>
          <p className="text-[#D4D4D8] max-w-2xl mx-auto">{data.description}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 lg:gap-6 mb-12">
          {data.locations.map((location: any, i: number) => (
            <div 
              key={i}
              className="location-card group flex items-center gap-3 px-6 py-4 bg-white/[0.03] border border-white/10 rounded-xl hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500"
            >
              <span className="text-2xl">{location.flag}</span>
              <span className="text-white font-medium">{location.name}</span>
              {location.label && <span className="text-sm text-white/50">{location.label}</span>}
            </div>
          ))}
        </div>

        <p className="text-center text-white/50 text-sm">{data.note}</p>
      </div>
    </section>
  );
}
