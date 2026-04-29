"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, Cpu, Globe, Lightbulb, Sparkles } from "lucide-react";
import { experienceData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const elements = contentRef.current?.querySelectorAll(".exp-element");
      if (elements) {
        gsap.set(elements, { y: 0, opacity: 1, scale: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const elements = contentRef.current?.querySelectorAll(".exp-element");
      if (elements) {
        gsap.fromTo(elements, { y: 40, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 70%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const icons = [<Clock key={0} className="w-8 h-8" />, <Cpu key={1} className="w-8 h-8" />, <Globe key={2} className="w-8 h-8" />, <Lightbulb key={3} className="w-8 h-8" />];

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div ref={contentRef} className="text-center">
          <div className="exp-element inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{experienceData.label}</span>
          </div>
          <h2 className="exp-element text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{experienceData.title}</h2>

          <div className="exp-element mt-16 grid grid-cols-2 md:grid-cols-4 gap-6">
            {experienceData.stats.map((stat, index) => (
              <div key={index} className="group p-8 bg-[#111111] border border-white/[0.08] rounded-2xl hover:border-white/20 transition-all duration-500 hover:scale-105 text-center">
                <div className="mb-4 flex justify-center text-white/80">{icons[index]}</div>
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-[#D4D4D8] text-sm">{stat.label}</div>
              </div>
            ))}
          </div>

          <p className="exp-element mt-12 text-xl text-[#D4D4D8] max-w-2xl mx-auto">{experienceData.description}</p>
        </div>
      </div>
    </section>
  );
}
