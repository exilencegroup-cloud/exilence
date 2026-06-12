"use client";

import { Suspense } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import ContactHero from "./sections/ContactHero";
import Footer from "../sections/Footer";
import LocalBusinessSchema from "../components/LocalBusinessSchema";
import FAQSchema from "../components/FAQSchema";
import BreadcrumbSchema from "../components/BreadcrumbSchema";
import { contactFaqData } from "../data/contactData";

// Dynamic imports for below-the-fold sections with code splitting
const ContactOptions = dynamic(() => import("./sections/ContactOptions"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const HowWeWork = dynamic(() => import("./sections/HowWeWork"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const GlobalPresence = dynamic(() => import("./sections/GlobalPresence"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WhoShouldContact = dynamic(() => import("./sections/WhoShouldContact"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const WhyExilence = dynamic(() => import("./sections/WhyExilence"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ContactFAQ = dynamic(() => import("./sections/ContactFAQ"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

const ContactFinalCTA = dynamic(() => import("./sections/ContactFinalCTA"), {
  loading: () => <div className="h-96" />,
  ssr: true
});

gsap.registerPlugin(ScrollTrigger);

export default function ContactPage() {

  return (
    <>
      <LocalBusinessSchema />
      <FAQSchema faqs={contactFaqData.faqs} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.tech" },
          { name: "Contact", item: "https://exilence.tech/contact" }
        ]}
      />
      <main className="bg-[#0B0B0C] mobile-container">
        <ContactHero />
        <Suspense fallback={<div className="h-96" />}>
          <ContactOptions />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <HowWeWork />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <GlobalPresence />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WhoShouldContact />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <WhyExilence />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ContactFAQ />
        </Suspense>
        <Suspense fallback={<div className="h-96" />}>
          <ContactFinalCTA />
        </Suspense>
        <Footer />
      </main>
    </>
  );
}
