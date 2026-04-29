"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Zap, Sparkles } from "lucide-react";
import { beliefsData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutBeliefs() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const elements = contentRef.current?.querySelectorAll(".belief-element");
      if (elements) {
        gsap.set(elements, { y: 0, opacity: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const elements = contentRef.current?.querySelectorAll(".belief-element");
      if (elements) {
        gsap.fromTo(elements, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 70%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div ref={contentRef} className="max-w-4xl mx-auto text-center">
          <div className="belief-element inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{beliefsData.label}</span>
          </div>
          <h2 className="belief-element text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{beliefsData.title}</h2>
          <p className="belief-element mt-6 text-xl text-[#D4D4D8] text-center">{beliefsData.intro}</p>

          <div className="belief-element mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {beliefsData.beliefs.map((belief, index) => (
              <div key={index} className="group p-6 bg-[#111111] border border-white/[0.08] rounded-xl hover:border-white/20 transition-all duration-500 hover:scale-[1.02] text-left">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-white rounded-full" />
                  <span className="text-white font-medium text-lg">{belief}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="belief-element mt-16 p-8 bg-white/5 border border-white/10 rounded-2xl inline-flex items-center gap-4">
            <Zap className="w-6 h-6 text-white/80" />
            <span className="text-white font-semibold text-xl">{beliefsData.quote}</span>
            <Zap className="w-6 h-6 text-white/80" />
          </div>
        </div>
      </div>
    </section>
  );
}
