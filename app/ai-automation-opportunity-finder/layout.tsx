import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "AI Automation Opportunity Finder | Exilence",
  description:
    "Scan a public website to uncover AI automation opportunities, likely friction across the customer journey, and a recommended first automation to prioritize.",
  keywords: [
    "AI Automation Opportunity Finder",
    "website AI audit",
    "AI automation opportunities",
    "business process automation",
    "customer journey analysis",
    "Exilence",
  ],
  openGraph: {
    title: "AI Automation Opportunity Finder | Exilence",
    description:
      "Find AI automation opportunities from a live website, including business summary, customer journey signals, and a recommended first automation.",
    type: "website",
    url: "https://exilence.tech/ai-automation-opportunity-finder",
    images: [
      {
        url: "https://exilence.tech/og-image.svg",
        width: 1200,
        height: 630,
        alt: "EXILENCE - AI Automation Opportunity Finder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation Opportunity Finder | Exilence",
    description:
      "Analyze a business website for AI automation opportunities and get a focused first-step recommendation.",
    images: ["https://exilence.tech/twitter-image.svg"],
  },
  alternates: {
    canonical: "https://exilence.tech/ai-automation-opportunity-finder",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function OpportunityFinderLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://exilence.tech",
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "AI Automation Opportunity Finder",
                item: "https://exilence.tech/ai-automation-opportunity-finder",
              },
            ],
          }),
        }}
      />
      {children}
    </>
  );
}
