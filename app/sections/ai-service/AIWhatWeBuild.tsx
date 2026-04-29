"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cloud, Bot, Building2, Brain, Workflow } from "lucide-react";
import { whatWeBuildData } from "../../data/aiServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  cloud: <Cloud className="w-8 h-8" />,
  bot: <Bot className="w-8 h-8" />,
  building: <Building2 className="w-8 h-8" />,
  brain: <Brain className="w-8 h-8" />,
  workflow: <Workflow className="w-8 h-8" />,
};

export default function AIWhatWeBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.querySelectorAll(".service-card");
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: EASE,
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>, index: number) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotateX = (y - centerY) / 20;
    const rotateY = (centerX - x) / 20;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = "perspective(1000px) rotateX(0) rotateY(0) scale(1)";
    setHoveredCard(null);
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-32 bg-[#0B0B0C]"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Section Header */}
        <div className="mb-16">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
            {whatWeBuildData.label}
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {whatWeBuildData.title}
          </h2>
        </div>

        {/* Cards Grid - 3 columns */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {whatWeBuildData.cards.map((card, index) => (
            <div
              key={index}
              className="service-card group relative p-8 bg-[#111111] border border-white/[0.08] rounded-2xl cursor-pointer transition-all duration-500"
              onMouseMove={(e) => handleMouseMove(e, index)}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={handleMouseLeave}
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Border glow on hover */}
              <div
                className={`absolute inset-0 rounded-2xl transition-opacity duration-500 ${
                  hoveredCard === index ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 50%, rgba(161,161,170,0.05) 100%)",
                }}
              />

              {/* Icon */}
              <div className="relative z-10 mb-6 text-white/80 transition-transform duration-500 group-hover:scale-110">
                {iconMap[card.icon]}
              </div>

              {/* Title */}
              <h3 className="relative z-10 text-xl font-semibold text-white mb-3">
                {card.title}
              </h3>

              {/* Description - always visible */}
              <p className="relative z-10 text-[#D4D4D8] text-sm leading-relaxed transition-all duration-500">
                {card.description}
              </p>

              {/* Expanded description on hover */}
              <div
                className={`relative z-10 mt-4 pt-4 border-t border-white/5 overflow-hidden transition-all duration-500 ${
                  hoveredCard === index
                    ? "max-h-20 opacity-100"
                    : "max-h-0 opacity-0"
                }`}
              >
                <span className="text-xs text-white/80 uppercase tracking-wider">
                  Learn more →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
