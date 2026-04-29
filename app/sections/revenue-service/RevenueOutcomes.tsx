"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TrendingUp, DollarSign, Target, Repeat, Zap } from "lucide-react";
import { outcomesData } from "../../data/revenueServiceData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  "Higher conversion rates across funnels": <TrendingUp className="w-8 h-8" />,
  "Increased customer lifetime value (LTV)": <DollarSign className="w-8 h-8" />,
  "Lower customer acquisition cost (CAC)": <Target className="w-8 h-8" />,
  "Predictable revenue growth": <Repeat className="w-8 h-8" />,
  "Fully optimized AI revenue engine": <Zap className="w-8 h-8" />,
};

function CountUpNumber({ target, suffix = "" }: { target: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const num = parseInt(target);
    if (isNaN(num)) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top 80%",
        onEnter: () => {
          gsap.to(
            { value: 0 },
            {
              value: num,
              duration: 2,
              ease: "power2.out",
              onUpdate: function () {
                setCount(Math.floor(this.targets()[0].value));
              },
            }
          );
        },
        once: true,
      });
    }, ref);

    return () => ctx.revert();
  }, [target]);

  return (
    <div ref={ref} className="text-4xl lg:text-5xl font-bold text-white/80">
      {target === "∞" ? "∞" : `${count}${suffix}`}
    </div>
  );
}

export default function RevenueOutcomes() {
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
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 80%",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
            {outcomesData.label}
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {outcomesData.title}
          </h2>
        </div>

        {/* Grid - 2x3 */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {outcomesData.outcomes.map((outcome, index) => (
            <div
              key={index}
              className="outcome-card group relative p-8 bg-[#111111] border border-white/[0.08] rounded-2xl hover:border-white/20 transition-all duration-500"
            >
              {/* Icon */}
              <div className="mb-6 text-white/80 transition-transform duration-500 group-hover:scale-110">
                {iconMap[outcome.title]}
              </div>

              {/* Metric */}
              <CountUpNumber
                target={outcome.metric.replace(/\D/g, "") || "0"}
                suffix={outcome.metric.includes("%") ? "%" : outcome.metric.includes("x") ? "x" : ""}
              />
              <div className="text-sm text-[#D4D4D8] mt-2 mb-4">
                {outcome.metricLabel}
              </div>

              {/* Title */}
              <h3 className="text-lg font-semibold text-white mb-2">
                {outcome.title}
              </h3>

              {/* Description */}
              <p className="text-sm text-[#D4D4D8]">{outcome.description}</p>

              {/* Hover glow */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/10 to-gray-500/10 transition-opacity duration-500 pointer-events-none" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
