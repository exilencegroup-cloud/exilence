"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesFinalCtaData } from "../../data/servicesData";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { useAIConsultant } from "../../context/AIConsultantContext";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ServicesFinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openChat } = useAIConsultant();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-animate",
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="final-cta"
      className="relative py-32 bg-[#0B0B0C] overflow-hidden"
    >
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="max-w-3xl mx-auto text-center">
          {/* Headline */}
          <h2 className="cta-animate text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-8 leading-tight">
            {servicesFinalCtaData.headline}
          </h2>

          {/* Trust Indicators */}
          <div className="cta-animate flex flex-wrap items-center justify-center gap-6 mb-10">
            {servicesFinalCtaData.trustIndicators.map((indicator) => (
              <div key={indicator} className="flex items-center gap-2 text-[#D4D4D8]">
                <Check className="w-4 h-4 text-green-400" />
                <span className="text-sm">{indicator}</span>
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="cta-animate flex flex-wrap items-center justify-center gap-4 mb-8">
            <button
              onClick={openChat}
              className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
            >
              {servicesFinalCtaData.primaryCta}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="https://calendly.com/exilence"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 px-8 py-4 border border-white/20 text-white font-semibold rounded-lg hover:bg-white/10 transition-all duration-500"
            >
              {servicesFinalCtaData.secondaryCta}
              <ArrowUpRight className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
          </div>

          {/* Internal Links */}
          <div className="cta-animate flex flex-wrap items-center justify-center gap-6 text-sm">
            <a href="/work" className="text-white/80 hover:text-white transition-colors">
              View Case Studies
            </a>
            <span className="text-white/20">•</span>
            <a href="/about" className="text-white/80 hover:text-white transition-colors">
              About Us
            </a>
            <span className="text-white/20">•</span>
            <a href="/contact" className="text-white/80 hover:text-white transition-colors">
              Contact
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
