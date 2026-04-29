"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesIndustriesData } from "../../data/servicesData";
import { ShoppingBag, Cloud, Rocket, Users, Building2, Globe } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const iconMap: Record<string, React.ReactNode> = {
  shopping: <ShoppingBag className="w-6 h-6" />,
  cloud: <Cloud className="w-6 h-6" />,
  rocket: <Rocket className="w-6 h-6" />,
  users: <Users className="w-6 h-6" />,
  building: <Building2 className="w-6 h-6" />,
};

export default function ServicesIndustries() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".industries-animate",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.1,
          ease: EASE,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 75%",
          },
        }
      );

      gsap.fromTo(
        ".industry-card",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: EASE,
          scrollTrigger: {
            trigger: ".industries-grid",
            start: "top 80%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="industries-animate text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            {servicesIndustriesData.title}
          </h2>
          <p className="industries-animate text-lg text-[#D4D4D8]">
            {servicesIndustriesData.subtitle}
          </p>
        </div>

        {/* Industries Grid */}
        <div className="industries-grid grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-12">
          {servicesIndustriesData.industries.map((industry) => (
            <div
              key={industry.name}
              className="industry-card group p-6 rounded-xl bg-white/[0.03] border border-white/10 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500 text-center"
            >
              <div className="flex justify-center mb-3 text-white/80 group-hover:text-white/80 transition-colors">
                {iconMap[industry.icon]}
              </div>
              <h3 className="text-sm font-medium text-white">{industry.name}</h3>
            </div>
          ))}
        </div>

        {/* GEO Locations */}
        <div className="industries-animate flex flex-wrap items-center justify-center gap-4">
          <div className="flex items-center gap-2 text-[#D4D4D8]">
            <Globe className="w-4 h-4" />
            <span className="text-sm">{servicesIndustriesData.geoTitle}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {servicesIndustriesData.locations.map((location) => (
              <span
                key={location}
                className="px-3 py-1 text-xs font-medium text-white/70 bg-white/10 rounded-full border border-white/10"
              >
                {location}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
