"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DollarSign, Clock, Zap, Award, Users } from "lucide-react";
import { outcomesData } from "../../data/agentServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  "Reduce operational costs": <DollarSign className="w-8 h-8" />,
  "Enable 24/7 operations": <Clock className="w-8 h-8" />,
  "Increase response speed": <Zap className="w-8 h-8" />,
  "Improve customer experience": <Award className="w-8 h-8" />,
  "Scale without hiring": <Users className="w-8 h-8" />,
};

function CountUpNumber({ target }: { target: string }) {
  const [display, setDisplay] = useState(target);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const num = parseInt(target.replace(/\D/g, ""));
    if (isNaN(num)) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top 80%",
        onEnter: () => {
          if (hasAnimated.current) return;
          hasAnimated.current = true;
          gsap.to(
            { value: 0 },
            {
              value: num,
              duration: 2,
              ease: "power2.out",
              onUpdate: function () {
                setDisplay(`${Math.floor(this.targets()[0].value)}${target.includes("%") ? "%" : target.includes("x") ? "x" : ""}`);
              },
            }
          );
        },
      });
    }, ref);

    return () => ctx.revert();
  }, [target]);

  return <div ref={ref} className="text-4xl lg:text-5xl font-bold text-white/80">{display}</div>;
}

import { useState } from "react";

export default function AgentOutcomes() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.querySelectorAll(".outcome-card");
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 40, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: EASE,
            scrollTrigger: { trigger: cardsRef.current, start: "top 80%" },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-16 text-center">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">{outcomesData.label}</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{outcomesData.title}</h2>
        </div>

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {outcomesData.outcomes.map((outcome, index) => (
            <div key={index} className="outcome-card group relative p-8 bg-[#111111] border border-white/[0.08] rounded-2xl hover:border-white/20 transition-all duration-500">
              <div className="mb-6 text-white/80 transition-transform duration-500 group-hover:scale-110">{iconMap[outcome.title]}</div>
              <CountUpNumber target={outcome.metric} />
              <div className="text-sm text-[#D4D4D8] mt-2 mb-4">{outcome.metricLabel}</div>
              <h3 className="text-lg font-semibold text-white mb-2">{outcome.title}</h3>
              <p className="text-sm text-[#D4D4D8]">{outcome.description}</p>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-gray-500/10 transition-opacity duration-500 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
