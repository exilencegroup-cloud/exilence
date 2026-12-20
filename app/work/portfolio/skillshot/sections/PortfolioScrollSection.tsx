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
  const [mobileScreen, setMobileScreen] = useState(0);
  // Below lg the text + phone don't fit in one sticky screen, so (like the
  // Brandentify and RapidRoute pages) the scroll-driven story is desktop-only.
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 1024);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  const handlePrevScreen = () => {
    setMobileScreen(prev => Math.max(0, prev - 1));
  };

  const handleNextScreen = () => {
    setMobileScreen(prev => Math.min(sections.length - 1, prev + 1));
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const handleScroll = () => {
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
      style={{ minHeight: isDesktop ? `${sections.length * 100}vh` : "auto" }}
    >
      <div className="lg:sticky top-0 flex items-center justify-center px-4 md:px-6 lg:px-20 py-12 lg:py-0 lg:h-screen">
        <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-12">
          {/* Left: Text Content - desktop only, as on the sibling pages */}
          <div className="hidden w-full lg:w-1/2 relative h-[600px] lg:flex items-center">
            {sections.map((section, index) => (
              <div
                key={section.id}
                className={`text-content-${index} absolute inset-0 flex items-center transition-all duration-500 ${index === activeScreen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 pointer-events-none'}`}
                style={{ display: index === activeScreen ? 'block' : 'none' }}
              >
                <div className="w-full">
                  <div className="text-white text-sm font-semibold mb-4 uppercase tracking-wider">
                    0{section.id}
                  </div>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                    {section.title}
                  </h2>

                  {section.subtitle && (
                    <p className="text-gray-400 text-lg mb-6">{section.subtitle}</p>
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
          <div className="w-full lg:w-1/2 flex flex-col lg:flex-row items-center justify-center relative">
            <div ref={mobileRef} className="relative">
              <div className="relative w-[260px] md:w-[300px] h-[520px] md:h-[600px] bg-[#111111] rounded-[3rem] border-4 border-[#1a1a1a] shadow-2xl"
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
                <div className="absolute inset-4 top-10 rounded-3xl overflow-hidden bg-[#F4F7FA] flex flex-col">
                  <MobileScreens activeScreen={mobileScreen} screenType={sections[activeScreen]?.screenType} />
                </div>
              </div>
            </div>

            {/* Floating Toolkit */}
            <div className="mt-6 flex flex-row items-center gap-3 rounded-2xl border border-white/10 bg-[#0A0A0B]/90 p-3 shadow-2xl backdrop-blur-xl z-50 lg:absolute lg:-right-16 lg:top-1/2 lg:mt-0 lg:-translate-y-1/2 lg:flex-col">
              <div className="text-xs text-white/50 text-center lg:mb-1">Try it</div>
              <button
                onClick={handlePrevScreen}
                disabled={mobileScreen === 0}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/70 hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                title="Previous screen"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button
                onClick={handleNextScreen}
                disabled={mobileScreen === sections.length - 1}
                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white/70 hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                title="Next screen"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
