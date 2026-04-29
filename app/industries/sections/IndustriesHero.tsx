"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useAIConsultant } from "../../context/AIConsultantContext";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function IndustriesHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const { openChat } = useAIConsultant();
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      gsap.set(headlineRef.current, { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)" });
      gsap.set(subtextRef.current, { y: 0, opacity: 1 });
      gsap.set(imageRef.current, { scale: 1, opacity: 1 });
      gsap.set(overlayRef.current, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      // Text animations
      gsap.fromTo(headlineRef.current,
        { y: 80, opacity: 0, clipPath: "inset(100% 0 0 0)" },
        { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: EASE }
      );
      gsap.fromTo(subtextRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: EASE }
      );

      // Image reveal with cinematic feel
      gsap.fromTo(imageRef.current,
        { scale: 1.2, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1.5, delay: 0.2, ease: EASE }
      );

      // Parallax effect on image
      gsap.to(imageRef.current, {
        y: -80,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      // Overlay darkens slightly on scroll
      gsap.to(overlayRef.current, {
        backgroundColor: "rgba(11, 11, 12, 0.85)",
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "50% top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center bg-[#0B0B0C]"
    >
      {/* Cinematic Image Background - Right Side */}
      <div className="absolute inset-0 md:left-[30%] lg:left-[40%] overflow-hidden">
        <div
          ref={imageRef}
          className="absolute inset-0 w-full h-full"
        >
          <Image
            src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&h=1600&fit=crop"
            alt="AI-powered business automation and growth systems for ecommerce, SaaS, startups, agencies, and enterprises across global markets"
            fill
            className="object-cover object-center"
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
            quality={60}
            placeholder="blur"
            blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCgAB//2Q=="
          />

          {/* Gradient overlays for cinematic effect */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/30 to-transparent opacity-90" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/60 to-transparent" />
          <div className="absolute inset-0 bg-[#0B0B0C]/40" />
          {/* Mobile darker overlay for text readability */}
          <div className="lg:hidden absolute inset-0 bg-[#0B0B0C]/60" />
        </div>

        {/* Cinematic dark overlay */}
        <div
          ref={overlayRef}
          className="absolute inset-0 bg-[#0B0B0C]/70 transition-all duration-700"
        />
      </div>

      {/* Grain overlay - full section */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none z-10">
        <svg className="w-full h-full">
          <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch"/></filter>
          <rect width="100%" height="100%" filter="url(#noise)" />
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-6 lg:px-20 py-32">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* LEFT: Text Content */}
          <div className="space-y-8 max-w-2xl">
            {/* Label */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-4">
              <span className="w-2 h-2 rounded-full bg-[#A1A1AA] animate-pulse" />
              <span className="text-sm text-[#D4D4D8]">Industries We Serve</span>
            </div>

            <h1 className="sr-only">{industriesData.hero.h1}</h1>

            <h2
              ref={headlineRef}
              className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold text-white leading-[1.1] tracking-tight"
            >
              {industriesData.hero.headline}
            </h2>

            <p
              ref={subtextRef}
              className="text-lg lg:text-xl text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              {industriesData.hero.subtext}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4 pt-4">
              <a
                href={industriesData.hero.cta[0].href}
                className="group inline-flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
              >
                {industriesData.hero.cta[0].text}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
              <button
                onClick={openChat}
                className="group inline-flex items-center gap-2 px-6 py-3 md:px-8 md:py-4 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-500"
              >
                {industriesData.hero.cta[1].text}
                <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            </div>
          </div>

          {/* RIGHT: Empty - image covers this area naturally */}
          <div className="hidden lg:block" />
        </div>
      </div>

      {/* Cinematic vignette */}
      <div className="absolute inset-0 pointer-events-none z-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#0B0B0C_100%)] opacity-40" />
      </div>
    </section>
  );
}
