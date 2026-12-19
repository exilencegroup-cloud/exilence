import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Marketing Automation Services & Growth Systems | Exilence",
  description: "AI marketing automation services: campaign orchestration, content and email workflows, audience segmentation, and growth systems that turn traffic into pipeline.",
  keywords: ["AI Sales Automation", "AI Marketing Automation", "AI CRM Automation", "AI Revenue Growth System", "Automated Lead Generation", "Scalable Marketing"],
  openGraph: {
    title: "AI Marketing Automation Services & Growth Systems | Exilence",
    description: "AI-powered sales, CRM, marketing automation, lead generation, and revenue growth systems that scale your business.",
    url: "https://exilence.tech/services/autonomous-growth-systems",
    type: "website",
  },
  alternates: {
    canonical: "https://exilence.tech/services/autonomous-growth-systems",
  },
};

export default function GrowthServiceLayout({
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
                "name": "AI Sales & Marketing Automation",
                "item": "https://exilence.tech/services/autonomous-growth-systems"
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
                "name": "What are autonomous growth systems?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Autonomous growth systems are AI-powered marketing and sales engines that automatically generate leads, nurture prospects, and convert customers without manual intervention."
                }
              },
              {
                "@type": "Question",
                "name": "How do AI growth systems work?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI growth systems use machine learning to identify ideal customers, personalize outreach, optimize campaigns in real-time, and automatically follow up with prospects based on their behavior and engagement."
                }
              },
              {
                "@type": "Question",
                "name": "What results can I expect from growth automation?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Clients typically see 2-3x increase in qualified leads, 30-50% reduction in customer acquisition costs, and significant improvement in conversion rates through personalized, timely follow-ups."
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
