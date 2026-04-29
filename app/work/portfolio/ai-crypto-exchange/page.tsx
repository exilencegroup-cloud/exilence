"use client";

import Hero from "./sections/Hero";
import Problem from "./sections/Problem";
import Shift from "./sections/Shift";
import ProductExperience from "./sections/ProductExperience";
import Architecture from "./sections/Architecture";
import TechStack from "./sections/TechStack";
import UseCases from "./sections/UseCases";
import Impact from "./sections/Impact";
import CTA from "./sections/CTA";

export default function QPortfolio() {
  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white">
      <Hero />
      <Problem />
      <Shift />
      <ProductExperience />
      <Architecture />
      <TechStack />
      <UseCases />
      <Impact />
      <CTA />
    </div>
  );
}
