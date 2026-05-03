"use client";

import { useEffect, Suspense } from "react";
import Lenis from "@studio-freight/lenis";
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
      <LocalBusinessSchema />
      <FAQSchema faqs={contactFaqData.faqs} />
      <BreadcrumbSchema
        items={[
          { name: "Home", item: "https://exilence.com" },
          { name: "Contact", item: "https://exilence.com/contact" }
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
