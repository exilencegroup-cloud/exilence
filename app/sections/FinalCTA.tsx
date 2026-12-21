"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAIConsultant } from "../context/AIConsultantContext";
import { PRIMARY_CTA, PILOT_OFFER } from "../data/offer";

gsap.registerPlugin(ScrollTrigger);

export default function FinalCTA() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const { openChat } = useAIConsultant();

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Main content reveal
      gsap.fromTo(
        contentRef.current,
        {
          scale: 0.95,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
          duration: 1.2,
          ease: "power4.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 60%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Floating animation for button
      gsap.to(".cta-button", {
        y: -10,
        duration: 2,
        ease: "power1.inOut",
        yoyo: true,
        repeat: -1,
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[80vh] sm:min-h-screen flex items-center justify-center py-20 sm:py-32 px-6 sm:px-12 lg:px-20"
    >
      {/* Background accent */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[600px] sm:h-[600px] lg:w-[800px] lg:h-[800px] bg-white/[0.02] rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-[200px] h-[200px] sm:w-[300px] sm:h-[300px] lg:w-[400px] lg:h-[400px] bg-white/[0.01] rounded-full blur-2xl" />
      </div>

      <div ref={contentRef} className="relative z-10 text-center max-w-4xl">
        <h2 className="text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[1.1] tracking-tight">
          Find out what AI
          <br />
          <span className="text-[#D4D4D8]">can take off</span>
          <br />
          your team&apos;s plate
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-[#D4D4D8]">
          Enter your website and get a free report with the top automations for your business,
          the hours they save and what each would cost. Then start with a {PILOT_OFFER.priceLabel} pilot,
          live in {PILOT_OFFER.days} days.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={PRIMARY_CTA.href}
            className="cta-button group inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105"
          >
            {PRIMARY_CTA.label}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button
            type="button"
            onClick={openChat}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-lg border border-white/20 text-[#D4D4D8] font-medium hover:text-white hover:border-white/40 transition-colors cursor-pointer"
          >
            Ask our AI consultant
          </button>
        </div>

        <div className="mt-12 sm:mt-16 pt-12 sm:pt-16 border-t border-white/[0.08]">
          <p className="text-[#D4D4D8] text-xs sm:text-sm mb-4 sm:mb-6">
            Built on the tools you already trust
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 opacity-40">
            {["OpenAI", "Claude", "Gemini", "n8n", "HubSpot", "Google Workspace"].map((tool) => (
              <span key={tool} className="text-sm sm:text-base lg:text-lg font-semibold tracking-tight">
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
