"use client";

import { useEffect } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import PortfolioPoster from "./sections/PortfolioPoster";
import PortfolioScrollSection from "./sections/PortfolioScrollSection";
import PortfolioCTA from "./sections/PortfolioCTA";
import { portfolioData } from "../../../data/portfolioData";

gsap.registerPlugin(ScrollTrigger);

export default function PortfolioPage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.destroy();
    };
  }, []);

  return (
    <main className="bg-[#0B0B0C] min-h-screen">
      <PortfolioPoster />
      <PortfolioScrollSection sections={portfolioData.sections} />
      <PortfolioCTA data={portfolioData.cta} />
    </main>
  );
}
