"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { featuredCases } from "../data/caseStudies";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

interface FeaturedCaseBlockProps {
  caseStudy: (typeof featuredCases)[0];
  index: number;
  isReversed: boolean;
}

function FeaturedCaseBlock({
  caseStudy,
  index,
  isReversed,
}: FeaturedCaseBlockProps) {
  const blockRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Block fade in + slide up
      gsap.fromTo(
        blockRef.current,
        { opacity: 0, y: 80 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: blockRef.current,
            start: "top 75%",
            toggleActions: "play none none reverse",
          },
        }
      );

      // Image parallax zoom on scroll
      const imgElement = imageRef.current?.querySelector("img");
      if (imgElement) {
        gsap.fromTo(
          imgElement,
          { scale: 1 },
          {
            scale: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: blockRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      // Text stagger animation
      const textElements = textRef.current?.querySelectorAll(".animate-text");
      if (textElements) {
        gsap.fromTo(
          textElements,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: textRef.current,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, blockRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={blockRef}
      className={`flex flex-col ${
        isReversed ? "lg:flex-row-reverse" : "lg:flex-row"
      } gap-8 lg:gap-16 items-center py-16 lg:py-24`}
    >
      {/* Image Section */}
      <div className="w-full lg:w-1/2">
        <div
          ref={imageRef}
          className="relative aspect-[4/3] rounded-2xl overflow-hidden"
        >
          <img
            src={caseStudy.image}
            alt={caseStudy.subtitle}
            className="w-full h-full object-cover"
          />

          {/* Gradient overlay */}
          <div
            className={`absolute inset-0 bg-gradient-to-br ${caseStudy.gradient} mix-blend-overlay`}
          />

          {/* AI Node Lines Overlay */}
          <svg
            className="absolute inset-0 w-full h-full opacity-[0.03]"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <pattern
                id={`grid-${index}`}
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="20" cy="20" r="1" fill="#00F0FF" />
                <line
                  x1="20"
                  y1="20"
                  x2="60"
                  y2="20"
                  stroke="#00F0FF"
                  strokeWidth="0.5"
                />
                <line
                  x1="20"
                  y1="20"
                  x2="20"
                  y2="60"
                  stroke="#00F0FF"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#grid-${index})`} />
          </svg>

          {/* Glow effect on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/50 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />
        </div>
      </div>

      {/* Text Section */}
      <div
        ref={textRef}
        className={`w-full lg:w-1/2 ${
          isReversed ? "lg:pr-8" : "lg:pl-8"
        }`}
      >
        <span className="animate-text text-[#00F0FF] text-sm tracking-widest uppercase">
          {caseStudy.subtitle}
        </span>

        <h3 className="animate-text mt-4 text-[clamp(2rem,4vw,3.5rem)] font-bold text-white leading-tight">
          {caseStudy.title}
        </h3>

        <p className="animate-text mt-6 text-lg text-[#D4D4D8] leading-relaxed">
          {caseStudy.description}
        </p>

        {/* Stats */}
        <div className="animate-text mt-8 flex flex-wrap gap-8">
          {caseStudy.stats.map((stat, i) => (
            <div key={i} className="text-center">
              <div className="text-2xl lg:text-3xl font-bold text-white">
                {stat.value}
              </div>
              <div className="text-sm text-[#D4D4D8] mt-1">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* CTA Link */}
        <div className="animate-text mt-8">
          <Link
            href={caseStudy.caseStudyUrl}
            className="group inline-flex items-center gap-2 text-white hover:text-[#00F0FF] transition-colors duration-300"
          >
            <span className="relative">
              View Case Study
              <span className="absolute bottom-0 left-0 w-0 h-px bg-[#00F0FF] group-hover:w-full transition-all duration-300" />
            </span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FeaturedCase() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header animation
      gsap.fromTo(
        headerRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: headerRef.current,
            start: "top 80%",
            toggleActions: "play none none reverse",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-20 lg:py-32 bg-[#0A0A0A]"
    >
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0D0D] to-[#0A0A0A] opacity-50" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-20">
        {/* Section Header */}
        <div ref={headerRef} className="mb-16 lg:mb-24">
          <span className="text-[#00F0FF] text-sm tracking-widest uppercase">
            Featured
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            Deep Dives
          </h2>
        </div>

        {/* Featured Case Blocks */}
        <div className="space-y-8 lg:space-y-0">
          {featuredCases.map((caseStudy, index) => (
            <FeaturedCaseBlock
              key={caseStudy.id}
              caseStudy={caseStudy}
              index={index}
              isReversed={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
