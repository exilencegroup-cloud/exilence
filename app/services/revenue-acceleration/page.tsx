"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import RevenueServiceHero from "../../sections/revenue-service/RevenueServiceHero";
import RevenueWhatWeBuild from "../../sections/revenue-service/RevenueWhatWeBuild";
import RevenueProcess from "../../sections/revenue-service/RevenueProcess";
import RevenueUseCases from "../../sections/revenue-service/RevenueUseCases";
import RevenueOutcomes from "../../sections/revenue-service/RevenueOutcomes";
import RevenueTechStack from "../../sections/revenue-service/RevenueTechStack";
import RevenueGlobalPositioning from "../../sections/revenue-service/RevenueGlobalPositioning";
import RevenueFAQ from "../../sections/revenue-service/RevenueFAQ";
import RevenueFinalCTA from "../../sections/revenue-service/RevenueFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function RevenueServicePage() {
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
      <RevenueServiceHero />
      <RevenueWhatWeBuild />
      <RevenueProcess />
      <RevenueUseCases />
      <RevenueOutcomes />
      <RevenueTechStack />
      <RevenueGlobalPositioning />
      <RevenueFAQ />
      <RevenueFinalCTA />
    </main>
  );
}
