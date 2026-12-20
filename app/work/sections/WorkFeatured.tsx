"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { workFeaturedData } from "../../data/workData";
import { ArrowRight, Sparkles, Stethoscope } from "lucide-react";
import FeaturedStill from "./FeaturedStills";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

// Custom Professional Logos for Portfolio Apps

// RapidRoute - Stylized R with motion lines (delivery/logistics brand)
const RapidRouteIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <defs>
      <linearGradient id="rr-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#8B5CF6" />
      </linearGradient>
    </defs>
    <path d="M8 4L4 8v8l4 4h8l4-4V8l-4-4H8z" fill="url(#rr-gradient)" opacity="0.1" />
    <path d="M7 7l3 3 5-5" stroke="url(#rr-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 10l3 3 5-5" stroke="url(#rr-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
    <circle cx="18" cy="18" r="2" fill="url(#rr-gradient)" />
    <path d="M18 16v4m-2-2h4" stroke="url(#rr-gradient)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// Brandentify - Personal Branding Icon
const BrandentifyIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <defs>
      <linearGradient id="bd-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#A855F7" />
        <stop offset="100%" stopColor="#EC4899" />
      </linearGradient>
    </defs>
    <path d="M12 2L10 6H14L12 2Z" fill="url(#bd-gradient)" />
    <path d="M12 6V12" stroke="url(#bd-gradient)" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M8 12L12 18L16 12" stroke="url(#bd-gradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 18V22" stroke="url(#bd-gradient)" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
);

// Q - Stylized Q with financial chart (financial intelligence)
const QIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <defs>
      <linearGradient id="qf-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#8B5CF6" />
        <stop offset="100%" stopColor="#3B82F6" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#qf-gradient)" strokeWidth="2" />
    <path d="M15 15a3 3 0 11-6 0 3 3 0 016 0z" fill="url(#qf-gradient)" />
    <path d="M9 7l6 0" stroke="url(#qf-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M9 10l4 0" stroke="url(#qf-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M15 15l2 2" stroke="url(#qf-gradient)" strokeWidth="2" strokeLinecap="round" />
    <path d="M7 14l1-1 1 1" stroke="url(#qf-gradient)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Skillshot - Target with skill markers (professional services)
const SkillshotIcon = ({ className }: { className?: string }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className={className}>
    <defs>
      <linearGradient id="ss-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#EF4444" />
      </linearGradient>
    </defs>
    <circle cx="12" cy="12" r="9" stroke="url(#ss-gradient)" strokeWidth="1.5" opacity="0.3" />
    <circle cx="12" cy="12" r="6" stroke="url(#ss-gradient)" strokeWidth="2" />
    <circle cx="12" cy="12" r="3" fill="url(#ss-gradient)" />
    <circle cx="12" cy="3" r="1.5" fill="url(#ss-gradient)" />
    <circle cx="21" cy="12" r="1.5" fill="url(#ss-gradient)" />
    <circle cx="12" cy="21" r="1.5" fill="url(#ss-gradient)" />
    <circle cx="3" cy="12" r="1.5" fill="url(#ss-gradient)" />
  </svg>
);

const iconMap: Record<string, React.ElementType> = {
  "AI Clinical Scribe Platform": Stethoscope,
  "RapidRoute - AI-Powered Quick Commerce Platform": RapidRouteIcon,
  "Brandentify - AI Personal Branding Platform": BrandentifyIcon,
  "Q - AI-Powered Financial Intelligence Platform": QIcon,
  "Skillshot - AI Mobile App for Skilled Professionals": SkillshotIcon,
};

const colorMap: Record<string, string> = {
  "Revenue Systems": "green",
  "Agent Systems": "blue",
  "Growth Systems": "orange",
};

const serviceUrlMap: Record<string, string> = {
  "Revenue Systems": "/services/revenue-acceleration",
  "Agent Systems": "/services/autonomous-agent-systems",
  "Growth Systems": "/services/autonomous-growth-systems",
  "Intelligence Systems": "/services/intelligence-decision-systems",
  "AI Products": "/services/ai-product-architecture",
  "Branding & Websites": "/services/ai-brand-digital-experience",
};

export default function WorkFeatured() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".featured-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const cards = sectionRef.current?.querySelectorAll(".featured-card");
      cards?.forEach((card, i) => {
        gsap.fromTo(card,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, delay: i * 0.15, ease: EASE, scrollTrigger: { trigger: card, start: "top 85%" } }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative py-16 md:py-20 lg:py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="featured-header mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <Sparkles className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">Featured</span>
          </div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white">{workFeaturedData.title}</h2>
        </div>

        {workFeaturedData.caseStudies.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {workFeaturedData.caseStudies.map((study) => {
              const Icon = iconMap[study.title] || iconMap[study.category] || (() => (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-white">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                </svg>
              ));
              const color = study.isPortfolio ? "white" : (colorMap[study.category] || "white");
              const cardLink = study.isPortfolio ? study.portfolioUrl : `/case-study?id=${study.id}`;

              return (
                <a
                  key={study.id}
                  href={cardLink}
                  className="featured-card group relative bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-500 cursor-pointer block"
                >
                  {/* Image */}
                  <div className="relative h-64 overflow-hidden">
                    {study.visual ? (
                      <FeaturedStill visual={study.visual} title={study.title} />
                    ) : (
                      <Image
                        src={study.image}
                        alt={`${study.title} - ${study.description} Result: ${study.result} ${study.resultLabel} in ${study.region}`}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/20 to-transparent" />

                    {/* Category Badge */}
                    <div className="absolute top-4 left-4 flex items-center justify-center w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full">
                      <Icon className="w-5 h-5 text-white" />
                    </div>

                    {/* Region Badge */}
                    {study.region && (
                      <div className="absolute top-4 right-4 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full border border-white/20">
                        <span className="text-xs text-white/70 font-medium">{study.region}</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4 md:p-6">
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-white/80 transition-colors">
                      {study.title}
                    </h3>
                    <p className="text-[#D4D4D8] text-sm mb-4">{study.description}</p>

                    {study.tags?.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5 mb-4" aria-label="Key features">
                        {study.tags.map((tag: string) => (
                          <li key={tag} className="px-2 py-0.5 rounded-full border border-white/10 text-[11px] text-white/60">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-2 text-sm font-medium text-white/70 group-hover:text-white transition-colors">
                        {study.isPortfolio ? "View Portfolio" : "View Case Study"}
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                      {!study.isPortfolio && serviceUrlMap[study.category] && (
                        <a
                          href={serviceUrlMap[study.category]}
                          className="flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                          onClick={(e) => e.stopPropagation()}
                        >
                          Explore Service
                          <ArrowRight className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        ) : null}
      </div>
    </section>
  );
}
