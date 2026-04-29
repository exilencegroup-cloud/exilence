"use client";

import { useEffect, useRef, useState } from "react";
import MobileScreens from "./MobileScreens";

interface Section {
  id: number;
  title: string;
  points: string[];
  subtitle?: string;
  impact?: string[];
  screenType: string;
  screenContent: {
    uiElements: string[];
  };
}

interface PortfolioScrollSectionProps {
  sections: Section[];
}

export default function PortfolioScrollSection({ sections }: PortfolioScrollSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
  const [activeScreen, setActiveScreen] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      const rect = section.getBoundingClientRect();
      const sectionHeight = section.offsetHeight;
      const viewportHeight = window.innerHeight;

      // Calculate how far we've scrolled through the section
      const scrolledPast = -rect.top;
      const totalScrollable = sectionHeight - viewportHeight;
      const progress = Math.max(0, Math.min(1, scrolledPast / totalScrollable));

      // Calculate active section based on progress
      const activeIndex = Math.min(
        Math.floor(progress * sections.length),
        sections.length - 1
      );

      setActiveScreen(activeIndex);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check

    return () => window.removeEventListener("scroll", handleScroll);
  }, [sections.length]);

  // Animate mobile screen transitions
  useEffect(() => {
    const mobile = mobileRef.current;
    if (!mobile) return;

    mobile.style.transition = "opacity 0.4s ease, transform 0.4s ease";
    mobile.style.opacity = "0.8";
    mobile.style.transform = "scale(0.98)";

    requestAnimationFrame(() => {
      mobile.style.opacity = "1";
      mobile.style.transform = "scale(1)";
    });
  }, [activeScreen]);

  return (
    <div
      ref={sectionRef}
      id="portfolio-scroll-section"
      className="relative bg-[#0B0B0C]"
      style={{ minHeight: `${sections.length * 100}vh` }}
    >
      <div className="sticky top-0 h-screen flex items-center justify-center px-6 lg:px-20">
        <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-12">
          {/* Left: Text Content */}
          <div className="w-full lg:w-1/2 relative h-[600px] flex items-center">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className={`text-content-${index} absolute inset-0 flex items-center transition-all duration-500 ${index === activeScreen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
                style={{ display: index === activeScreen ? 'block' : 'none' }}
              >
                <div className="w-full">
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                    {section.title}
                  </h2>

                  {section.subtitle && (
                    <p className="text-lg text-gray-400 mb-6">
                      {section.subtitle}
                    </p>
                  )}

                  <ul className="space-y-4 mb-8">
                    {section.points.map((point, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-2 h-2 bg-white/60 rounded-full mt-2 flex-shrink-0" />
                        <span className="text-gray-300 text-lg">{point}</span>
                      </li>
                    ))}
                  </ul>

                  {section.impact && (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-6">
                      {section.impact.map((text, i) => (
                        <p key={i} className="text-white font-semibold text-lg">
                          {text}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Mobile Screen */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div ref={mobileRef} className="relative">
              <MobileScreens
                screenType={sections[activeScreen]?.screenType || "profile"}
                screenContent={sections[activeScreen]?.screenContent}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
