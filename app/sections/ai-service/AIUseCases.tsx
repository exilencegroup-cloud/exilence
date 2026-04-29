"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ShoppingCart, Users, Bot, BookOpen, Globe } from "lucide-react";
import { useCasesData } from "../../data/aiServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  ecommerce: <ShoppingCart className="w-6 h-6" />,
  crm: <Users className="w-6 h-6" />,
  copilot: <Bot className="w-6 h-6" />,
  knowledge: <BookOpen className="w-6 h-6" />,
  saas: <Globe className="w-6 h-6" />,
};

export default function AIUseCases() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredCase, setHoveredCase] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const container = containerRef.current;
      if (!container) return;

      const scrollWidth = container.scrollWidth - window.innerWidth;

      gsap.to(container, {
        x: -scrollWidth,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${scrollWidth}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen lg:h-screen md:h-auto bg-[#0B0B0C] overflow-hidden"
    >
      {/* Section Header - Fixed on desktop, static on mobile/tablet */}
      <div className="absolute top-0 left-0 right-0 z-20 px-6 lg:px-20 py-16 bg-gradient-to-b from-[#0B0B0C] via-[#0B0B0C] to-transparent md:static md:bg-transparent md:py-12">
        <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
          {useCasesData.label}
        </span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white max-w-2xl">
          {useCasesData.title}
        </h2>
      </div>

      {/* Horizontal Scroll Container - Desktop Only */}
      <div
        ref={containerRef}
        className="hidden lg:flex items-center h-full pl-20 pt-32"
        style={{ width: "fit-content" }}
      >
        {useCasesData.cases.map((useCase, index) => (
          <div
            key={index}
            className="relative flex-shrink-0 w-[400px] h-[500px] mx-4 group cursor-pointer"
            onMouseEnter={() => setHoveredCase(index)}
            onMouseLeave={() => setHoveredCase(null)}
          >
            <div
              className={`relative h-full bg-[#111111] border border-white/[0.08] rounded-2xl p-8 transition-all duration-700 ${
                hoveredCase === index ? "scale-105" : "scale-100"
              }`}
              style={{ transformOrigin: "center center" }}
            >
              {/* Background gradient on hover */}
              <div
                className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
                  hoveredCase === index ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%, rgba(161,161,170,0.05) 100%)",
                }}
              />

              {/* Icon */}
              <div className="relative z-10 mb-6 text-white/80">
                {iconMap[
                  ["ecommerce", "crm", "copilot", "knowledge", "saas"][index]
                ]}
              </div>

              {/* Title */}
              <h3 className="relative z-10 text-2xl font-bold text-white mb-4">
                {useCase.title}
              </h3>

              {/* Description */}
              <p className="relative z-10 text-[#D4D4D8] leading-relaxed mb-8">
                {useCase.description}
              </p>

              {/* Stats overlay - appears on hover */}
              <div
                className={`absolute bottom-8 left-8 right-8 transition-all duration-500 ${
                  hoveredCase === index
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4"
                }`}
              >
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6">
                  <div className="text-3xl font-bold text-white/80">
                    {useCase.stat}
                  </div>
                  <div className="text-sm text-[#D4D4D8] mt-1">
                    {useCase.statLabel}
                  </div>
                </div>
              </div>

              {/* Index number */}
              <div className="absolute top-8 right-8 text-6xl font-bold text-white/5">
                0{index + 1}
              </div>
            </div>
          </div>
        ))}

        {/* End spacer */}
        <div className="flex-shrink-0 w-20" />
      </div>

      {/* Mobile/Tablet Grid Layout */}
      <div className="lg:hidden px-6 md:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {useCasesData.cases.map((useCase, index) => (
            <div
              key={index}
              className="relative group cursor-pointer"
              onMouseEnter={() => setHoveredCase(index)}
              onMouseLeave={() => setHoveredCase(null)}
            >
              <div
                className={`relative h-auto min-h-[300px] bg-[#111111] border border-white/[0.08] rounded-2xl p-6 transition-all duration-700 ${
                  hoveredCase === index ? "scale-105" : "scale-100"
                }`}
              >
                {/* Background gradient on hover */}
                <div
                  className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
                    hoveredCase === index ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%, rgba(161,161,170,0.05) 100%)",
                  }}
                />

                {/* Icon */}
                <div className="relative z-10 mb-4 text-white/80">
                  {iconMap[
                    ["ecommerce", "crm", "copilot", "knowledge", "saas"][index]
                  ]}
                </div>

                {/* Title */}
                <h3 className="relative z-10 text-xl font-bold text-white mb-3">
                  {useCase.title}
                </h3>

                {/* Description */}
                <p className="relative z-10 text-[#D4D4D8] text-sm leading-relaxed mb-4">
                  {useCase.description}
                </p>

                {/* Stats overlay - always visible on mobile/tablet */}
                <div className="relative z-10 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-4">
                  <div className="text-2xl font-bold text-white/80">
                    {useCase.stat}
                  </div>
                  <div className="text-xs text-[#D4D4D8] mt-1">
                    {useCase.statLabel}
                  </div>
                </div>

                {/* Index number */}
                <div className="absolute top-6 right-6 text-4xl font-bold text-white/5">
                  0{index + 1}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress indicator - Desktop Only */}
      <div className="hidden lg:flex absolute bottom-8 left-1/2 -translate-x-1/2 gap-2 z-20">
        {useCasesData.cases.map((_, index) => (
          <div
            key={index}
            className="w-12 h-1 bg-white/30 rounded-full overflow-hidden"
          >
            <div
              className="h-full bg-white/60 transition-all duration-300"
              style={{
                width: hoveredCase === index ? "100%" : "0%",
              }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
