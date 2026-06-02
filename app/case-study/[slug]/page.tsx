import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CaseStudyPageClient from "./CaseStudyPageClient";

export const dynamic = "force-dynamic";
export const dynamicParams = false;

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for case studies
export async function generateStaticParams() {
  const { caseStudiesData } = await import('@/app/data/caseStudyData');
  return Object.values(caseStudiesData).map((caseStudy) => ({
    slug: caseStudy.slug,
  }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // Use static data since case studies system was removed
  const { caseStudiesData } = await import('@/app/data/caseStudyData');
  const caseStudy = Object.values(caseStudiesData).find((study) => study.slug === slug);
  
  if (!caseStudy) {
    return {
      title: "Case Study Not Found | Exilence",
    };
  }

  // Safely access heroData with fallbacks
  const heroData = caseStudy.heroData || {};
  const headline = heroData.headline || heroData.h1 || 'Case Study';
  const subtext = heroData.subtext || '';

  return {
    title: `${headline} | Exilence`,
    description: subtext,
    keywords: ["AI case study", "business automation", "operational efficiency"],
    openGraph: {
      title: headline,
      description: subtext,
      type: "article",
    },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  
  // Use static data since case studies system was removed
  const { caseStudiesData } = await import('@/app/data/caseStudyData');
  const caseStudy = Object.values(caseStudiesData).find((study) => study.slug === slug);
  
  if (!caseStudy) {
    notFound();
  }

  return <CaseStudyPageClient caseStudy={caseStudy} />;
}
