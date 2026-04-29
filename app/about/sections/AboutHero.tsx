"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { heroData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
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
      className="relative min-h-screen flex items-center bg-[#0B0B0C] overflow-hidden"
    >
      {/* Cinematic Image Background - Right Side */}
      <div className="absolute inset-0 lg:left-[40%] overflow-hidden">
        <div 
          ref={imageRef}
          className="absolute inset-0 w-full h-full"
        >
          {/* Placeholder image - professional team/office photo from Unsplash */}
          <Image
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=1600&fit=crop&q=80"
            alt="Team working in modern office"
            fill
            className="object-cover object-center"
            priority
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* LEFT: Text Content */}
          <div className="space-y-8 max-w-2xl">
            <h1 className="sr-only">{heroData.h1}</h1>
            
            <h2 
              ref={headlineRef} 
              className="text-[clamp(2.5rem,5vw,4.5rem)] font-bold text-white leading-[1.1] tracking-tight"
            >
              {heroData.headline}
            </h2>
            
            <p 
              ref={subtextRef} 
              className="text-lg lg:text-xl text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              {heroData.subtext}
            </p>

            {/* Optional: Add a stat or tagline */}
            <div className="flex items-center gap-6 pt-4">
              <div className="h-px w-16 bg-white/30" />
              <span className="text-sm text-white/50 uppercase tracking-widest">Est. 2020</span>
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
