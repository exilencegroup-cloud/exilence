"use client";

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
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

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
