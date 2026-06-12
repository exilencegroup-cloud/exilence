"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { servicesFaqData } from "../../data/servicesData";
import { aiGuidePages } from "../../data/seoLandingPages";
import { ChevronDown, HelpCircle } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ServicesFAQ() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".faq-animate",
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
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section ref={sectionRef} className="relative py-24 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="faq-animate inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-6">
              <HelpCircle className="w-4 h-4 text-[#D4D4D8]" />
              <span className="text-sm text-[#D4D4D8]">FAQ</span>
            </div>
            <h2 className="faq-animate text-3xl sm:text-4xl lg:text-5xl font-bold text-white">
              {servicesFaqData.title}
            </h2>
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {servicesFaqData.faqs.map((faq, index) => (
              <div
                key={index}
                className="faq-animate rounded-xl bg-white/[0.03] border border-white/10 overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-lg font-medium text-white pr-4">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-white/80 flex-shrink-0 transition-transform duration-300 ${
                      openIndex === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    openIndex === index ? "max-h-40" : "max-h-0"
                  }`}
                >
                  <p className="px-6 pb-6 text-[#D4D4D8] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="faq-animate mt-14 border-t border-white/10 pt-10">
            <div className="mb-6">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                AI automation guides
              </p>
              <h3 className="mt-3 text-2xl font-semibold text-white">
                Practical questions before you build
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {aiGuidePages.map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/ai-guides/${guide.slug}`}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-4 text-sm font-medium leading-6 text-[#D4D4D8] transition-colors hover:border-white/25 hover:text-white"
                >
                  {guide.question}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
