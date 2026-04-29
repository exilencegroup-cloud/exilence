"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import GrowthServiceHero from "../../sections/growth-service/GrowthServiceHero";
import GrowthWhatWeBuild from "../../sections/growth-service/GrowthWhatWeBuild";
import GrowthProcess from "../../sections/growth-service/GrowthProcess";
import GrowthUseCases from "../../sections/growth-service/GrowthUseCases";
import GrowthOutcomes from "../../sections/growth-service/GrowthOutcomes";
import GrowthTechStack from "../../sections/growth-service/GrowthTechStack";
import GrowthGlobalPositioning from "../../sections/growth-service/GrowthGlobalPositioning";
import GrowthFAQ from "../../sections/growth-service/GrowthFAQ";
import GrowthFinalCTA from "../../sections/growth-service/GrowthFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function GrowthServicePage() {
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
      <GrowthServiceHero />
      <GrowthWhatWeBuild />
      <GrowthProcess />
      <GrowthUseCases />
      <GrowthOutcomes />
      <GrowthTechStack />
      <GrowthGlobalPositioning />
      <GrowthFAQ />
      <GrowthFinalCTA />
    </main>
  );
}
