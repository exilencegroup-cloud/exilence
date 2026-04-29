"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Target, Cog, BarChart3, Rocket, Sparkles } from "lucide-react";
import { visionData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutVision() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const elements = contentRef.current?.querySelectorAll(".vision-element");
      if (elements) {
        gsap.set(elements, { y: 0, opacity: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const elements = contentRef.current?.querySelectorAll(".vision-element");
      if (elements) {
        gsap.fromTo(elements, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 70%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const futureIcons = [<Cog key={0} className="w-6 h-6" />, <Rocket key={1} className="w-6 h-6" />, <BarChart3 key={2} className="w-6 h-6" />, <Target key={3} className="w-6 h-6" />];

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div ref={contentRef} className="max-w-4xl mx-auto text-center">
          <div className="vision-element inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{visionData.label}</span>
          </div>
          <h2 className="vision-element text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{visionData.title}</h2>

          <div className="vision-element mt-8 p-8 bg-gradient-to-br from-white/5 to-transparent border border-white/10 rounded-2xl text-center">
            <p className="text-[#D4D4D8] mb-4">{visionData.goal.title}</p>
            <p className="text-2xl font-semibold text-white">{visionData.goal.statement}</p>
          </div>

          <div className="vision-element mt-12">
            <p className="text-white font-semibold text-lg mb-6 text-center">{visionData.future.title}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visionData.future.points.map((point, index) => (
                <div key={index} className="flex items-center justify-center gap-4 p-6 bg-[#111111] border border-white/[0.08] rounded-xl group hover:border-white/20 transition-all duration-500 text-center">
                  <div className="text-white/80">{futureIcons[index]}</div>
                  <span className="text-white font-medium">{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
