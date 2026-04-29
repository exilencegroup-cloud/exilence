"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function WorkCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Content fade in
      gsap.fromTo(
        contentRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Glow pulse animation
      gsap.to(glowRef.current, {
        opacity: 0.3,
        scale: 1.1,
        duration: 3,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleClick = () => {
    const ctaSection = document.getElementById("final-cta");
    if (ctaSection) {
      ctaSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-32 lg:py-48 bg-[#0D0D0D] overflow-hidden"
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0D0D] to-[#0A0A0A]" />

      {/* Glow effect */}
      <div
        ref={glowRef}
        className="absolute w-[600px] h-[600px] rounded-full opacity-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,240,255,0.08) 0%, transparent 60%)",
          filter: "blur(100px)",
          top: "50%",
          left: "50%",
          marginLeft: "-300px",
          marginTop: "-300px",
        }}
      />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), 
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Content */}
      <div
        ref={contentRef}
        className="relative z-10 flex flex-col items-center text-center px-6 max-w-4xl mx-auto"
      >
        {/* Main heading */}
        <h2 className="text-[clamp(2.5rem,6vw,4.5rem)] font-bold text-white leading-tight">
          Let&apos;s Build
          <br />
          <span className="text-[#00F0FF]">the Future</span>
        </h2>

        {/* Subtext */}
        <p className="mt-6 text-lg lg:text-xl text-[#D4D4D8] max-w-2xl">
          Transform your business with intelligent systems that anticipate,
          adapt, and evolve.
        </p>

        {/* CTA Button */}
        <button
          onClick={handleClick}
          className="group mt-10 relative inline-flex items-center gap-3 px-8 py-4 rounded-full border border-white/20 text-white font-medium transition-all duration-500 hover:border-[#00F0FF]/50 hover:bg-[#00F0FF]/5"
        >
          {/* Glow effect on hover */}
          <span className="absolute inset-0 rounded-full bg-[#00F0FF]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />

          <span className="relative">Get in Touch</span>
          <ArrowUpRight className="relative w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
        </button>

        {/* Decorative line */}
        <div className="mt-16 w-full max-w-xs h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Additional info */}
        <p className="mt-8 text-sm text-[#D4D4D8]">
          Ready when you are.
        </p>
      </div>

      {/* Corner accents */}
      <div className="absolute bottom-8 left-8 w-16 h-16 border-l border-b border-white/[0.06]" />
      <div className="absolute bottom-8 right-8 w-16 h-16 border-r border-b border-white/[0.06]" />
    </section>
  );
}
