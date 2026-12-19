"use client";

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
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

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
