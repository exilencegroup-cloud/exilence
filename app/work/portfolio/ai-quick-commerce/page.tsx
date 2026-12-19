"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PortfolioPoster from "./sections/PortfolioPoster";
import PortfolioScrollSection from "./sections/PortfolioScrollSection";
import PortfolioCTA from "./sections/PortfolioCTA";
import { portfolioData } from "../../../data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

export default function PortfolioPage() {
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

  return (
    <main className="bg-[#0B0B0C] min-h-screen">
      <PortfolioPoster />
      <PortfolioScrollSection sections={portfolioData.sections} />
      <PortfolioCTA data={portfolioData.cta} />
    </main>
  );
}
