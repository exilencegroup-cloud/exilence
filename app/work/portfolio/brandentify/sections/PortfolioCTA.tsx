"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function PortfolioCTA() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".cta-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      gsap.fromTo(".cta-subtext",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      gsap.fromTo(".cta-buttons",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.4, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      gsap.fromTo(".trust-indicators",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.6, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 text-center">
        <h2 className="cta-header text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
          We don't just design products.
          <br />
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
            We build AI-powered businesses.
          </span>
        </h2>

        <p className="cta-subtext text-lg text-gray-400 mb-8 max-w-2xl mx-auto">
          Transform your professional presence with AI-powered personal branding systems.
        </p>

        <div className="cta-buttons flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("openAIChat"));
              }
            }}
            className="px-4 py-2 md:px-6 md:py-3 bg-white text-black rounded-xl font-semibold hover:bg-gray-100 transition-colors"
          >
            Build Your AI System
          </button>
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = "/contact";
              }
            }}
            className="px-4 py-2 md:px-6 md:py-3 bg-white/10 text-white rounded-xl font-semibold border border-white/20 hover:bg-white/20 transition-colors"
          >
            Talk to Exilence
          </button>
        </div>

        <div className="trust-indicators flex flex-wrap gap-4 justify-center">
          {["Free consultation", "Custom AI roadmap", "ROI-focused approach"].map((indicator, i) => (
            <div key={i} className="flex items-center gap-2 text-gray-400 text-sm">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              {indicator}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
