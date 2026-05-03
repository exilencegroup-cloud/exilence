"use client";

import { useEffect, Suspense } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import AboutHero from "./sections/AboutHero";
import AboutStory from "./sections/AboutStory";
import Footer from "../sections/Footer";
import OrganizationSchema from "../components/OrganizationSchema";
import FAQSchema from "../components/FAQSchema";
import BreadcrumbSchema from "../components/BreadcrumbSchema";
import { faqData } from "../data/aboutData";

// Dynamic imports for below-the-fold sections with code splitting
const AboutBeliefs = dynamic(() => import("./sections/AboutBeliefs"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutApproach = dynamic(() => import("./sections/AboutApproach"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutExperience = dynamic(() => import("./sections/AboutExperience"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutVision = dynamic(() => import("./sections/AboutVision"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutWhatWeDo = dynamic(() => import("./sections/AboutWhatWeDo"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutWhyExilence = dynamic(() => import("./sections/AboutWhyExilence"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutFAQ = dynamic(() => import("./sections/AboutFAQ"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const AboutFinalStatement = dynamic(() => import("./sections/AboutFinalStatement"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

gsap.registerPlugin(ScrollTrigger);

export default function AboutPage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 0.5,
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
    <>
      <OrganizationSchema />
      <FAQSchema faqs={faqData.questions} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.com" },
          { name: "About", item: "https://exilence.com/about" }
        ]}
      />
      <main className="bg-[#0B0B0C] mobile-container">
        <AboutHero />
        <AboutStory />
        <Suspense fallback={<div className="h-96" />}>
          <AboutBeliefs />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutApproach />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutExperience />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutVision />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutWhatWeDo />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutWhyExilence />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutFAQ />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <AboutFinalStatement />
        </Suspense>
        <Footer />
      </main>
    </>
  );
}
