"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertTriangle, XCircle, Clock, Users, DollarSign } from "lucide-react";
import { ProblemData } from "../../types/contracts";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface CaseStudyProblemProps {
  data: ProblemData;
  designHints?: any;
}

export default function CaseStudyProblem({ data, designHints }: CaseStudyProblemProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".problem-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const items = sectionRef.current?.querySelectorAll(".problem-item");
      items?.forEach((item, i) => {
        gsap.fromTo(item, 
          { x: -30, opacity: 0 }, 
          { x: 0, opacity: 1, duration: 0.6, delay: i * 0.1, ease: EASE, scrollTrigger: { trigger: item, start: "top 90%" } }
        );
      });

      const cards = sectionRef.current?.querySelectorAll(".pain-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { y: 40, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.7, delay: i * 0.15, ease: EASE, scrollTrigger: { trigger: card, start: "top 90%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const issueIcons = [XCircle, Clock, Users, DollarSign];

  return (
    <section ref={sectionRef} className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left Content */}
          <div>
            <div className="problem-header mb-12">
              <span className="text-sm tracking-widest uppercase text-red-400">Challenges</span>
              <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">{data.title}</h2>
              <p className="mt-4 text-lg text-[#D4D4D8]">{data.description}</p>
            </div>

            {/* Challenges List */}
            <ul className="space-y-4">
              {(data.challenges || []).map((challenge: string, i: number) => {
                const Icon = issueIcons[i] || XCircle;
                return (
                  <li key={i} className="problem-item flex items-start gap-4 p-4 bg-white/[0.03] border border-white/10 rounded-xl">
                    <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-red-500/10 rounded-lg">
                      <Icon className="w-5 h-5 text-red-400" />
                    </div>
                    <span className="text-white">{challenge}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: Pain Points */}
          <div className="lg:pt-20">
            <div className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 rounded-2xl p-8">
              <div className="flex items-center gap-3 mb-8">
                <AlertTriangle className="w-6 h-6 text-amber-400" />
                <h3 className="text-xl font-bold text-white">Key Pain Points</h3>
              </div>

              <div className="space-y-6">
                {(data.challenges || []).slice(0, 3).map((challenge: string, i: number) => (
                  <div key={i} className="pain-card">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl font-bold text-red-400">{i + 1}</span>
                    </div>
                    <p className="text-[#D4D4D8]">{challenge}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
