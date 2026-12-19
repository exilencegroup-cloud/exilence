"use client";

import { Suspense } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import ServicesHero from "./sections/ServicesHero";
import ServicesPositioning from "./sections/ServicesPositioning";
import ServicesGrid from "./sections/ServicesGrid";
import Footer from "../sections/Footer";
import ServiceSchema from "../components/ServiceSchema";
import FAQSchema from "../components/FAQSchema";
import BreadcrumbSchema from "../components/BreadcrumbSchema";
import { servicesFaqData } from "../data/servicesData";

// Dynamic imports for below-the-fold sections with code splitting
const ServicesSystemConnect = dynamic(() => import("./sections/ServicesSystemConnect"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ServicesResults = dynamic(() => import("./sections/ServicesResults"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ServicesIndustries = dynamic(() => import("./sections/ServicesIndustries"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ServicesTechStack = dynamic(() => import("./sections/ServicesTechStack"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ServicesFAQ = dynamic(() => import("./sections/ServicesFAQ"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ServicesFinalCTA = dynamic(() => import("./sections/ServicesFinalCTA"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

gsap.registerPlugin(ScrollTrigger);

export default function ServicesPage() {
  // Smooth scrolling is provided globally by app/providers/LenisProvider.tsx.

  return (
    <>
      <ServiceSchema />
      <FAQSchema faqs={servicesFaqData.faqs} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Services", item: "https://exilence.tech/services" }
        ]}
      />
      <main className="bg-[#0B0B0C]">
        <ServicesHero />
        <ServicesPositioning />
        <ServicesGrid />
        <Suspense fallback={<div className="h-96" />}>
          <ServicesSystemConnect />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ServicesResults />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ServicesIndustries />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ServicesTechStack />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ServicesFAQ />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ServicesFinalCTA />
        </Suspense>
        <Footer />
      </main>
    </>
  );
}
