"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export default function Statement() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const lines = textRef.current?.querySelectorAll(".statement-line");

      if (lines) {
        gsap.fromTo(
          lines,
          { y: 60, opacity: 0, clipPath: "inset(100% 0 0 0)" },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0% 0 0 0)",
            duration: 1,
            stagger: 0.15,
            ease: "power4.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 60%",
              end: "top 30%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[60vh] sm:min-h-[70vh] lg:min-h-[80vh] flex items-center justify-center py-20 sm:py-32 lg:py-40 px-6 sm:px-12 lg:px-20"
    >
      <div ref={textRef} className="max-w-5xl mx-auto text-center px-4">
        <h2 className="text-[clamp(1.5rem,4vw,3.5rem)] sm:text-[clamp(2rem,4.5vw,4rem)] lg:text-[clamp(2.5rem,5vw,4.5rem)] font-bold leading-[1.1] tracking-tight">
          <span className="statement-line block overflow-hidden">
            <span className="inline-block">Not just websites.</span>
          </span>
          <span className="statement-line block overflow-hidden mt-1 sm:mt-2">
            <span className="inline-block text-[#D4D4D8]">We engineer</span>
          </span>
          <span className="statement-line block overflow-hidden mt-1 sm:mt-2">
            <span className="inline-block">growth machines.</span>
          </span>
        </h2>
      </div>

      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] lg:w-[600px] lg:h-[600px] bg-white/[0.02] rounded-full blur-3xl" />
      </div>
    </section>
  );
}
