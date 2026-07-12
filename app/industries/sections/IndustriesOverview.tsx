"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { industriesData } from "../../data/industriesData";
import { allIndustrySolutionPages } from "../../data/seoLandingPages";
import { ShoppingCart, Cloud, Rocket, Users, Building2 } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  ShoppingCart: <ShoppingCart className="w-8 h-8" />,
  Cloud: <Cloud className="w-8 h-8" />,
  Rocket: <Rocket className="w-8 h-8" />,
  Users: <Users className="w-8 h-8" />,
  Building2: <Building2 className="w-8 h-8" />,
};

export default function IndustriesOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".overview-title",
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(
        cardRefs.current,
        { y: 40, opacity: 0, scale: 0.95 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="overview"
      className="relative py-24 bg-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <h2 className="overview-title text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-16 text-center">
          {industriesData.overview.title}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {industriesData.overview.industries.map((industry, index) => (
            <div
              key={industry.id}
              ref={(el) => {
                if (el) cardRefs.current[index] = el;
              }}
              className="group relative p-8 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 backdrop-blur-sm hover:border-white/20 hover:scale-105 transition-all duration-500 cursor-pointer"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <div className="text-purple-400">
                    {iconMap[industry.icon]}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-white">
                  {industry.name}
                </h3>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 border-t border-white/10 pt-10">
          <div className="mb-8 max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
              Specialized AI solution pages
            </p>
            <h3 className="mt-3 text-2xl font-semibold text-white">
              Explore AI by industry
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {allIndustrySolutionPages.map((industry) => (
              <Link
                key={industry.slug}
                href={`/industries/${industry.slug}`}
                className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm font-medium leading-6 text-[#D4D4D8] transition-colors hover:border-white/25 hover:text-white"
              >
                {industry.keyword}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

