"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Shield, Clock, Award } from "lucide-react";
import { ctaData } from "../../data/intelligenceServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function IntelligenceFinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { scale: 0.9, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 1,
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
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div
          ref={contentRef}
          className="relative text-center max-w-4xl mx-auto"
        >
          {/* Headline */}
          <h2 className="text-[clamp(2rem,5vw,4rem)] font-bold text-white leading-tight mb-12">
            {ctaData.headline}
          </h2>

          {/* CTAs */}
          <div className="flex flex-wrap justify-center gap-4">
            <button className="px-10 py-5 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-gray-300 transition-all duration-500 hover:scale-105 text-lg">
              {ctaData.cta1}
            </button>
            <a
              href="https://calendly.com/exilence"
              target="_blank"
              rel="noopener noreferrer"
              className="px-10 py-5 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-500 text-lg"
            >
              {ctaData.cta2}
            </a>
          </div>

          {/* Trust elements */}
          <div className="mt-16 flex flex-wrap justify-center items-center gap-8 text-[#D4D4D8] text-sm">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>{ctaData.trustElements[0]}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span>{ctaData.trustElements[1]}</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" />
              <span>{ctaData.trustElements[2]}</span>
            </div>
          </div>

          {ctaData.relatedLinks?.length ? (
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              {ctaData.relatedLinks.map((link: { label: string; href: string }) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-white/75 transition-colors hover:text-white hover:border-white/25"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
