"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { techStackData } from "../../data/aiServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AITechStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const items = gridRef.current?.querySelectorAll(".tech-item");
      if (items) {
        gsap.fromTo(
          items,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.05,
            ease: EASE,
            scrollTrigger: {
              trigger: gridRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Group technologies by category
  const grouped = techStackData.technologies.reduce((acc, tech) => {
    if (!acc[tech.category]) acc[tech.category] = [];
    acc[tech.category].push(tech);
    return acc;
  }, {} as Record<string, typeof techStackData.technologies>);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
            {techStackData.label}
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {techStackData.title}
          </h2>
        </div>

        {/* Categories */}
        <div ref={gridRef} className="space-y-12">
          {Object.entries(grouped).map(([category, technologies]) => (
            <div key={category}>
              <h3 className="text-lg font-semibold text-[#D4D4D8] mb-6 uppercase tracking-wider">
                {category}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {technologies.map((tech, index) => (
                  <div
                    key={index}
                    className="tech-item group relative px-6 py-4 bg-[#111111] border border-white/[0.08] rounded-lg text-center cursor-pointer transition-all duration-500 hover:border-white/30"
                  >
                    <span className="text-white/80 group-hover:text-white transition-colors duration-500 font-medium">
                      {tech.name}
                    </span>
                    <div className="absolute inset-0 rounded-lg bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
