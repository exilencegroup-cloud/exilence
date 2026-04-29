"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Globe } from "lucide-react";
import { globalData } from "../../data/intelligenceServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function IntelligenceGlobalPositioning() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div
          ref={contentRef}
          className="text-center max-w-3xl mx-auto"
        >
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
            {globalData.label}
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-8">
            {globalData.title}
          </h2>
          <p className="text-lg text-[#D4D4D8] mb-12">{globalData.description}</p>

          {/* Countries */}
          <div className="flex flex-wrap justify-center gap-4">
            {globalData.countries.map((country, index) => (
              <div
                key={index}
                className="flex items-center gap-2 px-6 py-3 bg-[#111111] border border-white/[0.08] rounded-full"
              >
                <Globe className="w-4 h-4 text-white/80" />
                <span className="text-white font-medium">{country}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
