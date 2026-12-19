import { Metadata } from "next";

export const metadata: Metadata = {
  title: "RapidRoute - AI-Powered Quick Commerce Platform | Exilence",
  description: "Case study: Next-generation quick commerce platform with AI-powered personalization, real-time inventory, and ultra-fast delivery systems. Built by Exilence.",
  keywords: ["quick commerce", "AI personalization", "ecommerce platform", "real-time inventory", "fast delivery"],
  alternates: {
    canonical: "https://exilence.tech/work/portfolio/ai-quick-commerce",
  },
  openGraph: {
    title: "RapidRoute - AI-Powered Quick Commerce Platform | Exilence",
    description: "Case study: Next-generation quick commerce platform with AI-powered personalization, real-time inventory, and ultra-fast delivery systems. Built by Exilence.",
    url: "https://exilence.tech/work/portfolio/ai-quick-commerce",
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
                "name": "RapidRoute",
                "item": "https://exilence.tech/work/portfolio/ai-quick-commerce"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
