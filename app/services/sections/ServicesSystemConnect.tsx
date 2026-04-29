"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesSystemConnectData } from "../../data/servicesData";
import { Brain, TrendingUp, Bot, Rocket, Box, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  brain: <Brain className="w-6 h-6 text-[#D4D4D8]" />,
  trending: <TrendingUp className="w-6 h-6 text-[#D4D4D8]" />,
  bot: <Bot className="w-6 h-6 text-[#D4D4D8]" />,
  rocket: <Rocket className="w-6 h-6 text-[#D4D4D8]" />,
  box: <Box className="w-6 h-6 text-[#D4D4D8]" />,
  sparkles: <Sparkles className="w-6 h-6 text-[#D4D4D8]" />,
};

export default function ServicesSystemConnect() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".system-animate",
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
        ".system-card",
        { scale: 0.9, opacity: 0, y: 20 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: ".system-grid",
            start: "top 80%",
          },
        }
      );

      // Connection lines animation
      gsap.fromTo(
        ".connection-line",
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 1,
          stagger: 0.2,
          ease: EASE,
          scrollTrigger: {
            trigger: ".system-grid",
            start: "top 70%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="system-animate text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {servicesSystemConnectData.title}
          </h2>
          <p className="system-animate text-xl text-[#D4D4D8] mb-2">
            {servicesSystemConnectData.subtitle}
          </p>
          <p className="system-animate text-lg text-white/80">
            {servicesSystemConnectData.description}
          </p>
        </div>

        {/* System Grid */}
        <div className="system-grid relative">
          {/* Connection lines (visible on lg+) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-px">
            <div className="connection-line absolute top-0 left-[16.66%] right-[16.66%] h-full bg-gradient-to-r from-transparent via-white/20 to-transparent origin-left" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {servicesSystemConnectData.layers.map((layer, index) => (
              <div
                key={layer.name}
                className="system-card relative p-6 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm text-center group hover:scale-105 hover:border-white/20 transition-transform duration-500"
              >
                {/* Connection dot */}
                <div className="hidden lg:block absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-white/40" />

                {/* Icon */}
                <div className="flex justify-center mb-4">{iconMap[layer.icon]}</div>

                {/* Name */}
                <h3 className="text-sm font-semibold text-white mb-1">
                  {layer.name}
                </h3>

                {/* Description */}
                <p className="text-xs text-white/80">{layer.description}</p>

                {/* Arrow for flow direction (except last) */}
                {index < servicesSystemConnectData.layers.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-2 transform -translate-y-1/2 translate-x-1/2 z-10">
                    <div className="w-4 h-4 border-t-2 border-r-2 border-white/30 rotate-45" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note */}
        <div className="system-animate text-center mt-12">
          <p className="text-[#D4D4D8] text-sm">
            A system builder, not a service provider
          </p>
        </div>
      </div>
    </section>
  );
}
