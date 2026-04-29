"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import AgentServiceHero from "../../sections/agent-service/AgentServiceHero";
import AgentWhatWeBuild from "../../sections/agent-service/AgentWhatWeBuild";
import AgentProcess from "../../sections/agent-service/AgentProcess";
import AgentUseCases from "../../sections/agent-service/AgentUseCases";
import AgentOutcomes from "../../sections/agent-service/AgentOutcomes";
import AgentTechStack from "../../sections/agent-service/AgentTechStack";
import AgentGlobalPositioning from "../../sections/agent-service/AgentGlobalPositioning";
import AgentFAQ from "../../sections/agent-service/AgentFAQ";
import AgentFinalCTA from "../../sections/agent-service/AgentFinalCTA";

gsap.registerPlugin(ScrollTrigger);

export default function AgentServicePage() {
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
      <AgentServiceHero />
      <AgentWhatWeBuild />
      <AgentProcess />
      <AgentUseCases />
      <AgentOutcomes />
      <AgentTechStack />
      <AgentGlobalPositioning />
      <AgentFAQ />
      <AgentFinalCTA />
    </main>
  );
}
