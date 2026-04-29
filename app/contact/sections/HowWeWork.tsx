"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { howWeWorkData } from "../../data/contactData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function HowWeWork() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const steps = sectionRef.current?.querySelectorAll(".step-card");
      steps?.forEach((step, i) => {
        gsap.fromTo(step, 
          { y: 60, opacity: 0 }, 
          { 
            y: 0, 
            opacity: 1, 
            duration: 0.8, 
            delay: i * 0.15, 
            ease: EASE,
            scrollTrigger: {
              trigger: step,
              start: "top 85%",
              toggleActions: "play none none reverse"
            }
          }
        );
      });

      // Connecting line animation
      const line = sectionRef.current?.querySelector(".connecting-line");
      if (line) {
        gsap.fromTo(line, 
          { scaleY: 0 }, 
          { 
            scaleY: 1, 
            duration: 1.5, 
            ease: EASE,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 60%",
              toggleActions: "play none none reverse"
            }
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.01] to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-20">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-4">
            {howWeWorkData.title}
          </h2>
          <div className="w-24 h-px bg-white/30 mx-auto" />
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="connecting-line hidden lg:block absolute top-1/2 left-0 right-0 h-px bg-white/10 origin-left" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {howWeWorkData.steps.map((step, i) => (
              <div 
                key={i} 
                className="step-card group relative bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500"
              >
                {/* Number Badge */}
                <div className="absolute -top-4 left-8">
                  <div className="px-4 py-2 bg-white text-[#0B0B0C] font-bold rounded-lg group-hover:scale-110 transition-transform duration-300">
                    {step.number}
                  </div>
                </div>

                <div className="pt-4">
                  <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-[#D4D4D8] leading-relaxed">{step.description}</p>
                </div>

                {/* Hover glow */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                  <div className="absolute inset-0 bg-white/5 rounded-2xl blur-xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
