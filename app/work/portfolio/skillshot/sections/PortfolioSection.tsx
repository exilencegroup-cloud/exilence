"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import MobileScreens from "./MobileScreens";

gsap.registerPlugin(ScrollTrigger);

interface PortfolioSectionProps {
  id: number;
  title: string;
  points: string[];
  impact: string[];
  screenType: string;
  screenContent: {
    uiElements: string[];
  };
  subtitle?: string;
  isActive?: boolean;
}

export default function PortfolioSection({ 
  id, 
  title, 
  points, 
  impact, 
  screenType, 
  screenContent,
  subtitle 
}: PortfolioSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;

    if (!section || !content) return;

    // Parallax effect for left-side content
    gsap.fromTo(content, 
      {
        opacity: 0,
        y: 150,
      },
      {
        opacity: 1,
        y: 0,
        duration: 1.5,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          end: "bottom 20%",
          scrub: 1.5,
        },
      }
    );

    // Strong parallax movement for content during scroll
    gsap.to(content, {
      yPercent: -50, // Stronger parallax effect - moves up much slower
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        scrub: 2, // Even smoother for more dramatic effect
      },
    });

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return (
    <section 
      ref={sectionRef}
      className="relative w-full min-h-[80vh] bg-[#0B0B0C] overflow-hidden"
    >
      {/* Background variations by section */}
      <div className={`absolute inset-0 ${
        id % 3 === 0 
          ? 'bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]' 
          : id % 3 === 1 
          ? 'bg-gradient-to-br from-[#0B0B0C] via-[#111111] to-[#0A0A0B]' 
          : 'bg-gradient-to-br from-[#0A0A0B] via-[#0B0B0C] to-[#111111]'
      }`} />
      
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-green-900/10 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 w-full px-4 md:px-6 lg:px-8 xl:px-20 py-12 md:py-20 lg:py-24 xl:py-32">
        <div className="w-full max-w-4xl mx-auto">
          
          {/* Left Content - Web Only */}
          <div 
            ref={contentRef}
            className="w-full text-center lg:text-left"
          >
            <div className="space-y-6">
              {/* Section Number */}
              <div className="text-green-500/60 font-mono text-sm tracking-widest">
                SECTION {String(id).padStart(2, '0')}
              </div>

              {/* Title */}
              <h2 className="text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold leading-tight text-white">
                {title}
              </h2>

              {/* Subtitle */}
              {subtitle && (
                <p className="text-lg md:text-xl text-[#D4D4D8] leading-relaxed max-w-2xl">
                  {subtitle}
                </p>
              )}

              {/* Points */}
              <div className="space-y-3">
                {points.map((point, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                    <p className="text-[#D4D4D8] text-base md:text-lg leading-relaxed">
                      {point}
                    </p>
                  </div>
                ))}
              </div>

              {/* Impact */}
              <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-6">
                {impact.map((impactText, index) => (
                  <p key={index} className="text-green-400 font-semibold text-lg md:text-xl leading-tight">
                    {impactText}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
