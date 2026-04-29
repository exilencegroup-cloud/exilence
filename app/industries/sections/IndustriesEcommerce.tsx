"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { TrendingUp, Target, MessageSquare, BarChart, X, Check } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  TrendingUp: <TrendingUp className="w-6 h-6" />,
  Target: <Target className="w-6 h-6" />,
  MessageSquare: <MessageSquare className="w-6 h-6" />,
  BarChart: <BarChart className="w-6 h-6" />,
};

export default function IndustriesEcommerce() {
  const sectionRef = useRef<HTMLElement>(null);
  const solutionRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".ecommerce-animate",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(
        solutionRefs.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ecommerce"
      className="relative py-24 bg-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Overview */}
        <div className="mb-16">
          <div className="ecommerce-animate">
            <span className="text-purple-400 text-sm tracking-widest uppercase mb-4 block">
              Ecommerce
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6">
              {industriesData.ecommerce.overview.title}
            </h2>
            <p className="text-lg text-[#D4D4D8] max-w-3xl">
              {industriesData.ecommerce.overview.description}
            </p>
          </div>
        </div>

        {/* Key Problems */}
        <div className="ecommerce-animate mb-16">
          <h3 className="text-2xl font-bold text-white mb-6">Key Problems</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {industriesData.ecommerce.problems.map((problem, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 rounded-lg bg-white/5 border border-white/10"
              >
                <X className="w-5 h-5 text-[#D4D4D8] mt-0.5 flex-shrink-0" />
                <span className="text-[#D4D4D8]">{problem}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Solutions */}
        <div className="ecommerce-animate mb-16">
          <h3 className="text-2xl font-bold text-white mb-6">AI Solutions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {industriesData.ecommerce.solutions.map((solution, index) => (
              <div
                key={index}
                ref={(el) => {
                  if (el) solutionRefs.current[index] = el;
                }}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
                    <div className="text-[#D4D4D8]">
                      {iconMap[solution.icon]}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-white mb-2">
                      {solution.title}
                    </h4>
                    <p className="text-[#D4D4D8] text-sm mb-3">
                      {solution.description}
                    </p>
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-[#D4D4D8] border border-white/20">
                      Demand: {solution.demand}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Outcomes */}
        <div className="ecommerce-animate">
          <h3 className="text-2xl font-bold text-white mb-6">Outcomes</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {industriesData.ecommerce.outcomes.map((outcome, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-4 rounded-lg bg-white/5 border border-white/10"
              >
                <Check className="w-5 h-5 text-[#D4D4D8] flex-shrink-0" />
                <span className="text-white">{outcome}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
