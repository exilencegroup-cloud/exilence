"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import NoiseOverlay from "./components/NoiseOverlay";
import Hero from "./sections/Hero";
import HomeCaseList from "./sections/HomeCaseList";
import FinalCTA from "./sections/FinalCTA";
import Footer from "./sections/Footer";
import { LazyStatement, LazyProjects, LazyHorizontalScroll, LazyStickyStory } from "./components/LazySection";

gsap.registerPlugin(ScrollTrigger);

export default function Home() {

  return (
    <main className="relative">
      <NoiseOverlay />
      <Hero />
      <LazyStatement />
      <LazyProjects />
      <HomeCaseList />
      <LazyStickyStory />
      <LazyHorizontalScroll />
      <FinalCTA />
      <Footer />
    </main>
  );
}
