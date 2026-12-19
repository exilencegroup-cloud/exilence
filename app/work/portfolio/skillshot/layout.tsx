import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Skillshot - AI Mobile App for Skilled Professionals | Exilence",
  description: "Case study: AI-powered mobile app that connects skilled professionals with opportunities, featuring intelligent matching, portfolio showcase, and automated job discovery.",
  keywords: ["skilled professionals", "AI job matching", "mobile app", "portfolio showcase", "professional networking"],
  alternates: {
    canonical: "https://exilence.tech/work/portfolio/skillshot",
  },
  openGraph: {
    title: "Skillshot - AI Mobile App for Skilled Professionals | Exilence",
    description: "Case study: AI-powered mobile app that connects skilled professionals with opportunities, featuring intelligent matching, portfolio showcase, and automated job discovery.",
    url: "https://exilence.tech/work/portfolio/skillshot",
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
                "name": "Skillshot",
                "item": "https://exilence.tech/work/portfolio/skillshot"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
