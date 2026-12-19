"use client";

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
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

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
