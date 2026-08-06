"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import NoiseOverlay from "./components/NoiseOverlay";
import Hero from "./sections/Hero";
import InteractivePrototype from "./sections/InteractivePrototype";
import FinalCTA from "./sections/FinalCTA";
import Footer from "./sections/Footer";
import { LazyProjects, LazyHorizontalScroll, LazyStickyStory } from "./components/LazySection";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {

  return (
    <main className="relative">
      <NoiseOverlay />
      <Hero />
      <InteractivePrototype />
      <LazyProjects />
      <LazyStickyStory />
      <LazyHorizontalScroll />
      <FinalCTA />
      <Footer />
    </main>
  );
}
