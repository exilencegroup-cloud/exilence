import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Case Studies & Work – Real Results from AI Systems",
  description: "AI case studies showing 42% revenue growth, 70% automation, 5-15 week implementation, and real results from Exilence's AI systems for ecommerce, SaaS & enterprise.",
  keywords: ["AI case studies", "AI work examples", "AI automation results", "AI revenue systems", "AI agent case studies", "AI portfolio USA", "AI automation UK", "AI systems Canada", "AI solutions UAE", "AI development Australia", "AI services New Zealand", "AI technology Europe"],
  openGraph: {
    title: "AI Case Studies & Work | Exilence",
    description: "Real results from AI-powered systems that increase revenue, automate operations, and scale businesses.",
    type: "website",
    url: "https://exilence.tech/work",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - AI Case Studies & Work",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Case Studies & Work | Exilence",
    description: "Real results from AI-powered systems that increase revenue, automate operations, and scale businesses.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech/work",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function WorkLayout({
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
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
