"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

interface PortfolioCTAProps {
  data: {
    headline: string;
    primaryCta: string;
    secondaryCta: string;
  };
}

export default function PortfolioCTA({ data }: PortfolioCTAProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(".cta-headline",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: EASE,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
          },
        }
      );

      gsap.fromTo(".cta-buttons",
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          delay: 0.2,
          ease: EASE,
          scrollTrigger: {
            trigger: section,
            start: "top 80%",
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0B0B0C]"
    >
      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 text-center">
        <h2 className="cta-headline text-[clamp(2rem,4vw,3rem)] font-bold text-white mb-12 leading-tight">
          {data.headline}
        </h2>
        <div className="cta-buttons flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/contact"
            className="group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white text-[#0B0B0C] font-semibold rounded-lg hover:bg-[#A1A1AA] transition-all duration-500 button-neon"
          >
            {data.primaryCta}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/contact"
            className="group inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white/5 border border-white/10 text-white font-semibold rounded-lg hover:bg-white/10 hover:border-white/20 transition-all duration-500"
          >
            {data.secondaryCta}
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
