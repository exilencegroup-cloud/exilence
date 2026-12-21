"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { ArrowRight, Building2, Globe, Briefcase } from "lucide-react";
import { HeroData } from "../../types/contracts";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyHeroProps {
  data: HeroData;
  designHints?: Record<string, any>;
}

export default function CaseStudyHero({ data, designHints }: CaseStudyHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subtextRef = useRef<HTMLParagraphElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(headlineRef.current, 
        { y: 80, opacity: 0, clipPath: "inset(100% 0 0 0)" }, 
        { y: 0, opacity: 1, clipPath: "inset(0% 0 0 0)", duration: 1.2, ease: EASE }
      );
      gsap.fromTo(subtextRef.current, 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: EASE }
      );
      gsap.fromTo(statsRef.current?.children || [], 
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
      <div className="absolute inset-0 lg:left-[40%] overflow-hidden">
        <div ref={imageRef} className="absolute inset-0 w-full h-full">
          <Image
            src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&h=1600&fit=crop&q=80"
            alt="AI automation system visualization"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/50 to-transparent opacity-95" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/70 to-transparent" />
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
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-4 py-14 sm:px-6 lg:px-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center min-h-[60vh] lg:min-h-screen">
          {/* Left: Text Content */}
          <div className="space-y-8">
            <h1 className="sr-only">{data.h1}</h1>

            {/* Case Study Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-white/70">Solution blueprint</span>
            </div>

            <h2
              ref={headlineRef}
              className="text-[clamp(2.5rem,5vw,4rem)] font-bold text-white leading-[1.1] tracking-tight"
            >
              {data.headline}
            </h2>

            <p
              ref={subtextRef}
              className="text-lg text-[#D4D4D8] max-w-xl leading-relaxed"
            >
              {data.subtext}
            </p>

            {/* Client Info */}
            <div className="flex flex-wrap gap-4 pt-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                <Briefcase className="w-4 h-4 text-white/50" />
                <span className="text-sm text-white/70">{data.clientInfo.type}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                <Building2 className="w-4 h-4 text-white/50" />
                <span className="text-sm text-white/70">{data.clientInfo.industry}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-lg">
                <Globe className="w-4 h-4 text-white/50" />
                <span className="text-sm text-white/70">{data.clientInfo.location}</span>
              </div>
            </div>

            {/* CTA */}
            <a
              href="/ai-automation-opportunity-finder"
              className="group mt-4 flex items-center gap-2 rounded-lg bg-white px-8 py-4 font-semibold text-[#0B0B0C] transition-all duration-500 hover:scale-105 hover:bg-[#A1A1AA]"
            >
              Get your free AI automation report
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </div>

          {/* Right: Stats */}
          <div ref={statsRef} className="hidden lg:grid grid-cols-1 gap-6">
            {data.stats.map((stat: any, i: number) => (
              <div 
                key={i}
                className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-xl p-6 hover:border-white/20 transition-all duration-500"
              >
                <div className="text-4xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-[#D4D4D8]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 pointer-events-none z-30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,#0B0B0C_100%)] opacity-60" />
      </div>
    </section>
  );
}
