"use client";

import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsDesktop } from "../hooks/useMediaQuery";
import MobileScreens from "../work/portfolio/skillshot/sections/MobileScreens";

gsap.registerPlugin(ScrollTrigger);

export default function InteractivePrototype() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [activeScreen, setActiveScreen] = useState(0);
  const isDesktop = useIsDesktop();

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        titleRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: titleRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  const handlePrevScreen = () => {
    setActiveScreen(prev => Math.max(0, prev - 1));
  };

  const handleNextScreen = () => {
    setActiveScreen(prev => Math.min(4, prev + 1));
  };

  const handleScreenSelect = (screenIndex: number) => {
    setActiveScreen(screenIndex);
  };

  return (
    <section
      ref={sectionRef}
      className="relative py-20 lg:py-32 bg-[#0A0A0A]"
    >
      <div ref={titleRef} className="px-6 lg:px-20 mb-12 lg:mb-20">
        <span className="text-[#00F0FF] text-sm tracking-widest uppercase">
          Try Our Prototype
        </span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
          Experience Our Service Marketplace App
        </h2>
        <p className="mt-6 text-lg text-[#D4D4D8] leading-relaxed max-w-3xl">
          Interact with our fully functional service marketplace prototype. Browse services, 
          connect with providers, and manage your bookings - all in real-time.
        </p>
      </div>

      {/* Desktop: Side-by-side layout */}
      <div className="hidden lg:block">
        <div className="max-w-7xl mx-auto px-6 lg:px-20 flex flex-col-reverse lg:flex-row items-center justify-between gap-8 lg:gap-12">
          {/* Left: Content */}
          <div className="w-full lg:w-1/2">
            <div className="space-y-8">
              <div>
                <h3 className="text-xl font-semibold text-white mb-4">Interactive Features</h3>
                <ul className="space-y-3 text-[#D4D4D8]">
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Browse service providers by category
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Real-time booking and messaging
                  </li>
                  <li className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Provider profiles and reviews
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-white mb-4">Screen Navigation</h3>
                <div className="flex gap-4 mb-6">
                  <button
                    onClick={() => handleScreenSelect(0)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeScreen === 0 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Home
                  </button>
                  <button
                    onClick={() => handleScreenSelect(1)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeScreen === 1 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Services
                  </button>
                  <button
                    onClick={() => handleScreenSelect(2)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeScreen === 2 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Messages
                  </button>
                  <button
                    onClick={() => handleScreenSelect(3)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeScreen === 3 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Analytics
                  </button>
                  <button
                    onClick={() => handleScreenSelect(4)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all ${
                      activeScreen === 4 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    Profile
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Mobile Prototype */}
          <div className="w-full lg:w-1/2 flex items-center justify-center">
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
                <MobileScreens 
                  activeScreen={activeScreen}
                  screenType="home"
                />
              </div>

              {/* Handwritten Arrow Annotation */}
              <div className="absolute -right-32 top-1/2 -translate-y-1/2 z-10">
                <div className="relative">
                  {/* Arrow line */}
                  <svg 
                    width="120" 
                    height="60" 
                    viewBox="0 0 120 60" 
                    className="transform rotate-12"
                  >
                    <path
                      d="M 10 30 Q 60 20 100 25"
                      stroke="#FF6B6B"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      className="animate-pulse"
                    />
                    <path
                      d="M 95 20 L 105 25 L 95 30"
                      stroke="#FF6B6B"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-pulse"
                    />
                  </svg>
                  
                  {/* Handwritten text */}
                  <div className="absolute -top-8 left-0 transform -rotate-12">
                    <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg border border-red-100">
                      <p className="text-red-600 font-bold text-sm whitespace-nowrap" 
                         style={{ fontFamily: 'cursive' }}>
                        Click to experience
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile/Tablet: Full-width prototype */}
      <div className="lg:hidden">
        <div className="px-6 py-16">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-white mb-4">Interactive Prototype</h3>
            <p className="text-[#D4D4D8] mb-8">Experience our service marketplace app on your device</p>
          </div>

          <div className="w-full max-w-sm mx-auto">
            <div className="relative w-full h-[600px] bg-[#111111] rounded-[3rem] border-4 border-[#1a1a1a] shadow-2xl"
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
                <MobileScreens 
                  activeScreen={activeScreen}
                  screenType="home"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
