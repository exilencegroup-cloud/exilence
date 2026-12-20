import { Metadata } from "next";

const TITLE = "AI Clinical Scribe Platform - AI Medical Scribe for Clinicians | Exilence";
const DESCRIPTION =
  "Product case: an AI medical scribe that listens to doctor-patient consultations and drafts the clinical note, summary and ICD-10/CPT billing codes, synced to the EMR.";
const URL = "https://exilence.tech/work/portfolio/ai-clinical-scribe";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "AI medical scribe",
    "AI clinical documentation",
    "ambient clinical scribe",
    "medical transcription AI",
    "EMR integration",
    "ICD-10 CPT coding AI",
    "healthcare AI product",
  ],
  alternates: {
    canonical: URL,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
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
                "name": "AI Clinical Scribe Platform",
                "item": URL
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
