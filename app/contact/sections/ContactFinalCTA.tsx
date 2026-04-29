"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { finalCtaData } from "../../data/contactData";
import { ArrowRight, FileText } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ContactFinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".final-cta-content", 
        { y: 60, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 75%" } }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/[0.03] rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C] pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="final-cta-content max-w-4xl mx-auto text-center">
          {/* Headline */}
          <h2 className="text-[clamp(2.5rem,5vw,4rem)] font-bold text-white mb-12 leading-tight">
            "{finalCtaData.headline}"
          </h2>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="group w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-5 bg-white text-[#0B0B0C] font-semibold rounded-xl hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105">
              {finalCtaData.cta1}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="https://calendly.com/exilence"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 hover:border-white/30 transition-all duration-500"
            >
              <FileText className="w-5 h-5" />
              {finalCtaData.cta2}
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="mt-16 pt-16 border-t border-white/10">
            <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-white/50">
              <span className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Available for new projects
              </span>
              <span>|</span>
              <span>Response within 24 hours</span>
              <span>|</span>
              <span>Free strategy consultation</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
