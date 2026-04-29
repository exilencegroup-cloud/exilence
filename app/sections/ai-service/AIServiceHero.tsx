"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroData } from "../../data/aiServiceData";
import { ArrowLeft } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AIServiceHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      gsap.set(headlineRef.current, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)" });
      gsap.set(subtextRef.current, { y: 0, opacity: 1 });
      gsap.set(ctaRef.current?.children || [], { y: 0, opacity: 1 });
      gsap.set(visualRef.current, { scale: 1, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      // Headline mask reveal (bottom → up)
      gsap.fromTo(
        headlineRef.current,
        { y: 80, opacity: 0, clipPath: "inset(100% 0 0 0)" },
        {
          y: 0,
          opacity: 1,
          clipPath: "inset(0% 0 0 0)",
          duration: 1.2,
          ease: EASE,
        }
      );

      // Subtext fade with delay
      gsap.fromTo(
        subtextRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.2,
          ease: EASE,
        }
      );

      // CTAs staggered
      const ctaButtons = ctaRef.current?.querySelectorAll("button");
      if (ctaButtons) {
        gsap.fromTo(
          ctaButtons,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            delay: 0.4,
            ease: EASE,
          }
        );
      }

      // Background parallax drift
      gsap.to(visualRef.current, {
        y: -50,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center bg-[#0B0B0C] overflow-hidden"
    >
      {/* Grain overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <svg className="w-full h-full">
          <filter id="noise">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.8"
              numOctaves="4"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* Glow behind headline */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-white/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-white/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-20 py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* LEFT: Text Content */}
          <div className="space-y-8">
            {/* Back to Services Link */}
            <Link
              href="/services"
              className="inline-flex items-center gap-2 text-sm text-[#D4D4D8] hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Services
            </Link>

            {/* H1 - SEO optimized (hidden visually but present) */}
            <h1 className="sr-only">{heroData.h1}</h1>

            {/* Visual Headline */}
            <h2
              ref={headlineRef}
              className="text-[clamp(2.5rem,5vw,4rem)] font-bold text-white leading-[1.1] tracking-tight"
            >
              {heroData.headline}
            </h2>

            {/* Subtext */}
            <p
              ref={subtextRef}
              className="text-lg text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              {heroData.subtext}
            </p>

            {/* CTAs */}
            <div ref={ctaRef} className="flex flex-wrap gap-4 pt-4">
              <button className="px-6 py-3 md:px-8 md:py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105">
                {heroData.cta1}
              </button>
              <button className="px-6 py-3 md:px-8 md:py-4 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-500">
                {heroData.cta2}
              </button>
            </div>
          </div>

          {/* RIGHT: Abstract AI Visual */}
          <div ref={visualRef} className="relative h-[500px] md:h-[550px] lg:h-[600px]">
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Central node */}
              <div className="relative w-72 h-72">
                {/* Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-gray-500/20 rounded-full blur-xl" />
                <div className="absolute inset-4 bg-[#111111] rounded-full border border-white/10" />

                {/* Data points - orbiting container */}
                <div className="absolute inset-0 animate-spin-slow">
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
                    <div
                      key={i}
                      className="absolute w-2 h-2 bg-white/40 rounded-full"
                      style={{
                        top: "50%",
                        left: "50%",
                        transform: `rotate(${angle}deg) translateX(110px)`,
                        marginLeft: "-4px",
                        marginTop: "-4px",
                      }}
                    />
                  ))}
                </div>

                {/* Center icon - Architecture/Layers */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-14 h-14 text-white/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                </div>
              </div>

              {/* Outer rings - counter rotating */}
              <div className="absolute w-96 h-96 border border-white/10 rounded-full animate-spin-reverse" />
              <div className="absolute w-[28rem] h-[28rem] border border-white/5 rounded-full animate-spin-slow" />

              {/* Grid */}
              <svg className="absolute inset-0 w-full h-full opacity-10">
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* CSS for orbit animation */}
      <style jsx>{`
        @keyframes spin-slow {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }
        @keyframes spin-reverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }
        .animate-spin-slow {
          animation: spin-slow 60s linear infinite;
        }
        .animate-spin-reverse {
          animation: spin-reverse 80s linear infinite;
        }
      `}</style>
    </section>
  );
}
