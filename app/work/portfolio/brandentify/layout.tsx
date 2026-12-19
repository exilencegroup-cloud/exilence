import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Brandentify - AI Personal Branding Platform | Exilence",
  description: "Case study: AI-powered personal branding platform that helps professionals build their digital presence with intelligent content creation and brand management.",
  keywords: ["personal branding", "AI content creation", "brand management", "professional visibility", "digital presence"],
  alternates: {
    canonical: "https://exilence.tech/work/portfolio/brandentify",
  },
  openGraph: {
    title: "Brandentify - AI Personal Branding Platform | Exilence",
    description: "Case study: AI-powered personal branding platform that helps professionals build their digital presence with intelligent content creation and brand management.",
    url: "https://exilence.tech/work/portfolio/brandentify",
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
                "name": "Brandentify",
                "item": "https://exilence.tech/work/portfolio/brandentify"
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
