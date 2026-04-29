"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { globalPresenceData } from "../../data/contactData";
import { Globe } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function GlobalPresence() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".global-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const locations = sectionRef.current?.querySelectorAll(".location-card");
      locations?.forEach((loc, i) => {
        gsap.fromTo(loc, 
          { scale: 0.8, opacity: 0 }, 
          { 
            scale: 1, 
            opacity: 1, 
            duration: 0.6, 
            delay: i * 0.1, 
            ease: "back.out(1.7)",
            scrollTrigger: { trigger: loc, start: "top 85%" }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      {/* Background Globe Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-10 pointer-events-none">
        <div className="absolute inset-0 border border-white/20 rounded-full" />
        <div className="absolute inset-8 border border-white/10 rounded-full" />
        <div className="absolute inset-16 border border-white/5 rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="global-header text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6">
            <Globe className="w-4 h-4 text-white/70" />
            <span className="text-sm text-white/70">Global Reach</span>
          </div>
          <h2 className="text-[clamp(1.8rem,3vw,2.5rem)] font-bold text-white mb-4">
            {globalPresenceData.title}
          </h2>
          <p className="text-[#D4D4D8] max-w-2xl mx-auto">
            {globalPresenceData.description}
          </p>
        </div>

        {/* Location Cards */}
        <div className="flex flex-wrap justify-center gap-4 lg:gap-6">
          {globalPresenceData.locations.map((location, i) => (
            <div 
              key={i}
              className="location-card group flex items-center gap-3 px-6 py-4 bg-white/[0.03] border border-white/10 rounded-xl hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500 cursor-default"
            >
              <span className="text-2xl">{location.flag}</span>
              <span className="text-white font-medium group-hover:text-white/80 transition-colors">{location.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
