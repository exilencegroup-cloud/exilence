"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { Globe } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function GlobalPositioning() {
  const sectionRef = useRef<HTMLElement>(null);
  const countryRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".global-animate",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(
        countryRefs.current,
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
      className="relative py-24 bg-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="text-center mb-16">
          <div className="global-animate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
            <Globe className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-[#D4D4D8]">Global Presence</span>
          </div>
          <h2 className="global-animate text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {industriesData.globalPositioning.title}
          </h2>
          <p className="global-animate text-lg text-[#D4D4D8] mb-2">
            {industriesData.globalPositioning.description}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-6 mb-12">
          {industriesData.globalPositioning.countries.map((country, index) => (
            <div
              key={index}
              ref={(el) => {
                if (el) countryRefs.current[index] = el;
              }}
              className="px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
            >
              <span className="text-white font-medium">{country}</span>
            </div>
          ))}
        </div>

        <p className="global-animate text-center text-xl text-white/80">
          {industriesData.globalPositioning.tagline}
        </p>
      </div>
    </section>
  );
}
