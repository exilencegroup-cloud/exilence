"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sparkles } from "lucide-react";
import { storyData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const elements = contentRef.current?.querySelectorAll(".story-element");
      if (elements) {
        gsap.set(elements, { y: 0, opacity: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const elements = contentRef.current?.querySelectorAll(".story-element");
      if (elements) {
        gsap.fromTo(elements, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 70%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div ref={contentRef} className="max-w-4xl mx-auto text-center">
          <div className="story-element inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{storyData.label}</span>
          </div>
          <h2 className="story-element text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{storyData.title}</h2>
          <p className="story-element mt-8 text-xl text-[#D4D4D8] leading-relaxed text-center">{storyData.intro}</p>

          <div className="story-element mt-12 p-8 bg-[#111111] border border-white/[0.08] rounded-2xl text-center">
            <h3 className="text-2xl font-bold text-white mb-6">{storyData.realization.title}</h3>
            <div className="space-y-4">
              {storyData.realization.points.map((point, index) => (
                <p key={index} className="text-[#D4D4D8] text-lg flex items-center justify-center gap-3">
                  <span className="w-2 h-2 bg-white/40 rounded-full flex-shrink-0" />{point}
                </p>
              ))}
            </div>
          </div>

          <p className="story-element mt-8 text-lg text-white/80 text-center">{storyData.decision}</p>
          <div className="story-element mt-6 inline-block px-6 py-3 bg-white/10 border border-white/20 rounded-full">
            <span className="text-white font-semibold text-lg">{storyData.rebuild}</span>
          </div>

          <div className="story-element mt-12">
            <p className="text-[#D4D4D8] text-lg mb-6 text-center">{storyData.transformation.title}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {storyData.transformation.items.map((item, index) => (
                <div key={index} className="p-6 bg-[#111111] border border-white/[0.08] rounded-xl text-center">
                  <span className="text-white font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="story-element mt-12 text-xl font-semibold text-white text-center">{storyData.statement}</p>
        </div>
      </div>
    </section>
  );
}
