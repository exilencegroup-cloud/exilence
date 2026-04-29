"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whoShouldContactData } from "../../data/contactData";
import { Rocket, ShoppingBag, Code, Building2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const icons = [Rocket, ShoppingBag, Code, Building2];

export default function WhoShouldContact() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".who-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".client-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card, 
          { y: 50, opacity: 0 }, 
          { 
            y: 0, 
            opacity: 1, 
            duration: 0.7, 
            delay: i * 0.1, 
            ease: EASE,
            scrollTrigger: { trigger: card, start: "top 85%" }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white/[0.02] rounded-full blur-[150px] pointer-events-none" />

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="who-header flex flex-col lg:flex-row lg:items-end lg:justify-between mb-16 gap-6">
          <div>
            <span className="text-sm text-white/50 uppercase tracking-widest">{whoShouldContactData.subtitle}</span>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white mt-2">
              {whoShouldContactData.title}
            </h2>
          </div>
          <div className="h-px w-32 bg-white/30 hidden lg:block" />
        </div>

        {/* Client Type Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {whoShouldContactData.types.map((type, i) => {
            const Icon = icons[i];
            return (
              <div 
                key={i}
                className="client-card group p-8 bg-white/[0.03] border border-white/10 rounded-2xl hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500"
              >
                <div className="w-12 h-12 flex items-center justify-center bg-white/10 rounded-xl mb-6 group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{type.title}</h3>
                <p className="text-[#D4D4D8] text-sm">{type.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
