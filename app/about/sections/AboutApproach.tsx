"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cpu, Workflow, Layers, Palette, Clock, TrendingUp, RefreshCw, Sparkles } from "lucide-react";
import { approachData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutApproach() {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const elements = contentRef.current?.querySelectorAll(".approach-element");
      if (elements) {
        gsap.set(elements, { y: 0, opacity: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const elements = contentRef.current?.querySelectorAll(".approach-element");
      if (elements) {
        gsap.fromTo(elements, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 70%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const combineIcons = [<Cpu key={0} className="w-5 h-5" />, <Workflow key={1} className="w-5 h-5" />, <Layers key={2} className="w-5 h-5" />, <Palette key={3} className="w-5 h-5" />];
  const deliverIcons = [<Clock key={0} className="w-5 h-5" />, <TrendingUp key={1} className="w-5 h-5" />, <RefreshCw key={2} className="w-5 h-5" />];

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div ref={contentRef} className="max-w-4xl mx-auto text-center">
          <div className="approach-element inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{approachData.label}</span>
          </div>
          <h2 className="approach-element text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{approachData.title}</h2>

          <div className="approach-element mt-8 p-8 bg-[#111111] border border-white/[0.08] rounded-2xl text-center">
            <p className="text-white text-xl font-medium leading-relaxed">{approachData.principle}</p>
          </div>

          <div className="approach-element mt-12">
            <h3 className="text-lg font-semibold text-white mb-6 text-center">{approachData.combine.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {approachData.combine.items.map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-4 bg-[#111111] border border-white/[0.08] rounded-xl group hover:border-white/20 transition-all duration-500">
                  <div className="text-white/80">{combineIcons[index]}</div>
                  <span className="text-[#D4D4D8] group-hover:text-white transition-colors">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="approach-element mt-12">
            <h3 className="text-lg font-semibold text-white mb-6 text-center">{approachData.deliver.title}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {approachData.deliver.items.map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl group hover:bg-white/10 transition-all duration-500">
                  <div className="text-white/80">{deliverIcons[index]}</div>
                  <span className="text-[#D4D4D8] text-sm group-hover:text-white transition-colors">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
