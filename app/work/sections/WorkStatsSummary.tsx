"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BarChart3, Zap, Clock, DollarSign } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const stats = [
  {
    icon: BarChart3,
    value: "12+",
    label: "AI Projects",
    color: "green",
  },
  {
    icon: DollarSign,
    value: "42%",
    label: "Avg Revenue Growth",
    color: "emerald",
  },
  {
    icon: Zap,
    value: "70%",
    label: "Automation",
    color: "blue",
  },
  {
    icon: Clock,
    value: "5-15",
    label: "Weeks Implementation",
    color: "purple",
  },
];

export default function WorkStatsSummary() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".stat-item",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 90%" } }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-8 bg-[#0B0B0C] border-y border-white/5">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="stat-item flex items-center gap-3 p-4 bg-white/[0.03] border border-white/10 rounded-xl"
              >
                <div className={`p-2.5 bg-${stat.color}-500/10 rounded-lg`}>
                  <Icon className={`w-5 h-5 text-${stat.color}-400`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-[#D4D4D8]">{stat.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
