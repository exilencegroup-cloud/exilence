"use client";

import { useEffect, Suspense } from "react";
import Lenis from "@studio-freight/lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import PortfolioPoster from "./sections/PortfolioPoster";
import MobileScreens from "./sections/MobileScreens";
import PortfolioCTA from "./sections/PortfolioCTA";
import Footer from "../../../sections/Footer";

gsap.registerPlugin(ScrollTrigger);

const portfolioSections = [
  {
    id: 1,
    title: "Skilled Workers Are Invisible Online",
    points: [
      "No digital presence",
      "Depend on word-of-mouth",
      "No easy way to showcase work",
      "Lost opportunities due to lack of visibility",
    ],
    impact: ["Skill exists. Visibility doesn't."],
    screenType: "problem",
    screenContent: {
      uiElements: ["basic-phone", "no-branding", "no-discovery"],
    },
  },
  {
    id: 2,
    title: "Every Worker Needs a Digital Identity",
    points: [
      "Customers search online first",
      "Trust comes from visibility",
      "Digital presence = more work",
      "AI makes it simple",
    ],
    impact: ["Your digital identity is your most valuable asset."],
    screenType: "shift",
    screenContent: {
      uiElements: ["digital-presence", "trust", "growth"],
    },
  },
  {
    id: 3,
    title: "Introducing SkillShot",
    points: [
      "AI builds your profile",
      "AI creates your digital card",
      "AI helps you get discovered",
      "AI tracks your growth",
    ],
    subtitle: "An AI-powered platform to create, share, and grow your digital identity as a skilled worker.",
    impact: ["One platform. Complete digital identity system."],
    screenType: "solution",
    screenContent: {
      uiElements: ["app-overview", "clean-ui", "intelligent"],
    },
  },
  {
    id: 4,
    title: "Create Your Digital Identity in Seconds",
    points: [
      "Select your profession",
      "Enter basic details",
      "AI generates your profile",
      "Instant digital card",
    ],
    impact: ["Onboarding in under 60 seconds."],
    screenType: "onboarding",
    screenContent: {
      uiElements: ["profession-select", "details-form", "ai-generation"],
    },
  },
  {
    id: 5,
    title: "Your Digital Visiting Card, Instantly",
    points: [
      "AI-generated card preview",
      "Editable fields",
      "Multiple style options",
      "Professional design",
    ],
    impact: ["Your professional identity, elevated by AI."],
    screenType: "card",
    screenContent: {
      uiElements: ["card-preview", "style-selection", "editable"],
    },
  },
  {
    id: 6,
    title: "Share Anywhere, Get Work Everywhere",
    points: [
      "WhatsApp integration",
      "QR code sharing",
      "Copyable link",
      "One-tap distribution",
    ],
    impact: ["Share instantly. Get discovered locally."],
    screenType: "share",
    screenContent: {
      uiElements: ["share-options", "qr-code", "link-copy"],
    },
  },
  {
    id: 7,
    title: "Customers Can Find You Easily",
    points: [
      "Nearby worker discovery",
      "Location-based filtering",
      "Rating system",
      "Direct contact options",
    ],
    impact: ["Intelligent connections, not random search."],
    screenType: "discover",
    screenContent: {
      uiElements: ["worker-list", "filters", "location"],
    },
  },
  {
    id: 8,
    title: "Your Skill, Your Brand",
    points: [
      "Profile card showcase",
      "Service listings",
      "Customer reviews",
      "Work portfolio",
    ],
    impact: ["Your skills, professionally presented."],
    screenType: "profile",
    screenContent: {
      uiElements: ["profile-card", "services", "reviews"],
    },
  },
  {
    id: 9,
    title: "Track Your Growth",
    points: [
      "Profile views tracking",
      "Lead generation metrics",
      "Conversion analytics",
      "Growth insights",
    ],
    impact: ["Data-driven career growth."],
    screenType: "analytics",
    screenContent: {
      uiElements: ["metrics", "charts", "insights"],
    },
  },
  {
    id: 10,
    title: "The Intelligence Behind SkillShot",
    points: [
      "AI Profile Generator",
      "Card Design Engine",
      "Local Discovery Algorithm",
      "Lead Matching System",
    ],
    impact: ["Layered AI systems powering your digital identity."],
    screenType: "architecture",
    screenContent: {
      uiElements: ["system-layers", "connected-nodes"],
    },
  },
  {
    id: 11,
    title: "Built for Global Skilled Workers",
    points: [
      "Workers in United Kingdom",
      "Freelancers in Germany",
      "Technicians in India",
      "Service providers in United Arab Emirates",
    ],
    impact: ["Digital identity for the modern skilled worker."],
    screenType: "global",
    screenContent: {
      uiElements: ["global-reach", "regions", "use-cases"],
    },
  },
  {
    id: 12,
    title: "What This Changes",
    points: [
      "Increased visibility",
      "More leads",
      "Better trust",
      "Higher income potential",
    ],
    impact: ["Transform your professional presence."],
    screenType: "results",
    screenContent: {
      uiElements: ["stat-cards", "growth-indicators"],
    },
  },
];

export default function SkillShotPortfolioPage() {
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
      <main className="bg-[#0B0B0C]">
        <PortfolioPoster />
        <div className="w-full flex justify-center py-16 px-4">
          <MobileScreens activeScreen={0} screenType="problem" />
        </div>
        <PortfolioCTA />
        <Footer />
      </main>
    </>
  );
}
