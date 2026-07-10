"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ImplementationData } from "../../types/contracts";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyImplementationProps {
  data: ImplementationData;
}

export default function CaseStudyImplementation({ data }: CaseStudyImplementationProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".impl-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const steps = sectionRef.current?.querySelectorAll(".impl-step");
      steps?.forEach((step, i) => {
        gsap.fromTo(step, 
          { y: 50, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.7, delay: i * 0.15, ease: EASE, scrollTrigger: { trigger: step, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="impl-header mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">Implementation</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        <div className="space-y-8">
          {(data.phases || []).map((phase: string, i: number) => (
            <div key={i} className="impl-step flex gap-8 items-start">
              <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center bg-white/10 rounded-xl font-bold text-xl text-white">
                {i + 1}
              </div>
              <div className="flex-1 bg-white/[0.03] border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all duration-500">
                <h3 className="text-xl font-bold text-white mb-3">Phase {i + 1}</h3>
                <p className="text-[#D4D4D8]">{phase}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
