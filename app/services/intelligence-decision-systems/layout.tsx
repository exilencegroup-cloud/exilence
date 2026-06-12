import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Enterprise AI Solutions & AI Business Intelligence Dashboard",
  description: "Enterprise AI Solutions for decision automation, AI Business Intelligence Dashboard builds, predictive insights, and intelligent decision engines that optimize business operations.",
  keywords: ["Enterprise AI Solutions", "AI Business Intelligence Dashboard", "decision systems", "AI analytics", "predictive insights", "business intelligence", "data-driven decisions"],
  openGraph: {
    title: "Enterprise AI Solutions & AI Business Intelligence Dashboard | Exilence",
    description: "AI analytics, business intelligence dashboards, predictive insights, and decision automation for enterprise teams.",
    url: "https://exilence.tech/services/intelligence-decision-systems",
    type: "website",
  },
  alternates: {
    canonical: "https://exilence.tech/services/intelligence-decision-systems",
  },
};

export default function IntelligenceServiceLayout({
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
                "name": "Services",
                "item": "https://exilence.tech/services"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": "Intelligence & Decision Systems",
                "item": "https://exilence.tech/services/intelligence-decision-systems"
              }
            ]
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What are intelligence and decision systems?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Intelligence and decision systems use AI to analyze data, generate insights, and recommend or automate business decisions. They combine predictive analytics, machine learning, and business rules."
                }
              },
              {
                "@type": "Question",
                "name": "How do AI decision systems improve business?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI decision systems improve business by reducing human error, identifying patterns humans miss, providing real-time insights, automating routine decisions, and enabling data-driven strategy at scale."
                }
              },
              {
                "@type": "Question",
                "name": "What types of decisions can AI automate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI can automate pricing decisions, inventory management, risk assessment, customer segmentation, resource allocation, fraud detection, and many other operational and strategic decisions."
                }
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
