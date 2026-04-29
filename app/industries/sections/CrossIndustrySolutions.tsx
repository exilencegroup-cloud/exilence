"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function CrossIndustrySolutions() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cross-title",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(
        cardRefs.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 bg-gradient-to-b from-[#0B0B0C] via-[#0A0A0B] to-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="text-center mb-16">
          <div className="cross-title inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-[#D4D4D8]">Cross-Industry</span>
          </div>
          <h2 className="cross-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {industriesData.crossIndustry.title}
          </h2>
          <p className="cross-title text-lg text-[#D4D4D8]">
            {industriesData.crossIndustry.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {industriesData.crossIndustry.solutions.map((solution, index) => (
            <div
              key={index}
              ref={(el) => {
                if (el) cardRefs.current[index] = el;
              }}
              className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 text-center"
            >
              <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6 text-[#D4D4D8]" />
              </div>
              <p className="text-white font-medium">{solution}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
