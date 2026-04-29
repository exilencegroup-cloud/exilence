"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { workHeroData } from "../../data/workData";
import { ArrowRight, Sparkles } from "lucide-react";
import { useAIConsultant } from "../../context/AIConsultantContext";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function WorkHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const { openChat } = useAIConsultant();
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      gsap.set(headlineRef.current, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)" });
      gsap.set(subtextRef.current, { y: 0, opacity: 1 });
      gsap.set(ctaRef.current?.children || [], { y: 0, opacity: 1 });
      gsap.set(imageRef.current, { scale: 1, opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(headlineRef.current,
        { y: 80, opacity: 0, clipPath: "inset(100% 0 0 0)" },
        { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: EASE }
      );
      gsap.fromTo(subtextRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: EASE }
      );
      gsap.fromTo(ctaRef.current?.children || [],
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, delay: 0.4, ease: EASE }
      );
      gsap.fromTo(imageRef.current,
        { scale: 1.1, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.5, delay: 0.3, ease: EASE }
      );

      gsap.to(imageRef.current, {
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
      {/* Background Image */}
      <div className="absolute inset-0 md:left-[30%] lg:left-[40%] overflow-hidden">
        <div ref={imageRef} className="absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=1600&fit=crop&q=80"
            alt="AI-powered data analytics dashboard showing real-time insights and metrics for business intelligence"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/50 to-transparent opacity-95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/70 to-transparent" />
          {/* Mobile darker overlay for text readability */}
          <div className="lg:hidden absolute inset-0 bg-[#0B0B0C]/60" />
        </div>
      </div>

      {/* Grain Overlay */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-10">
        <svg className="w-full h-full">
          <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch"/></filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-20 py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Left: Text Content */}
          <div className="space-y-8">
            <h1 className="sr-only">{workHeroData.h1}</h1>

            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
              <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
              <span className="text-sm text-white/70">Case Studies</span>
            </div>

            <h2
              ref={headlineRef}
              className="text-[clamp(2.5rem,5vw,4rem)] font-bold text-white leading-[1.1] tracking-tight"
            >
              {workHeroData.headline}
            </h2>

            <p
              ref={subtextRef}
              className="text-lg text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              {workHeroData.subtext}
            </p>

            {/* CTAs */}
            <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => {
                  const element = document.getElementById('featured-casestudies');
                  if (element) {
                    element.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="group flex items-center justify-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
              >
                {workHeroData.primaryCta}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button onClick={openChat} className="group flex items-center justify-center gap-2 px-6 py-3 md:px-8 md:py-4 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-500">
                {workHeroData.secondaryCta}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Right: Empty for image visibility */}
          <div className="hidden lg:block" />
        </div>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none z-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,#0B0B0C_100%)] opacity-60" />
      </div>
    </section>
  );
}
