import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Revenue Optimization & Pricing Systems | Exilence",
  description: "Automated revenue optimization systems. AI-powered pricing, conversion optimization, and revenue intelligence that increases business revenue by 35-50%.",
  keywords: ["revenue acceleration", "AI revenue optimization", "conversion optimization", "pricing automation", "revenue intelligence"],
  alternates: {
    canonical: "https://exilence.tech/services/revenue-acceleration",
  },
  openGraph: {
    title: "AI Revenue Optimization & Pricing Systems | Exilence",
    description: "Automated revenue optimization systems. AI-powered pricing, conversion optimization, and revenue intelligence that increases business revenue by 35-50%.",
    url: "https://exilence.tech/services/revenue-acceleration",
    type: "website",
  },
};

export default function RevenueServiceLayout({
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
                "name": "Revenue Acceleration",
                "item": "https://exilence.tech/services/revenue-acceleration"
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
                "name": "What are revenue acceleration systems?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Revenue acceleration systems are AI-powered tools that optimize pricing, improve conversion rates, identify revenue opportunities, and automate revenue-generating processes to increase business income."
                }
              },
              {
                "@type": "Question",
                "name": "How much can revenue systems increase revenue?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Gains come from optimized pricing, better conversion rates, lower churn, and automated upselling and cross-selling. We estimate the likely impact for your business in a free AI automation report and agree a measurable target before any build."
                }
              },
              {
                "@type": "Question",
                "name": "What revenue optimization techniques do you use?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We use dynamic pricing algorithms, conversion rate optimization, customer lifetime value modeling, churn prediction, automated email sequences, and personalized product recommendations."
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
