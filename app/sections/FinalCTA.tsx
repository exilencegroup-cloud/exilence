"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { useAIConsultant } from "../context/AIConsultantContext";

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
          Ready to build
          <br />
          <span className="text-[#D4D4D8]">something</span>
          <br />
          unstoppable?
        </h2>

        <div className="mt-12 flex items-center justify-center">
          <button
            onClick={openChat}
            className="cta-button group inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 hover:scale-105 cursor-pointer"
          >
            Let&apos;s Talk
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Trust badges */}
        <div className="mt-12 sm:mt-16 pt-12 sm:pt-16 border-t border-white/[0.08]">
          <p className="text-[#D4D4D8] text-xs sm:text-sm mb-4 sm:mb-6">
            Trusted by innovative teams worldwide
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 opacity-40">
            {["Google", "Microsoft", "Stripe", "Notion", "Figma"].map(
              (brand) => (
                <span
                  key={brand}
                  className="text-sm sm:text-base lg:text-lg font-semibold tracking-tight"
                >
                  {brand}
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
