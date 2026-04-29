"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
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
  useEffect(() => {
    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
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
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000);
      });
    };
  }, []);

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
