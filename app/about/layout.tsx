import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About AI Development Company | Exilence",
  description: "Learn about Exilence, an AI-first development company with 5+ years of experience in web and app development, now fully focused on building next-generation AI-driven solutions.",
  keywords: ["AI development company", "about Exilence", "AI-first agency", "AI product development", "automation systems", "intelligent digital experiences"],
  openGraph: {
    title: "About AI Development Company | Exilence",
    description: "Exilence is an AI-first development company specializing in AI products, automation systems, and intelligent digital experiences.",
    type: "website",
    url: "https://exilence.tech/about",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "EXILENCE - About AI Development Company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About AI Development Company | Exilence",
    description: "Exilence is an AI-first development company specializing in AI products, automation systems, and intelligent digital experiences.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech/about",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
    </>
  );
}
