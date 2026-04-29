"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ChevronDown } from "lucide-react";

export default function WorkHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const aiGlowRef = useRef<HTMLDivElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Main title animation
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          delay: 0.2,
        }
      );

      // Subtitle animation
      gsap.fromTo(
        subtitleRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.5,
        }
      );

      // AI glow shimmer animation
      gsap.to(aiGlowRef.current, {
        opacity: 0.15,
        duration: 2,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
        delay: 0.8,
      });

      // Scroll indicator animation
      gsap.fromTo(
        scrollIndicatorRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.6,
          delay: 1.2,
        }
      );

      // Continuous scroll indicator pulse
      const scrollArrow = scrollIndicatorRef.current?.querySelector(".scroll-arrow");
      if (scrollArrow) {
        gsap.to(scrollArrow, {
          y: 8,
          duration: 1.2,
          ease: "power2.inOut",
          yoyo: true,
          repeat: -1,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleScrollClick = () => {
    const caseListSection = document.getElementById("case-list");
    if (caseListSection) {
      caseListSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full flex flex-col items-center justify-center bg-[#0A0A0A] overflow-hidden"
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-transparent to-[#0A0A0A] opacity-50" />

      {/* Grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), 
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "100px 100px",
        }}
      />

      {/* AI Glow Element - Subtle presence */}
      <div
        ref={aiGlowRef}
        className="absolute w-[400px] h-[400px] rounded-full opacity-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,240,255,0.1) 0%, transparent 70%)",
          filter: "blur(60px)",
        }}
      />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Main Title */}
        <h1
          ref={titleRef}
          className="text-[clamp(4rem,15vw,12rem)] font-bold tracking-tighter leading-none text-white"
          style={{ letterSpacing: "-0.04em" }}
        >
          WORK
        </h1>

        {/* Subtitle */}
        <p
          ref={subtitleRef}
          className="mt-6 text-[clamp(1rem,2vw,1.5rem)] text-[#D4D4D8] tracking-widest uppercase"
        >
          Selected Case Studies
        </p>

        {/* Decorative line */}
        <div className="mt-8 w-24 h-px bg-gradient-to-r from-transparent via-[#00F0FF] to-transparent opacity-50" />
      </div>

      {/* Scroll Indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 cursor-pointer opacity-0"
        onClick={handleScrollClick}
      >
        <span className="text-xs text-[#D4D4D8] tracking-widest uppercase">
          Scroll
        </span>
        <div className="scroll-arrow text-[#D4D4D8]">
          <ChevronDown className="w-5 h-5" />
        </div>
      </div>

      {/* Corner accents */}
      <div className="absolute top-8 left-8 w-12 h-12 border-l border-t border-white/[0.08]" />
      <div className="absolute top-8 right-8 w-12 h-12 border-r border-t border-white/[0.08]" />
      <div className="absolute bottom-8 left-8 w-12 h-12 border-l border-b border-white/[0.08]" />
      <div className="absolute bottom-8 right-8 w-12 h-12 border-r border-b border-white/[0.08]" />
    </section>
  );
}
