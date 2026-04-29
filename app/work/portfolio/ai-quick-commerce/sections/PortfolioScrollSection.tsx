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
  const [isDesktop, setIsDesktop] = useState(false);

  const handlePrevScreen = () => {
    setActiveScreen(prev => Math.max(0, prev - 1));
  };

  const handleNextScreen = () => {
    setActiveScreen(prev => Math.min(sections.length - 1, prev + 1));
  };

  useEffect(() => {
    // Check if desktop on mount and resize
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
      // Only enable scroll effect on desktop
      if (!isDesktop) {
        setActiveScreen(0);
        return;
      }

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
  }, [sections.length, isDesktop]);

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
      style={{ minHeight: isDesktop ? `${sections.length * 100}vh` : 'auto' }}
    >
      <div className="lg:sticky top-0 min-h-screen flex items-center justify-center px-4 md:px-6 lg:px-20 py-12 lg:py-0"
           style={{ minHeight: isDesktop ? '100vh' : 'auto' }}>
        <div className="w-full max-w-7xl mx-auto flex flex-col-reverse lg:flex-row items-center justify-between gap-8 lg:gap-12">
          {/* Left: Text Content - Hidden on mobile */}
          <div className="hidden lg:block w-full lg:w-1/2 relative min-h-[400px] lg:h-[600px] flex items-center">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className={`text-content-${index} absolute inset-0 flex items-center transition-all duration-500 ${index === activeScreen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
                style={{ display: index === activeScreen ? 'block' : 'none' }}
              >
                <div className="space-y-6 w-full">
                  {section.subtitle && (
                    <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
                      {section.subtitle}
                    </span>
                  )}
                  <h3 className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold text-white leading-tight">
                    {section.title}
                  </h3>
                  <ul className="space-y-3">
                    {section.points.map((point, pIndex) => (
                      <li
                        key={pIndex}
                        className="text-[#D4D4D8] flex items-start gap-3"
                      >
                        <span className="w-1.5 h-1.5 bg-white/50 rounded-full mt-2 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  {section.impact && (
                    <div className="pt-4">
                      <h4 className="text-sm font-semibold text-white/70 mb-3">Impact:</h4>
                      <ul className="space-y-2">
                        {section.impact.map((impact, iIndex) => (
                          <li
                            key={iIndex}
                            className="text-[#A1A1AA] text-sm flex items-start gap-3"
                          >
                            <span className="text-green-400">✓</span>
                            {impact}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Right: 3D Mobile Mockup */}
          <div className="w-full lg:w-1/2 flex items-center justify-center relative">
            <div
              ref={mobileRef}
              className="relative w-[260px] md:w-[300px] h-[520px] md:h-[600px] bg-[#111111] rounded-[3rem] border-4 border-[#1a1a1a] shadow-2xl"
              style={{
                boxShadow: `
                  0 0 0 2px rgba(255, 255, 255, 0.1),
                  0 25px 50px -12px rgba(0, 0, 0, 0.5),
                  0 0 100px rgba(255, 255, 255, 0.05)
                `,
              }}
            >
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-[#1a1a1a] rounded-b-2xl" />

              {/* Screen Content */}
              <div className="absolute inset-4 top-10 rounded-3xl overflow-hidden bg-[#0B0B0C]">
                <MobileScreens
                  screenType={sections[activeScreen]?.screenType || "problem"}
                  isActive={true}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
