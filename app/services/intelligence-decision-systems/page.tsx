"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import IntelligenceServiceHero from "../../sections/intelligence-service/IntelligenceServiceHero";
import IntelligenceWhatWeBuild from "../../sections/intelligence-service/IntelligenceWhatWeBuild";
import IntelligenceProcess from "../../sections/intelligence-service/IntelligenceProcess";
import IntelligenceUseCases from "../../sections/intelligence-service/IntelligenceUseCases";
import IntelligenceOutcomes from "../../sections/intelligence-service/IntelligenceOutcomes";
import IntelligenceTechStack from "../../sections/intelligence-service/IntelligenceTechStack";
import IntelligenceGlobalPositioning from "../../sections/intelligence-service/IntelligenceGlobalPositioning";
import IntelligenceFAQ from "../../sections/intelligence-service/IntelligenceFAQ";
import IntelligenceFinalCTA from "../../sections/intelligence-service/IntelligenceFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function IntelligenceServicePage() {
  useEffect(() => {
    // Initialize Lenis for smooth scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
    });

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
      gsap.ticker.remove(lenis.raf);
    };
  }, []);

  return (
    <main className="bg-[#0B0B0C]">
      <IntelligenceServiceHero />
      <IntelligenceWhatWeBuild />
      <IntelligenceProcess />
      <IntelligenceUseCases />
      <IntelligenceOutcomes />
      <IntelligenceTechStack />
      <IntelligenceGlobalPositioning />
      <IntelligenceFAQ />
      <IntelligenceFinalCTA />
    </main>
  );
}
