"use client";

import { Suspense } from "react";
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
  return (
    <>
      <OrganizationSchema />
      <FAQSchema faqs={faqData.questions} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "About", item: "https://exilence.tech/about" }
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
