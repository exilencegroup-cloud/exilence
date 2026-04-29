"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesTechStackData } from "../../data/servicesData";
import { Cpu } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ServicesTechStack() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".tech-animate",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );

      gsap.fromTo(
        ".tech-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: EASE,
          scrollTrigger: {
            trigger: ".tech-grid",
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="tech-animate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
            <Cpu className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-[#D4D4D8]">Technology</span>
          </div>
          <h2 className="tech-animate text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {servicesTechStackData.title}
          </h2>
          <p className="tech-animate text-lg text-[#D4D4D8]">
            {servicesTechStackData.subtitle}
          </p>
        </div>

        {/* Tech Stack Grid */}
        <div className="tech-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicesTechStackData.stacks.map((stack, index) => (
            <div
              key={stack.category}
              className="tech-card p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500"
            >
              <h3 className="text-lg font-semibold text-white mb-4">
                {stack.category}
              </h3>
              <div className="flex flex-wrap gap-2">
                {stack.items.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1.5 text-sm text-white/70 bg-white/10 rounded-lg border border-white/10 hover:bg-white/20 transition-colors"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
