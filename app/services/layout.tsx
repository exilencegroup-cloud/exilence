import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Automation Services | AI Consulting & Development Services",
  description: "Explore Exilence AI Automation Services, Business Process Automation Services, AI Consulting Services, AI agent systems, marketing automation, analytics, and revenue systems.",
  keywords: ["AI Development Company", "AI Automation Services", "Business Process Automation Services", "AI Consulting Services", "AI product architecture", "AI automation", "AI agents", "marketing automation", "intelligent analytics", "revenue acceleration", "AI services USA", "AI automation UK", "AI development Canada", "AI solutions UAE", "AI technology India", "AI company USA", "AI agency UK", "AI consulting worldwide"],
  openGraph: {
    title: "AI Development Services | Exilence",
    description: "AI-powered services including AI product development, automation systems, AI agents, marketing automation, and intelligent analytics.",
    type: "website",
    url: "https://exilence.tech/services",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - AI Development Services",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Development Services | Exilence",
    description: "AI-powered services including AI product development, automation systems, AI agents, marketing automation, and intelligent analytics.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech/services",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ServicesLayout({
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
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
