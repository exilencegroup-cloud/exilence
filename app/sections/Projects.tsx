"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

const projects = [
  {
    id: 100,
    title: "RapidRoute - AI-Powered Quick Commerce Platform",
    category: "Portfolio",
    description: "A next-generation quick commerce platform with AI-powered personalization, real-time inventory, and ultra-fast delivery systems.",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=600&fit=crop&q=80",
    gradient: "from-violet-500/20 to-purple-600/20",
    portfolioUrl: "/work/portfolio/ai-quick-commerce",
  },
  {
    id: 101,
    title: "Brandentify - AI Personal Branding",
    category: "Portfolio",
    description: "An AI-powered professional networking platform designed to help individuals build, manage, and scale their personal brand.",
    image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800&h=600&fit=crop&q=80",
    gradient: "from-blue-500/20 to-cyan-600/20",
    portfolioUrl: "/work/portfolio/brandentify",
  },
  {
    id: 102,
    title: "Q - AI Financial Intelligence",
    category: "Portfolio",
    description: "An AI-driven financial intelligence platform for investors to analyze markets and make data-backed decisions.",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop&q=80",
    gradient: "from-emerald-500/20 to-teal-600/20",
    portfolioUrl: "/work/portfolio/ai-crypto-exchange",
  },
  {
    id: 103,
    title: "Skillshot - AI Mobile App for Skilled Professionals",
    category: "Portfolio",
    description: "A mobile application connecting skilled professionals with clients, featuring digital business cards and booking system.",
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800&h=600&fit=crop&q=80",
    gradient: "from-orange-500/20 to-red-600/20",
    portfolioUrl: "/work/portfolio/skillshot",
  },
];

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.querySelectorAll(".project-card");

      if (cards) {
        gsap.fromTo(
          cards,
          {
            y: 80,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.15,
            ease: "power4.out",
            scrollTrigger: {
              trigger: cardsRef.current,
              start: "top 80%",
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
      className="relative py-32 px-6 sm:px-12 lg:px-20"
    >
      {/* Section header */}
      <div className="max-w-[1440px] mx-auto mb-16 px-6 sm:px-12 lg:px-20">
        <span className="text-[#D4D4D8] text-sm tracking-widest uppercase">
          Selected Work
        </span>
        <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold">
          Featured Projects
        </h2>
      </div>

      {/* Projects grid */}
      <div
        ref={cardsRef}
        className="max-w-[1440px] mx-auto px-6 sm:px-12 lg:px-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8"
      >
        {projects.map((project) => (
          <Link
            key={project.id}
            href={project.portfolioUrl}
            className="project-card group relative overflow-hidden rounded-2xl bg-[#111111] border border-white/[0.08] cursor-pointer transition-all duration-500 hover:scale-[1.03] hover:-translate-y-1 hover:shadow-2xl hover:shadow-white/5 hover:border-white/20"
          >
            {/* Card content */}
            <div className="relative h-[300px] sm:h-[400px] lg:h-[500px] p-8 flex flex-col justify-between">
            {/* Image background */}
              <div className="absolute inset-0 overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover opacity-60 transition-all duration-500 group-hover:opacity-90 group-hover:scale-105 group-hover:brightness-110"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/50 to-transparent" />
              </div>

              {/* Gradient overlay on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${project.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-overlay`}
              />

              {/* Top section */}
              <div className="relative z-10 flex justify-between items-start">
                <span className="text-[#D4D4D8] text-sm">{project.category}</span>
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 group-hover:scale-110 transition-all duration-300">
                  <ArrowUpRight className="w-5 h-5 text-white/80 group-hover:text-white group-hover:translate-x-1 group-hover:-translate-y-1 transition-all duration-300" />
                </div>
              </div>

              {/* Bottom section */}
              <div className="relative z-10">
                <h3 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white group-hover:tracking-wide transition-all duration-300">
                  {project.title}
                </h3>
                <p className="mt-2 text-[#D4D4D8] text-xs sm:text-sm max-w-sm opacity-100 sm:opacity-70 group-hover:opacity-100 transition-all duration-300 transform group-hover:translate-x-1">
                  {project.description}
                </p>
              </div>

              {/* Hover glow effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-white/5 to-transparent" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
