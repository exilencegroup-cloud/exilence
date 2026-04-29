"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BrandServiceHero from "../../sections/brand-service/BrandServiceHero";
import BrandWhatWeBuild from "../../sections/brand-service/BrandWhatWeBuild";
import BrandProcess from "../../sections/brand-service/BrandProcess";
import BrandUseCases from "../../sections/brand-service/BrandUseCases";
import BrandOutcomes from "../../sections/brand-service/BrandOutcomes";
import BrandTechStack from "../../sections/brand-service/BrandTechStack";
import BrandGlobalPositioning from "../../sections/brand-service/BrandGlobalPositioning";
import BrandFAQ from "../../sections/brand-service/BrandFAQ";
import BrandFinalCTA from "../../sections/brand-service/BrandFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function BrandServicePage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
    });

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
      <BrandServiceHero />
      <BrandWhatWeBuild />
      <BrandProcess />
      <BrandUseCases />
      <BrandOutcomes />
      <BrandTechStack />
      <BrandGlobalPositioning />
      <BrandFAQ />
      <BrandFinalCTA />
    </main>
  );
}
