import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Solutions for Industries | Healthcare, Real Estate, E-commerce & More",
  description:
    "Explore AI Solutions for Healthcare, Real Estate, E-commerce, Fitness, Logistics, Education, Manufacturing, Professional Services, SaaS, agencies, startups, and enterprise teams.",
  keywords: [
    "AI Solutions for Healthcare",
    "AI Solutions for Real Estate",
    "AI Solutions for E-commerce",
    "AI Solutions for Fitness Industry",
    "AI Solutions for Logistics",
    "AI Solutions for Education",
    "AI Solutions for Manufacturing",
    "AI Solutions for Professional Services",
    "AI solutions ecommerce",
    "AI for SaaS",
    "AI for startups",
    "AI for agencies",
    "AI for enterprise",
    "industry-specific AI",
    "AI consulting worldwide",
    "AI workflow automation for agencies",
  ],
  openGraph: {
    title: "AI Solutions for Industries | Exilence",
    description:
      "AI-powered solutions for healthcare, real estate, e-commerce, fitness, logistics, education, manufacturing, professional services, SaaS, startups, agencies, and enterprises.",
    type: "website",
    url: "https://exilence.tech/industries",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - AI Solutions for Industries",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Solutions for Industries | Exilence",
    description:
      "AI-powered solutions for healthcare, real estate, e-commerce, fitness, logistics, education, manufacturing, professional services, SaaS, startups, agencies, and enterprises.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech/industries",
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
