"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useIsDesktop } from "../hooks/useMediaQuery";
import Link from "next/link";
import { caseStudiesData } from "../data/caseStudyData";

gsap.registerPlugin(ScrollTrigger);

const caseStudies = [
  {
    id: 1,
    client: "Revenue Systems",
    title: "35–50% Revenue Growth",
    metric: "35–50%",
    description: "Full-funnel AI growth system with customer intelligence, conversion optimization, and retention systems",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80",
    tags: ["Ecommerce", "AI Growth", "Revenue"],
    url: "/case-study/ai-revenue-systems",
  },
  {
    id: 2,
    client: "Agent Systems",
    title: "40–60% Cost Reduction",
    metric: "40–60%",
    description: "AI-powered automation for customer support, marketing workflows, and backend operations",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop&q=80",
    tags: ["Automation", "AI Agents", "Operations"],
    url: "/case-study/ai-operational-automation",
  },
  {
    id: 3,
    client: "Intelligence Systems",
    title: "30–50% Churn Reduction",
    metric: "30–50%",
    description: "AI-powered churn prediction and lifecycle automation for SaaS retention",
    image: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800&h=600&fit=crop&q=80",
    tags: ["SaaS", "Retention", "AI Analytics"],
    url: "/case-study/ai-churn-reduction",
  },
  {
    id: 4,
    client: "Growth Systems",
    title: "2–3x Qualified Leads",
    metric: "2–3x",
    description: "AI-powered lead intelligence and funnel optimization for SaaS acquisition",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=600&fit=crop&q=80",
    tags: ["Lead Gen", "Funnel", "Growth"],
    url: "/case-study/ai-lead-generation",
  },
];

export default function HorizontalScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktop();

  useEffect(() => {
    // Only run horizontal scroll on desktop
    if (!isDesktop) {
      return;
    }
    
    const ctx = gsap.context(() => {
      const scrollContainer = scrollRef.current;
      const container = containerRef.current;

      if (scrollContainer && container) {
        const totalWidth = scrollContainer.scrollWidth - window.innerWidth;

        gsap.to(scrollContainer, {
          x: -totalWidth,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: () => `+=${totalWidth}`,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        });

        // Progress bar animation
        gsap.to(".horizontal-progress", {
          width: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: () => `+=${totalWidth}`,
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [isDesktop]);

  return (
    <section ref={sectionRef} className="relative bg-[#0B0B0C]">
      {/* Desktop - Horizontal Scroll */}
      <div ref={containerRef} className="hidden lg:block lg:h-[90vh] xl:h-screen overflow-hidden">
        {/* Header */}
        <div className="absolute top-10 left-6 sm:left-12 lg:left-20 z-10">
          <span className="text-[#D4D4D8] text-sm tracking-widest uppercase">
            Case Studies
          </span>
        </div>

        {/* Horizontal scrolling content */}
        <div
          ref={scrollRef}
          className="flex items-center h-full pl-6 sm:pl-12 lg:pl-20 pr-[50vw]"
        >
          {caseStudies.map((study) => (
            <Link
              key={study.id}
              href={study.url}
              className="flex-shrink-0 w-[80vw] sm:w-[60vw] lg:w-[40vw] mr-8 last:mr-0"
            >
              <div className="group h-[70vh] lg:h-[65vh] xl:h-[60vh] bg-[#111111] rounded-3xl border border-white/[0.08] overflow-hidden flex flex-col hover:border-white/20 transition-all duration-500 hover:scale-[1.02]">
                {/* Image section */}
                <div className="relative h-[40%] overflow-hidden">
                  <img
                    src={study.image}
                    alt={study.client}
                    className="w-full h-full object-cover opacity-80 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105 group-hover:brightness-110"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] to-transparent" />
                </div>

                {/* Content section */}
                <div className="flex-1 p-8 lg:p-10 flex flex-col justify-between">
                  {/* Top section */}
                  <div>
                    <span className="text-[#D4D4D8] text-sm">{study.client}</span>
                    <div className="mt-6 flex items-baseline gap-4">
                      <span className="text-[clamp(3rem,6vw,5rem)] font-bold leading-none">
                        {study.metric}
                      </span>
                      <span className="text-[#D4D4D8]">{study.title}</span>
                    </div>
                  </div>

                  {/* Middle section */}
                  <p className="text-lg text-[#D4D4D8] max-w-md">
                    {study.description}
                  </p>

                  {/* Bottom section */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {study.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 text-xs bg-white/5 rounded-full text-[#D4D4D8]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="w-12 h-12 rounded-full bg-white text-[#0B0B0C] flex items-center justify-center opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:scale-110">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {/* End card */}
          <div className="flex-shrink-0 w-[40vw] h-[60vh] flex items-center justify-center">
            <div className="text-center">
              <p className="text-2xl font-bold mb-4">Want to see more?</p>
              <button className="inline-flex items-center gap-2 text-[#D4D4D8] hover:text-white transition-colors duration-300">
                View all case studies
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="absolute bottom-10 left-6 sm:left-12 lg:left-20 right-6 sm:right-12 lg:right-20">
          <div className="h-px bg-white/10 relative overflow-hidden">
            <div className="horizontal-progress absolute inset-y-0 left-0 bg-white w-0" />
          </div>
        </div>
      </div>

      {/* Mobile/Tablet - Vertical Stack */}
      <div className="lg:hidden py-16 md:py-20 px-6 sm:px-12">
        <span className="text-[#D4D4D8] text-sm tracking-widest uppercase block mb-8">
          Case Studies
        </span>

        <div className="space-y-6 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">
          {caseStudies.map((study) => (
            <Link
              key={study.id}
              href={study.url}
              className="group bg-[#111111] rounded-2xl border border-white/[0.08] overflow-hidden hover:border-white/20 transition-all duration-300 block"
            >
              {/* Image section */}
              <div className="relative h-40 overflow-hidden">
                <img
                  src={study.image}
                  alt={study.client}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111] to-transparent" />
              </div>

              {/* Content section */}
              <div className="p-6">
                <span className="text-[#D4D4D8] text-sm">{study.client}</span>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-3xl font-bold leading-none">
                    {study.metric}
                  </span>
                  <span className="text-[#D4D4D8] text-sm">{study.title}</span>
                </div>
                <p className="mt-3 text-sm text-[#D4D4D8]">
                  {study.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {study.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-1 text-xs bg-white/5 rounded-full text-[#D4D4D8]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Mobile end card */}
        <div className="mt-12 text-center">
          <p className="text-xl font-bold mb-3">Want to see more?</p>
          <button className="inline-flex items-center gap-2 text-[#D4D4D8] hover:text-white transition-colors duration-300 text-sm">
            View all case studies
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
