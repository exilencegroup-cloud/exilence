"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TrendingUp, Clock, Zap, MessageCircle, DollarSign, Quote } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ElementType> = {
  "70%": TrendingUp,
  "3x": Zap,
  "24/7": Clock,
  "60%+": MessageCircle,
  "$": DollarSign
};

interface CaseStudyResultsProps {
  data: any;
  designHints?: any;
}

export default function CaseStudyResults({ data, designHints }: CaseStudyResultsProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".results-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".result-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { scale: 0.9, opacity: 0 }, 
          { scale: 1, opacity: 1, duration: 0.6, delay: i * 0.1, ease: "back.out(1.7)", scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="absolute inset-0 bg-gradient-to-b from-green-500/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="results-header text-center mb-16">
          <span className="text-sm tracking-widest uppercase text-green-400">{data.label}</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {data.metrics.map((metric: any, i: number) => {
            const Icon = iconMap[metric.value] || TrendingUp;
            return (
              <div 
                key={i}
                className="result-card group bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-green-500/30 hover:bg-white/[0.05] transition-all duration-500 text-center"
              >
                <div className="w-14 h-14 mx-auto mb-4 flex items-center justify-center bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                  <Icon className="w-7 h-7 text-green-400" />
                </div>
                <div className="text-5xl font-bold text-white mb-2">{metric.value}</div>
                <div className="text-lg font-medium text-white mb-1">{metric.label}</div>
                <p className="text-sm text-[#D4D4D8]">{metric.description}</p>
              </div>
            );
          })}
        </div>

        {/* Testimonial */}
        <div className="max-w-3xl mx-auto bg-white/[0.03] border border-white/10 rounded-2xl p-10">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-white/10 rounded-full">
              <Quote className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-xl text-white italic mb-6">&ldquo;{data.testimonial.quote}&rdquo;</p>
              <div>
                <p className="text-white font-medium">{data.testimonial.author}</p>
                <p className="text-[#D4D4D8] text-sm">{data.testimonial.company}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
