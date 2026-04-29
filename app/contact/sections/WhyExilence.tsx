"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whyExilenceData } from "../../data/contactData";
import { Check, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function WhyExilence() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".why-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const points = sectionRef.current?.querySelectorAll(".expectation-point");
      points?.forEach((point, i) => {
        gsap.fromTo(point, 
          { x: -30, opacity: 0 }, 
          { 
            x: 0, 
            opacity: 1, 
            duration: 0.6, 
            delay: i * 0.1, 
            ease: EASE,
            scrollTrigger: { trigger: point, start: "top 90%" }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <div>
            <div className="why-header">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-white/70" />
                <span className="text-sm text-white/70">What Sets Us Apart</span>
              </div>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-8">
                {whyExilenceData.title}
              </h2>
            </div>

            <ul className="space-y-6">
              {whyExilenceData.points.map((point, i) => (
                <li key={i} className="expectation-point flex items-start gap-4 group">
                  <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center bg-white/10 rounded-full group-hover:bg-white/20 transition-colors mt-0.5">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-lg text-[#D4D4D8] group-hover:text-white transition-colors">{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right - Project Note Card */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              {/* Decorative elements */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
              
              <div className="relative bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-10 text-center">
                <div className="w-20 h-20 mx-auto mb-6 flex items-center justify-center bg-white/10 rounded-full">
                  <span className="text-3xl font-bold text-white">$10K</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Minimum Project Size</h3>
                <p className="text-[#D4D4D8] text-sm">{whyExilenceData.note}</p>
                
                <div className="mt-8 pt-8 border-t border-white/10">
                  <p className="text-white/50 text-sm italic">
                    "We focus on high-impact AI solutions that deliver measurable business results."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
