"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { ArrowRight } from "lucide-react";
import { useAIConsultant } from "../../context/AIConsultantContext";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function IndustriesFinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const { openChat } = useAIConsultant();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".cta-animate",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.15,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 bg-gradient-to-b from-[#0B0B0C] via-[#0A0A0B] to-[#0B0B0C]"
    >
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-blue-500/5 to-cyan-500/5" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-cyan-500/10 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20 text-center">
        <h2 className="cta-animate text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
          {industriesData.finalCTA.headline}
        </h2>
        <p className="cta-animate text-2xl sm:text-3xl text-[#D4D4D8] mb-12">
          {industriesData.finalCTA.subheadline}
        </p>

        <div className="cta-animate flex flex-wrap justify-center gap-4 mb-8">
          {industriesData.finalCTA.cta.map((cta, index) => (
            cta.text === "Build Your AI System" ? (
              <button
                key={index}
                onClick={openChat}
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
              >
                {cta.text}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : cta.text === "Book Strategy Call" ? (
              <a
                key={index}
                href="https://calendly.com/exilence"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
              >
                {cta.text}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            ) : (
              <a
                key={index}
                href={cta.href}
                className="group inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-[#0B0B0C] font-semibold hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
              >
                {cta.text}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
            )
          ))}
        </div>

        {/* Internal Links */}
        <div className="cta-animate flex flex-wrap items-center justify-center gap-6 text-sm">
          <a href="/work" className="text-white/80 hover:text-white transition-colors">
            View Case Studies
          </a>
          <span className="text-white/20">•</span>
          <a href="/services" className="text-white/80 hover:text-white transition-colors">
            Explore Services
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
    </section>
  );
}
