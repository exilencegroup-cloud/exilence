"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesGridData } from "../../data/servicesData";
import { ArrowRight, Box, Brain, Layers3, TrendingUp, Bot, Rocket, Palette, Workflow } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  box: <Box className="w-6 h-6 text-[#D4D4D8]" />,
  brain: <Brain className="w-6 h-6 text-[#D4D4D8]" />,
  layers: <Layers3 className="w-6 h-6 text-[#D4D4D8]" />,
  trending: <TrendingUp className="w-6 h-6 text-[#D4D4D8]" />,
  bot: <Bot className="w-6 h-6 text-[#D4D4D8]" />,
  rocket: <Rocket className="w-6 h-6 text-[#D4D4D8]" />,
  palette: <Palette className="w-6 h-6 text-[#D4D4D8]" />,
  workflow: <Workflow className="w-6 h-6 text-[#D4D4D8]" />,
};

export default function ServicesGrid() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".service-card",
        { y: 60, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services-grid"
      className="relative py-16 md:py-20 lg:py-24 bg-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {servicesGridData.title}
          </h2>
          <p className="text-lg text-[#D4D4D8] max-w-2xl mx-auto">
            Comprehensive AI solutions tailored to your business needs
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicesGridData.services.map((service) => (
            <a
              key={service.id}
              href={`/services/${service.id}`}
              className="service-card group p-6 md:p-8 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:scale-[1.02] hover:border-white/20 transition-all duration-500"
            >
              {/* Icon */}
              <div className="mb-6">{iconMap[service.icon]}</div>

              {/* Name */}
              <h3 className="text-xl font-bold text-white mb-3 group-hover:text-white/90 transition-colors">
                {service.name}
              </h3>

              {/* Description */}
              <p className="text-[#D4D4D8] text-sm leading-relaxed mb-4">
                {service.description}
              </p>

              {/* Outcome */}
              <div className="flex items-center gap-2 mb-6">
                <span className="text-xs text-white/80">Outcome:</span>
                <span className="text-sm font-medium text-white">
                  {service.outcome}
                </span>
              </div>

              {/* CTA */}
              <div className="flex items-center gap-2 text-sm font-medium text-white/70 group-hover:text-white transition-colors">
                {service.cta}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
