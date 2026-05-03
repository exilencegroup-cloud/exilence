"use client";

import { useEffect, Suspense } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import IndustriesHero from "./sections/IndustriesHero";
import IndustriesOverview from "./sections/IndustriesOverview";
import Footer from "../sections/Footer";
import FAQSchema from "../components/FAQSchema";
import BreadcrumbSchema from "../components/BreadcrumbSchema";
import IndustriesAggregateRatingSchema from "../components/IndustriesAggregateRatingSchema";
import IndustriesOrganizationSchema from "../components/IndustriesOrganizationSchema";
import IndustriesHowToSchema from "../components/IndustriesHowToSchema";
import IndustriesArticleSchema from "../components/IndustriesArticleSchema";
import { industriesData } from "../data/industriesData";

// Dynamic imports for below-the-fold sections with code splitting
const IndustriesEcommerce = dynamic(() => import("./sections/IndustriesEcommerce"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesSaaS = dynamic(() => import("./sections/IndustriesSaaS"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesStartups = dynamic(() => import("./sections/IndustriesStartups"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesAgencies = dynamic(() => import("./sections/IndustriesAgencies"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesEnterprise = dynamic(() => import("./sections/IndustriesEnterprise"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const CrossIndustrySolutions = dynamic(() => import("./sections/CrossIndustrySolutions"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const GlobalPositioning = dynamic(() => import("./sections/GlobalPositioning"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesFAQ = dynamic(() => import("./sections/IndustriesFAQ"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const IndustriesFinalCTA = dynamic(() => import("./sections/IndustriesFinalCTA"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

gsap.registerPlugin(ScrollTrigger);

export default function IndustriesPage() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 0.5, // Reduced for mobile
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
      <FAQSchema faqs={industriesData.faq.questions} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.com" },
          { name: "Industries", item: "https://exilence.com/industries" }
        ]}
      />
      <IndustriesAggregateRatingSchema />
      <IndustriesOrganizationSchema />
      <IndustriesHowToSchema />
      <IndustriesArticleSchema />
      <main className="bg-[#0B0B0C] mobile-container">
        <IndustriesHero />
        <IndustriesOverview />
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesEcommerce />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesSaaS />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesStartups />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesAgencies />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesEnterprise />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <CrossIndustrySolutions />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <GlobalPositioning />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesFAQ />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <IndustriesFinalCTA />
        </Suspense>
        <Footer />
      </main>
    </>
  );
}
