"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const glossaryTerms = [
  {
    term: "AI Agents",
    definition: "Autonomous software programs that perform specific tasks independently without human intervention. AI agents can handle customer support, data processing, and workflow automation 24/7.",
  },
  {
    term: "Revenue Systems",
    definition: "AI-powered tools and systems designed to directly increase sales, optimize pricing, and improve customer lifetime value through predictive analytics and personalization.",
  },
  {
    term: "Intelligence Systems",
    definition: "Data-driven decision-making tools that use machine learning and predictive analytics to provide insights, forecast trends, and optimize business operations.",
  },
  {
    term: "Growth Systems",
    definition: "Self-improving AI systems that continuously optimize marketing campaigns, customer acquisition, and business processes to drive sustainable growth.",
  },
  {
    term: "AI Products",
    definition: "Complete software applications built with AI at their core, designed to solve specific business problems or enhance user experiences through intelligent features.",
  },
  {
    term: "Machine Learning",
    definition: "A subset of AI that enables systems to learn and improve from experience without being explicitly programmed. Used for pattern recognition, predictions, and automation.",
  },
  {
    term: "Predictive Analytics",
    definition: "The use of statistical algorithms and machine learning techniques to identify the likelihood of future outcomes based on historical data.",
  },
  {
    term: "Natural Language Processing (NLP)",
    definition: "AI technology that enables computers to understand, interpret, and generate human language, used in chatbots, content analysis, and customer communication.",
  },
  {
    term: "Automation",
    definition: "The use of technology to perform tasks with minimal human intervention. AI automation goes beyond simple scripts by making intelligent decisions.",
  },
  {
    term: "ROI (Return on Investment)",
    definition: "A measure of the profitability of an investment. For AI systems, ROI is calculated through metrics like revenue growth, cost savings, and efficiency improvements.",
  },
];

export default function WorkGlossary() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".glossary-header",
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 90%" } }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1000px] mx-auto px-6 lg:px-20">
        <div className="glossary-header text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full mb-4">
            <BookOpen className="w-4 h-4 text-[#D4D4D8]" />
            <span className="text-sm text-white/70">AI Glossary</span>
          </div>
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold text-white mb-4">
            Key AI Terminology
          </h2>
          <p className="text-[#D4D4D8] max-w-xl mx-auto mb-6">
            Understand the essential terms and concepts used in AI development and implementation.
          </p>
          <button
            onClick={toggleExpand}
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all duration-300 text-white"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Collapse Glossary
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Expand Glossary
              </>
            )}
          </button>
        </div>

        <div
          className={`overflow-hidden transition-all duration-500 ease-out ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            {glossaryTerms.map((item, i) => (
              <div
                key={i}
                className="p-5 bg-white/[0.03] border border-white/10 rounded-xl hover:border-white/15 transition-colors"
              >
                <h3 className="text-lg font-bold text-white mb-2">{item.term}</h3>
                <p className="text-[#D4D4D8] text-sm leading-relaxed">{item.definition}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
