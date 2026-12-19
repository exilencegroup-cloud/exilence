import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Crypto Exchange - AI-Powered Financial Intelligence Platform | Exilence",
  description: "Case study: AI-powered financial intelligence platform that provides real-time analytics, predictive insights, and automated financial decision-making for businesses.",
  keywords: ["financial intelligence", "AI analytics", "predictive insights", "financial automation", "business intelligence", "crypto exchange"],
  alternates: {
    canonical: "https://exilence.tech/work/portfolio/ai-crypto-exchange",
  },
  openGraph: {
    title: "AI Crypto Exchange - AI-Powered Financial Intelligence Platform | Exilence",
    description: "Case study: AI-powered financial intelligence platform that provides real-time analytics, predictive insights, and automated financial decision-making for businesses.",
    url: "https://exilence.tech/work/portfolio/ai-crypto-exchange",
    type: "website",
  },
};

export default function PortfolioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://exilence.tech"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Work",
                "item": "https://exilence.tech/work"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": "Q",
                "item": "https://exilence.tech/work/portfolio/ai-crypto-exchange"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
