"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { caseStudies, CaseStudy } from "../data/caseStudies";
import { useMousePosition } from "../hooks/useMousePosition";
import { useIsDesktop } from "../hooks/useMediaQuery";

gsap.registerPlugin(ScrollTrigger);

interface CaseItemProps {
  study: CaseStudy;
  index: number;
  isActive: boolean;
  onHover: (index: number | null) => void;
  mousePosition: { x: number; y: number };
}

function CaseItem({
  study,
  index,
  isActive,
  onHover,
  mousePosition,
}: CaseItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktop();

  useEffect(() => {
    if (!isDesktop || !imageRef.current) return;

    if (isActive) {
      // Image follows cursor with smooth delay
      gsap.to(imageRef.current, {
        x: mousePosition.x * 0.15,
        y: mousePosition.y * 0.15,
        duration: 0.6,
        ease: "power3.out",
      });
    }
  }, [isActive, mousePosition, isDesktop]);

  const handleMouseEnter = () => {
    onHover(index);
    if (itemRef.current) {
      // Text shift right
      gsap.to(itemRef.current.querySelector(".case-title"), {
        x: 12,
        duration: 0.3,
        ease: "power2.out",
      });
      // Brighten text
      gsap.to(itemRef.current.querySelector(".case-title"), {
        color: "#FFFFFF",
        duration: 0.3,
      });
    }
  };

  const handleMouseLeave = () => {
    onHover(null);
    if (itemRef.current) {
      // Reset text position
      gsap.to(itemRef.current.querySelector(".case-title"), {
        x: 0,
        duration: 0.3,
        ease: "power2.out",
      });
      // Reset text color
      gsap.to(itemRef.current.querySelector(".case-title"), {
        color: "#A1A1AA",
        duration: 0.3,
      });
    }
  };

  // Mobile tap handler
  const handleClick = () => {
    if (!isDesktop) {
      onHover(isActive ? null : index);
    }
  };

  return (
    <div
      ref={itemRef}
      className="relative py-8 lg:py-12 border-b border-white/[0.08] cursor-pointer group"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      <div className="flex items-center justify-between px-6 lg:px-20">
        {/* Project Name */}
        <div className="flex-1">
          <h3 className="case-title text-[clamp(1.5rem,4vw,3rem)] font-semibold text-[#D4D4D8] transition-colors duration-300">
            {study.title}
          </h3>
        </div>

        {/* Category - Hidden on mobile */}
        <div className="hidden lg:block flex-1">
          <span className="text-sm text-[#D4D4D8] tracking-wide">
            {study.category}
          </span>
        </div>

        {/* Year */}
        <div className="text-right">
          <span className="text-sm text-[#D4D4D8] font-light">{study.year}</span>
        </div>
      </div>

      {/* Cursor-following image (desktop only) */}
      {isDesktop && (
        <div
          ref={imageRef}
          className={`fixed pointer-events-none z-50 w-[350px] h-[250px] rounded-xl overflow-hidden transition-all duration-500 ${
            isActive ? "opacity-100 scale-100" : "opacity-0 scale-95"
          }`}
          style={{
            left: "50%",
            top: "50%",
            marginLeft: "-175px",
            marginTop: "-125px",
            filter: isActive ? "blur(0px)" : "blur(10px)",
            transform: isActive
              ? "scale(1)"
              : "scale(1.1)",
          }}
        >
          <img
            src={study.image}
            alt={study.title}
            className="w-full h-full object-cover"
          />
          <div
            className={`absolute inset-0 bg-gradient-to-br ${study.gradient} mix-blend-overlay`}
          />
        </div>
      )}

      {/* Mobile inline image */}
      {!isDesktop && isActive && (
        <div className="mt-6 px-6 lg:hidden">
          <div className="relative h-[200px] rounded-xl overflow-hidden">
            <img
              src={study.image}
              alt={study.title}
              className="w-full h-full object-cover"
            />
            <div
              className={`absolute inset-0 bg-gradient-to-br ${study.gradient} mix-blend-overlay`}
            />
          </div>
          <p className="mt-4 text-sm text-[#D4D4D8]">{study.description}</p>
        </div>
      )}
    </div>
  );
}

export default function CaseList() {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const mousePosition = useMousePosition(0.1);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title reveal animation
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

      // Staggered reveal for case items
      const items = sectionRef.current?.querySelectorAll(".case-item-wrapper");
      if (items) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 60%",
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
      id="case-list"
      className="relative py-20 lg:py-32 bg-[#0A0A0A]"
    >
      {/* Section header */}
      <div ref={titleRef} className="px-6 lg:px-20 mb-12 lg:mb-20">
        <span className="text-[#00F0FF] text-sm tracking-widest uppercase">
          Selected Projects
        </span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
          Case Studies
        </h2>
      </div>

      {/* Case list */}
      <div className="relative">
        {caseStudies.map((study, index) => (
          <div key={study.id} className="case-item-wrapper">
            <CaseItem
              study={study}
              index={index}
              isActive={activeIndex === index}
              onHover={setActiveIndex}
              mousePosition={mousePosition}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
