import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact AI Development Company | Exilence",
  description: "Get in touch with Exilence, an AI-first development company specializing in AI products, automation systems, and intelligent digital experiences. Book a strategy call today.",
  keywords: ["AI development company", "contact AI agency", "AI product development", "AI automation", "custom AI solutions", "AI consulting"],
  openGraph: {
    title: "Contact AI Development Company | Exilence",
    description: "Get in touch with Exilence, an AI-first development company. We work with startups, ecommerce brands, and enterprises globally.",
    type: "website",
    url: "https://exilence.tech/contact",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - Contact AI Development Company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact AI Development Company | Exilence",
    description: "Get in touch with Exilence, an AI-first development company. We work with startups, ecommerce brands, and enterprises globally.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech/contact",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function ContactLayout({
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
                "name": "Contact",
                "item": "https://exilence.tech/contact"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
