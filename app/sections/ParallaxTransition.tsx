"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function ParallaxTransition() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Parallax effect for text (moves slower)
      gsap.to(textRef.current, {
        y: -80,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Glow element moves faster (foreground effect)
      gsap.to(glowRef.current, {
        y: -150,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });

      // Text fade in/out
      gsap.fromTo(
        textRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            end: "top 30%",
            scrub: true,
          },
        }
      );

      gsap.to(textRef.current, {
        opacity: 0,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "bottom 70%",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[60vh] lg:h-[80vh] bg-[#0A0A0A] overflow-hidden flex items-center justify-center"
    >
      {/* Background gradient shift */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0D0D] to-[#0A0A0A]" />

      {/* Floating glow element */}
      <div
        ref={glowRef}
        className="absolute w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(0,240,255,0.05) 0%, transparent 60%)",
          filter: "blur(80px)",
          top: "50%",
          left: "50%",
          marginLeft: "-250px",
          marginTop: "-250px",
        }}
      />

      {/* Content */}
      <div
        ref={textRef}
        className="relative z-10 text-center px-6 max-w-4xl mx-auto"
      >
        <p className="text-[clamp(1.25rem,3vw,2rem)] text-[#D4D4D8] leading-relaxed">
          Intelligence is not just computation.
          <br />
          <span className="text-white">It is anticipation.</span>
        </p>

        {/* Decorative elements */}
        <div className="mt-12 flex items-center justify-center gap-4">
          <div className="w-16 h-px bg-gradient-to-r from-transparent to-[#00F0FF] opacity-30" />
          <div
            className="w-2 h-2 rounded-full bg-[#00F0FF] opacity-30"
            style={{
              boxShadow: "0 0 20px rgba(0,240,255,0.5)",
            }}
          />
          <div className="w-16 h-px bg-gradient-to-l from-transparent to-[#00F0FF] opacity-30" />
        </div>
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), 
                           linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
        }}
      />
    </section>
  );
}
