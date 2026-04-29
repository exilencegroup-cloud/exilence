import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Solutions for Industries – Ecommerce, SaaS, Startups & Enterprise",
  description: "Explore how Exilence designs and deploys AI-powered solutions tailored for ecommerce, SaaS, startups, agencies, and enterprises—helping businesses increase revenue, automate operations, and scale with intelligent systems.",
  keywords: ["AI solutions ecommerce", "AI for SaaS", "AI for startups", "AI for agencies", "AI for enterprise", "industry-specific AI", "AI ecommerce USA", "AI SaaS UK", "AI startup Canada", "AI agency UAE", "AI enterprise India", "AI company USA", "AI agency UK", "AI consulting worldwide", "AI automation for ecommerce brands", "AI churn prediction for SaaS", "AI workflow automation for agencies", "reduce ecommerce CAC with AI", "reduce SaaS churn with AI", "automate agency workflows with AI", "AI for ecommerce growth", "AI for SaaS retention", "AI for startup scaling", "AI for agency operations"],
  openGraph: {
    title: "AI Solutions for Industries | Exilence",
    description: "AI-powered solutions for ecommerce, SaaS, startups, agencies, and enterprises to increase revenue and automate operations.",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - AI Solutions for Industries",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Solutions for Industries | Exilence",
    description: "AI-powered solutions for ecommerce, SaaS, startups, agencies, and enterprises to increase revenue and automate operations.",
    images: ["/twitter-image.png"],
  },
  alternates: {
    canonical: "https://exilence.com/industries",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function IndustriesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
