"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import type { KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { workAllCasesData, workFilterData } from "../../data/workData";
import { caseStudiesData } from "../../data/caseStudyData";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface WorkAllCasesProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

interface CombinedCaseStudy {
  id: string;
  title: string;
  category: string;
  categoryValue: string;
  result: string;
  resultLabel: string;
  description: string;
  region: string;
  isAiGenerated?: boolean;
  slug?: string;
  caseStudyUrl?: string;
}

const colorMap: Record<string, string> = {
  revenue: "text-green-400 bg-green-500/10",
  agents: "text-blue-400 bg-blue-500/10",
  growth: "text-orange-400 bg-orange-500/10",
  intelligence: "text-purple-400 bg-purple-500/10",
  products: "text-pink-400 bg-pink-500/10",
  branding: "text-cyan-400 bg-cyan-500/10",
};

const serviceUrlMap: Record<string, string> = {
  revenue: "/services/revenue-acceleration",
  agents: "/services/autonomous-agent-systems",
  growth: "/services/autonomous-growth-systems",
  intelligence: "/services/intelligence-decision-systems",
  products: "/services/ai-product-architecture",
  branding: "/services/ai-brand-digital-experience",
};

export default function WorkAllCases({ activeFilter, onFilterChange }: WorkAllCasesProps) {
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [aiGeneratedCases, setAiGeneratedCases] = useState<any[]>([]);

  // Convert AI case studies to work data format and assign to appropriate categories
  const aiWorkCases = useMemo(() => {
    return aiGeneratedCases.map((cs, index) => {
      // Assign AI case studies to appropriate categories based on content
      const title = cs.heroData?.h1 || cs.title || 'AI Case Study';
      const description = cs.heroData?.subtext || cs.heroData?.headline || 'AI-powered solution with automated content creation and validation.';
      
      // Determine category based on content
      let category = 'Revenue Systems';
      let categoryValue = 'revenue';
      let result = '+42%';
      let resultLabel = 'Revenue Growth';
      
      if (title.toLowerCase().includes('agent') || description.toLowerCase().includes('automation')) {
        category = 'AI Agents';
        categoryValue = 'agents';
        result = '70%';
        resultLabel = 'Automation';
      } else if (title.toLowerCase().includes('intelligence') || description.toLowerCase().includes('decision')) {
        category = 'Intelligence Systems';
        categoryValue = 'intelligence';
        result = '45%';
        resultLabel = 'ROI Improvement';
      } else if (title.toLowerCase().includes('growth') || description.toLowerCase().includes('scale')) {
        category = 'Growth Systems';
        categoryValue = 'growth';
        result = '3x';
        resultLabel = 'Growth';
      }
      
      return {
        id: `ai-${index}`,
        title,
        category,
        categoryValue,
        result,
        resultLabel,
        description,
        region: cs.globalData?.regions?.[0] || 'Global',
        slug: cs.slug
      };
    });
  }, [aiGeneratedCases]);

  const filteredCases = useMemo(() => {
    const allCases = [...workAllCasesData.caseStudies, ...aiWorkCases];
    
    if (activeFilter === 'all') {
      return allCases;
    }
    
    return allCases.filter((study: any) => {
      const categoryMatch = activeFilter === study.categoryValue;
      const searchMatch = study.title.toLowerCase().includes(activeFilter.toLowerCase());
      return categoryMatch && searchMatch;
    });
  }, [activeFilter, aiWorkCases]);

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>, url: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      router.push(url);
    }
  };

  useEffect(() => {
    if (!gridRef.current) return;
    
    const cards = gridRef.current.querySelectorAll(".case-card");
    
    // Kill any existing ScrollTriggers for these cards
    cards.forEach((card) => {
      ScrollTrigger.getAll().forEach(st => {
        if (st.vars.trigger === card) st.kill();
      });
    });

    const ctx = gsap.context(() => {
      gsap.fromTo(cards,
        { y: 40, opacity: 0 },
        { 
          y: 0, 
          opacity: 1, 
          duration: 0.6, 
          stagger: 0.05,
          ease: EASE, 
          scrollTrigger: { 
            trigger: gridRef.current, 
            start: "top 85%",
            toggleActions: "play none none none"
          } 
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [filteredCases]);

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-8 text-center">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white">{workAllCasesData.title}</h2>
        </div>
        
        {/* Filter */}
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {workFilterData.categories.map((category) => (
            <button
              key={category.value}
              onClick={() => onFilterChange(category.value)}
              className={`px-4 py-2 text-sm font-medium transition-all duration-300 rounded-full ${
                activeFilter === category.value
                  ? "bg-white text-[#0B0B0C]"
                  : "bg-white/5 text-white/70 border border-white/10 hover:bg-white/10 hover:text-white"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCases.map((study: any) => {
            const colorClass = colorMap[study.categoryValue] || "text-white bg-white/10";
            
            const studyId = Number(study.id);
            const caseStudySlug = study.slug ?? (Number.isFinite(studyId) ? caseStudiesData[studyId]?.slug : undefined);
            const caseStudyUrl = study.caseStudyUrl ?? (caseStudySlug ? `/case-study/${caseStudySlug}` : "/case-study");
            return (
              <article
                key={`${activeFilter}-${study.id}`}
                role="link"
                tabIndex={0}
                onClick={() => router.push(caseStudyUrl)}
                onKeyDown={(event) => handleCardKeyDown(event, caseStudyUrl)}
                className="case-card group bg-white/[0.03] border border-white/10 rounded-xl p-6 hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500 cursor-pointer"
              >
                {/* Category & Result */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${colorClass}`}>
                      {study.category}
                    </span>
                    {study.region && (
                      <span className="px-3 py-1 text-xs font-medium rounded-full bg-white/5 text-white/80 border border-white/10">
                        {study.region}
                      </span>
                    )}
                  </div>
                  <span className="text-2xl font-bold text-white">{study.result}</span>
                </div>

                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-white/80 transition-colors">
                  {study.title}
                </h3>
                <p className="text-[#D4D4D8] text-sm mb-4">{study.description}</p>

                <div className="flex items-center gap-4">
                  <a
                    href={caseStudyUrl}
                    className="flex items-center gap-2 text-sm font-medium text-white/50 group-hover:text-white transition-colors"
                    onClick={(event) => event.stopPropagation()}
                  >
                    View Case Study
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </a>
                  {serviceUrlMap[study.categoryValue] && (
                    <a
                      href={serviceUrlMap[study.categoryValue]}
                      className="flex items-center gap-2 text-xs font-medium text-blue-400 hover:text-blue-300 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Explore Service
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {filteredCases.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[#D4D4D8]">No case studies found for this category.</p>
          </div>
        )}
      </div>
    </section>
  );
}
