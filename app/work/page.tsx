"use client";

import { useEffect, useState, Suspense } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import WorkHero from "./sections/WorkHero";
import WorkStatsSummary from "./sections/WorkStatsSummary";
import WorkFeatured from "./sections/WorkFeatured";
import WorkAllCases from "./sections/WorkAllCases";
import Footer from "../sections/Footer";
import FAQSchema from "../components/FAQSchema";
import BreadcrumbSchema from "../components/BreadcrumbSchema";
import CaseStudySchema from "../components/CaseStudySchema";
import HowToSchema from "../components/HowToSchema";
import GlossarySchema from "../components/GlossarySchema";
import AggregateResultsSchema from "../components/AggregateResultsSchema";
import { workFaqData, workFeaturedData, workAllCasesData } from "../data/workData";

// Dynamic imports for below-the-fold sections with code splitting
const WorkSystemBreakdown = dynamic(() => import("./sections/WorkSystemBreakdown"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkResultsSnapshot = dynamic(() => import("./sections/WorkResultsSnapshot"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkIndustries = dynamic(() => import("./sections/WorkIndustries"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkTechStack = dynamic(() => import("./sections/WorkTechStack"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkFAQ = dynamic(() => import("./sections/WorkFAQ"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkGlossary = dynamic(() => import("./sections/WorkGlossary"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WorkFinalCTA = dynamic(() => import("./sections/WorkFinalCTA"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

gsap.registerPlugin(ScrollTrigger);

export default function WorkPage() {
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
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
      gsap.ticker.remove((time) => {
        lenis.raf(time * 1000);
      });
    };
  }, []);

  return (
    <>
      <FAQSchema faqs={workFaqData.faqs} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Work", item: "https://exilence.tech/work" }
        ]}
      />
      <CaseStudySchema caseStudies={[...workFeaturedData.caseStudies, ...workAllCasesData.caseStudies]} />
      <HowToSchema />
      <GlossarySchema />
      <AggregateResultsSchema />
      <main className="bg-[#0B0B0C]">
        <WorkHero />
        <WorkStatsSummary />
        <WorkFeatured />
        <div id="featured-casestudies">
          <WorkAllCases activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        </div>
        <Suspense fallback={<div className="h-96" />}>
          <WorkSystemBreakdown />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkResultsSnapshot />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkIndustries />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkTechStack />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkFAQ />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkGlossary />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WorkFinalCTA />
        </Suspense>
        <Footer />
      </main>
    </>
  );
}
