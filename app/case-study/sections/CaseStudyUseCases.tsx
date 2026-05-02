"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Headphones, Filter, Cog, ShoppingCart } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  headset: Headphones,
  funnel: Filter,
  cog: Cog,
  cart: ShoppingCart
};

interface CaseStudyUseCasesProps {
  data: any;
  designHints?: any;
}

export default function CaseStudyUseCases({ data, designHints }: CaseStudyUseCasesProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".usecase-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".usecase-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { y: 50, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.7, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="usecase-header text-center mb-16">
          <span className="text-sm tracking-widest uppercase text-blue-400">{data.label}</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.cases.map((useCase: any, i: number) => {
            const Icon = iconMap[useCase.icon] || Cog;
            return (
              <div
                key={i}
                className="usecase-card group bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-blue-500/30 hover:bg-white/[0.05] transition-all duration-500"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-14 h-14 flex items-center justify-center bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                    <Icon className="w-7 h-7 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-2">{useCase.title}</h3>
                    <p className="text-[#D4D4D8] mb-4">{useCase.description}</p>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-lg">
                      <span className="text-sm text-blue-400 font-medium">{useCase.impact}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
