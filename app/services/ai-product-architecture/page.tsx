"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import NoiseOverlay from "../../components/NoiseOverlay";
import AIServiceHero from "../../sections/ai-service/AIServiceHero";
import AIWhatWeBuild from "../../sections/ai-service/AIWhatWeBuild";
import AIProcess from "../../sections/ai-service/AIProcess";
import AIUseCases from "../../sections/ai-service/AIUseCases";
import AIOutcomes from "../../sections/ai-service/AIOutcomes";
import AITechStack from "../../sections/ai-service/AITechStack";
import AIGlobalPositioning from "../../sections/ai-service/AIGlobalPositioning";
import AIFAQ from "../../sections/ai-service/AIFAQ";
import AIFinalCTA from "../../sections/ai-service/AIFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function AIProductArchitecturePage() {
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

  return (
    <main className="relative bg-[#0B0B0C]">
      <NoiseOverlay />
      
      {/* Hero Section */}
      <AIServiceHero />
      
      {/* What We Build */}
      <AIWhatWeBuild />
      
      {/* Process - Sticky Story */}
      <AIProcess />
      
      {/* Use Cases - Horizontal Scroll */}
      <AIUseCases />
      
      {/* Outcomes */}
      <AIOutcomes />
      
      {/* Tech Stack */}
      <AITechStack />
      
      {/* Global Positioning */}
      <AIGlobalPositioning />
      
      {/* FAQ */}
      <AIFAQ />
      
      {/* Final CTA */}
      <AIFinalCTA />
    </main>
  );
}
