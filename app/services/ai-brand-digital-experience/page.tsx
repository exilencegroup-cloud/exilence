"use client";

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
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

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
