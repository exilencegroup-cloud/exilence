// Server component: each animated section below is its own client component
// and registers the GSAP plugins it needs, so this page ships no extra JS.
import Script from "next/script";
import NoiseOverlay from "./components/NoiseOverlay";
import Hero from "./sections/Hero";
import InteractivePrototype from "./sections/InteractivePrototype";
import FinalCTA from "./sections/FinalCTA";
import Footer from "./sections/Footer";
import HomeResults from "./sections/HomeResults";
import HomeSeoContent from "./sections/HomeSeoContent";
import PricingSection from "./sections/PricingSection";
import { LazyProjects, LazyHorizontalScroll, LazyStickyStory } from "./components/LazySection";

export default function Home() {
  return (
    <main className="relative">
      <NoiseOverlay />
      <Hero />
      <HomeResults />
      <InteractivePrototype />
      <LazyProjects />
      <LazyStickyStory />
      <LazyHorizontalScroll />
      <HomeSeoContent />
      <PricingSection />
      <FinalCTA />
      <Footer />
      {/* First-visit intro ("Pick your bottleneck"); files in public/intro/ */}
      <Script src="/intro/intro.js?v=1" strategy="afterInteractive" />
    </main>
  );
}
