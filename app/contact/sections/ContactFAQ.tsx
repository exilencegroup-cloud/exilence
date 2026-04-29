"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { contactFaqData } from "../../data/contactData";
import { Plus, Minus } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

export default function ContactFAQ() {
  const sectionRef = useRef<HTMLElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".faq-header", 
        { y: 40, opacity: 0 }, 
        { y: 0, opacity: 1, duration: 0.8, ease: EASE, scrollTrigger: { trigger: sectionRef.current, start: "top 80%" } }
      );

      const items = sectionRef.current?.querySelectorAll(".faq-item");
      items?.forEach((item, i) => {
        gsap.fromTo(item, 
          { y: 30, opacity: 0 }, 
          { 
            y: 0, 
            opacity: 1, 
            duration: 0.6, 
            delay: i * 0.1, 
            ease: EASE,
            scrollTrigger: { trigger: item, start: "top 90%" }
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section ref={sectionRef} className="relative py-32 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[900px] mx-auto px-6 lg:px-20">
        {/* Header */}
        <div className="faq-header text-center mb-16">
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-4">
            {contactFaqData.title}
          </h2>
          <div className="w-24 h-px bg-white/30 mx-auto" />
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {contactFaqData.faqs.map((faq, i) => (
            <div 
              key={i}
              className="faq-item bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden hover:border-white/15 transition-colors"
            >
              <button
                onClick={() => toggleFAQ(i)}
                className="w-full flex items-center justify-between p-6 text-left"
              >
                <span className="text-lg font-medium text-white pr-8">{faq.question}</span>
                <div className={`flex-shrink-0 w-8 h-8 flex items-center justify-center bg-white/10 rounded-lg transition-all duration-300 ${openIndex === i ? 'bg-white/20' : ''}`}>
                  {openIndex === i ? (
                    <Minus className="w-5 h-5 text-white" />
                  ) : (
                    <Plus className="w-5 h-5 text-white" />
                  )}
                </div>
              </button>
              
              <div 
                className={`overflow-hidden transition-all duration-500 ease-out ${openIndex === i ? 'max-h-48 opacity-100' : 'max-h-0 opacity-0'}`}
              >
                <div className="px-6 pb-6">
                  <p className="text-[#D4D4D8] leading-relaxed">{faq.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
