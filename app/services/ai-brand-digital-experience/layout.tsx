import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI-Powered Brand & Digital Experience Systems | Exilence",
  description: "Transform your brand with AI-powered digital experiences. We build intelligent brand systems, automated marketing, and data-driven customer experiences that scale.",
  keywords: ["AI branding", "digital experience", "brand automation", "AI marketing", "intelligent brand systems"],
  alternates: {
    canonical: "https://exilence.tech/services/ai-brand-digital-experience",
  },
  openGraph: {
    title: "AI-Powered Brand & Digital Experience Systems | Exilence",
    description: "Transform your brand with AI-powered digital experiences. We build intelligent brand systems, automated marketing, and data-driven customer experiences that scale.",
    url: "https://exilence.tech/services/ai-brand-digital-experience",
    type: "website",
  },
};

export default function BrandServiceLayout({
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
                "name": "AI Brand & Digital Experience",
                "item": "https://exilence.tech/services/ai-brand-digital-experience"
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
                "name": "What is AI-powered brand experience?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI-powered brand experience uses artificial intelligence to create personalized, data-driven customer interactions across all touchpoints, from websites to marketing campaigns."
                }
              },
              {
                "@type": "Question",
                "name": "How does AI improve brand experiences?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI analyzes customer behavior, predicts preferences, automates content creation, and delivers personalized experiences at scale, resulting in higher engagement and conversion rates."
                }
              },
              {
                "@type": "Question",
                "name": "What services do you offer for AI branding?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We offer AI-powered brand strategy, automated marketing systems, intelligent content creation, customer experience optimization, and data-driven brand analytics."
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
