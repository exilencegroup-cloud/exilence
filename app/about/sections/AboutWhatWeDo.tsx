"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Brain, TrendingUp, Bot, Rocket, Sparkles } from "lucide-react";
import { whatWeDoData } from "../../data/aboutData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function AboutWhatWeDo() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    // Skip animation on first load to prevent FOUC
    if (isInitialMount.current) {
      isInitialMount.current = false;
      const cards = cardsRef.current?.querySelectorAll(".service-card");
      if (cards) {
        gsap.set(cards, { y: 0, opacity: 1 });
      }
      return;
    }

    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.querySelectorAll(".service-card");
      if (cards) {
        gsap.fromTo(cards, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: cardsRef.current, start: "top 80%" } });
      }
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const icons = [<Layers key={0} className="w-8 h-8" />, <Brain key={1} className="w-8 h-8" />, <TrendingUp key={2} className="w-8 h-8" />, <Bot key={3} className="w-8 h-8" />, <Rocket key={4} className="w-8 h-8" />, <Sparkles key={5} className="w-8 h-8" />];

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">{whatWeDoData.label}</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white text-center">{whatWeDoData.title}</h2>
        </div>

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {whatWeDoData.services.map((service, index) => (
            <div key={index} className="service-card group relative p-8 bg-[#111111] border border-white/[0.08] rounded-2xl cursor-pointer transition-all duration-500 hover:border-white/20 text-center">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-gray-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <div className="relative z-10 mb-6 flex justify-center text-white/80 transition-transform duration-500 group-hover:scale-110">{icons[index]}</div>
              <h3 className="relative z-10 text-xl font-semibold text-white mb-3">{service.title}</h3>
              <p className="relative z-10 text-[#D4D4D8] text-sm">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
