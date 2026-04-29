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
    title: "The Professional World is Not Built for Visibility",
    points: [
      "Traditional resumes don't reflect real skills",
      "Platforms like LinkedIn are static and outdated",
      "Talent is hidden without distribution",
      "Personal branding is manual and inconsistent",
    ],
    impact: ["Opportunity doesn't go to the most skilled. It goes to the most visible."],
    screenType: "static-profile",
    screenContent: {
      uiElements: ["profile-card", "low-engagement", "empty-analytics"],
    },
  },
  {
    id: 2,
    title: "The Rise of Personal Branding",
    points: [
      "Individuals are becoming brands",
      "Content drives authority",
      "Visibility creates opportunities",
      "AI can accelerate everything",
    ],
    impact: ["Your brand is your most valuable asset."],
    screenType: "profile-transform",
    screenContent: {
      uiElements: ["growth-indicators", "before-after"],
    },
  },
  {
    id: 3,
    title: "Introducing Brandentify",
    points: [
      "AI builds your identity",
      "AI guides your content",
      "AI grows your network",
      "AI tracks your influence",
    ],
    subtitle: "An AI-powered ecosystem for building and scaling your personal brand.",
    impact: ["One platform. Complete personal brand system."],
    screenType: "dashboard",
    screenContent: {
      uiElements: ["app-overview", "clean-ui", "intelligent"],
    },
  },
  {
    id: 4,
    title: "Your Profile Becomes Your Brand",
    points: [
      "AI-generated bio",
      "Skill intelligence mapping",
      "Visual identity layer",
    ],
    impact: ["Your profile, elevated by AI."],
    screenType: "identity-system",
    screenContent: {
      uiElements: ["dynamic-bio", "skill-tags", "brand-score"],
    },
  },
  {
    id: 5,
    title: "Content That Builds Authority",
    points: [
      "AI content suggestions",
      "Topic engine",
      "Content calendar",
    ],
    impact: ["AI generates, optimizes, and aligns content with your personal brand."],
    screenType: "content-engine",
    screenContent: {
      uiElements: ["content-feed", "suggested-posts", "ai-writer"],
    },
  },
  {
    id: 6,
    title: "Connect with the Right People",
    points: [
      "AI-powered connections",
      "Opportunity matching",
      "Smart recommendations",
    ],
    subtitle: "Global networking across United States, United Kingdom, India",
    impact: ["Intelligent connections, not random networking."],
    screenType: "smart-networking",
    screenContent: {
      uiElements: ["suggested-connections", "match-percentage", "why-this-match"],
    },
  },
  {
    id: 7,
    title: "Track and Scale Your Influence",
    points: [
      "Engagement tracking",
      "Brand growth metrics",
      "Visibility insights",
    ],
    impact: ["Data-driven personal brand growth."],
    screenType: "growth-analytics",
    screenContent: {
      uiElements: ["graphs", "growth-percent", "audience-insights"],
    },
  },
  {
    id: 8,
    title: "The Intelligence Behind Brandentify",
    points: [
      "AI Identity Engine",
      "Content Intelligence System",
      "Networking Algorithm",
      "Growth Analytics Engine",
    ],
    impact: ["Layered AI systems powering your brand."],
    screenType: "architecture",
    screenContent: {
      uiElements: ["system-layers", "connected-nodes"],
    },
  },
  {
    id: 9,
    title: "Built for the New Generation of Professionals",
    points: [
      "Creators building authority",
      "Freelancers building brand",
      "Founders building visibility",
      "Professionals growing careers",
    ],
    subtitle: "United States, United Kingdom, India, United Arab Emirates",
    impact: ["Personal branding for the modern professional."],
    screenType: "use-cases",
    screenContent: {
      uiElements: ["user-segments", "global-reach"],
    },
  },
  {
    id: 10,
    title: "Why Brandentify is Different",
    points: [
      "Static profiles vs Dynamic AI profiles",
      "Manual growth vs Automated growth",
      "Random networking vs Intelligent connections",
      "No insights vs AI analytics",
    ],
    impact: ["The future of personal branding."],
    screenType: "differentiation",
    screenContent: {
      uiElements: ["comparison-table", "key-differences"],
    },
  },
  {
    id: 11,
    title: "What This Changes",
    points: [
      "Increased visibility",
      "Faster opportunity access",
      "Stronger personal positioning",
      "Scalable personal brand",
    ],
    impact: ["Transform your professional presence."],
    screenType: "results",
    screenContent: {
      uiElements: ["stat-cards", "growth-indicators"],
    },
  },
];

export default function BrandentifyPortfolioPage() {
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
        <PortfolioCTA />
        <Footer />
      </main>
    </>
  );
}
