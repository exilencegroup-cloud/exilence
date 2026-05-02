"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TrendingUp, MapPin, Building2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyOverviewProps {
  data: any;
  designHints?: any;
}

export default function CaseStudyOverview({ data, designHints }: CaseStudyOverviewProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".overview-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".metric-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { scale: 0.9, opacity: 0 }, 
          { scale: 1, opacity: 1, duration: 0.6, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/[0.02] rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="overview-header text-center mb-16">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">{data.label}</span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
        </div>

        {/* Client Info & Results Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Client Card */}
          <div className="metric-card bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all duration-500">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-white/10 rounded-lg">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white">Client Profile</h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <span className="text-sm text-white/50">Type</span>
                <p className="text-white">{data.client.type}</p>
              </div>
              <div>
                <span className="text-sm text-white/50">Industry</span>
                <p className="text-white">{data.client.industry}</p>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-white/50" />
                <span className="text-white/70">{data.client.locations.join(", ")}</span>
              </div>
            </div>
          </div>

          {/* Results Cards */}
          {data.results.map((result: any, i: number) => (
            <div 
              key={i}
              className="metric-card bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-white/20 transition-all duration-500 group"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-white/10 rounded-lg group-hover:bg-white/20 transition-colors">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="text-5xl font-bold text-white mb-2">{result.metric}</div>
              <p className="text-[#D4D4D8]">{result.description}</p>
            </div>
          ))}
        </div>

        {/* Note */}
        <p className="text-center text-white/50 mt-12 text-sm">{data.note}</p>
      </div>
    </section>
  );
}
