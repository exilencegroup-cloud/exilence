"use client";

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
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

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
