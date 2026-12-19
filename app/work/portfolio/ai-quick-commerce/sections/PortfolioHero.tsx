"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface PortfolioHeroProps {
  data: {
    h1: string;
    headline: string;
    subtext: string;
  };
}

export default function PortfolioHero({ data }: PortfolioHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(".hero-h1",
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: EASE }
      );

      gsap.fromTo(".hero-headline",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.2, ease: EASE }
      );

      gsap.fromTo(".hero-subtext",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, delay: 0.4, ease: EASE }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center bg-[#0B0B0C] overflow-hidden"
    >
      {/* Image Background */}
      <div className="absolute inset-0">
        <img
          src="/images/pexels-julio-carballo-911306-4155910.webp"
          alt="Ecommerce shopping background"
          className="w-full h-full object-cover"
          style={{ opacity: 0.4 }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C]/85 via-[#111111]/85 to-[#0B0B0C]/85" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-20 text-center">
        <h1 className="hero-h1 text-[clamp(2.5rem,5vw,4rem)] font-bold text-white mb-6 leading-tight">
          {data.h1}
        </h1>
        <h2 className="hero-headline text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-8 leading-tight">
          {data.headline}
        </h2>
        <p className="hero-subtext text-lg text-[#A1A1AA] max-w-3xl mx-auto leading-relaxed">
          {data.subtext}
        </p>
      </div>
    </section>
  );
}
