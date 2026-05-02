"use client";

import { useEffect, useRef } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRegisterLenis } from "./context/LenisContext";

import NoiseOverlay from "./components/NoiseOverlay";
import Hero from "./sections/Hero";
import Statement from "./sections/Statement";
import Projects from "./sections/Projects";
import HomeCaseList from "./sections/HomeCaseList";
import StickyStory from "./sections/StickyStory";
import HorizontalScroll from "./sections/HorizontalScroll";
import FinalCTA from "./sections/FinalCTA";
import Footer from "./sections/Footer";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const lenisRef = useRef<any>(null);
  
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

    lenisRef.current = lenis;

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

  // Register Lenis instance with context
  useRegisterLenis(lenisRef.current);

  return (
    <main className="relative">
      <NoiseOverlay />
      <Hero />
      <Statement />
      <Projects />
      <HomeCaseList />
      <StickyStory />
      <HorizontalScroll />
      <FinalCTA />
      <Footer />
    </main>
  );
}
