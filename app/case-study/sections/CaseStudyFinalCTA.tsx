"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Calendar } from "lucide-react";
import { useAIConsultant } from "../../context/AIConsultantContext";
import { FinalCTAData } from "../../types/contracts";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyFinalCTAProps {
  data: FinalCTAData;
}

export default function CaseStudyFinalCTA({ data }: CaseStudyFinalCTAProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { openChat } = useAIConsultant();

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
    <section ref={sectionRef} className="relative overflow-hidden bg-[#0B0B0C] py-20 lg:py-24">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-green-500/5 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-[#0B0B0C] pointer-events-none" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="final-cta-content max-w-4xl mx-auto text-center">
          <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-bold text-white mb-8 leading-tight">
            {data.title}
          </h2>

          <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
            {data.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <button onClick={openChat} className="group w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-5 bg-white text-[#0B0B0C] font-semibold rounded-xl hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105">
              {data.cta}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="https://calendly.com/exilence"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 hover:border-white/30 transition-all duration-500"
            >
              <Calendar className="w-5 h-5" />
              Schedule Consultation
            </a>
          </div>

          <p className="text-white/50 text-sm">{data.description}</p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/ai-automation-opportunity-finder" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white">
              Try AI Opportunity Finder
            </Link>
            <Link href="/services/ai-automation" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white">
              Explore AI Automation Services
            </Link>
            <Link href="/work" className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white">
              See More Case Studies
            </Link>
          </div>

          <div className="mt-12 border-t border-white/10 pt-12 lg:mt-14 lg:pt-14">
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

