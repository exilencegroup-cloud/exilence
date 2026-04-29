"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { workIndustriesData } from "../../data/workData";
import { ShoppingCart, Cloud, Rocket, Users, Building2, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  shopping: ShoppingCart,
  cloud: Cloud,
  rocket: Rocket,
  users: Users,
  building: Building2,
};

export default function WorkIndustries() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".industries-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".industry-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card,
          { y: 40, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 0.6, delay: i * 0.1, ease: "back.out(1.7)", scrollTrigger: { trigger: card, start: "top 90%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C] overflow-hidden">
      {/* Background Globe Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] opacity-5 pointer-events-none">
        <div className="absolute inset-0 border border-white/20 rounded-full" />
        <div className="absolute inset-12 border border-white/10 rounded-full" />
        <div className="absolute inset-24 border border-white/5 rounded-full" />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="industries-header mb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">Global Reach</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white">{workIndustriesData.title}</h2>
          <p className="mt-4 text-lg text-[#D4D4D8]">{workIndustriesData.subtitle}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {workIndustriesData.industries.map((industry, i) => {
            const Icon = iconMap[industry.icon] || Building2;
            return (
              <div
                key={i}
                className="industry-card flex flex-col items-center gap-4 p-8 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-blue-500/30 hover:bg-white/[0.05] transition-all duration-500 group"
              >
                <div className="w-16 h-16 flex items-center justify-center bg-blue-500/10 rounded-2xl group-hover:bg-blue-500/20 transition-colors">
                  <Icon className="w-8 h-8 text-blue-400" />
                </div>
                <span className="text-lg font-semibold text-white">{industry.name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
