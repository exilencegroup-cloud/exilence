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
  const seoData = caseStudy.seoData;
  const headline = heroData.headline || heroData.h1 || 'Case Study';
  const subtext = heroData.subtext || '';
  const title = seoData?.title || `${headline} | Exilence`;
  const description = seoData?.description || subtext;
  const url = `https://exilence.tech/case-study/${caseStudy.slug}`;

  return {
    title,
    description,
    keywords: seoData?.keywords || ["AI case study", "business automation", "operational efficiency"],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: "article",
      url,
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

  const heroData = caseStudy.heroData || {};
  const seoData = caseStudy.seoData;
  const title = seoData?.title || heroData.headline || heroData.h1 || "Case Study";
  const description = seoData?.description || heroData.subtext || "";
  const url = `https://exilence.tech/case-study/${caseStudy.slug}`;
  const faqItems = Array.isArray(caseStudy.faqData?.faqs) ? caseStudy.faqData.faqs : [];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://exilence.tech",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Work",
        item: "https://exilence.tech/work",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: url,
      },
    ],
  };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    mainEntityOfPage: url,
    author: {
      "@type": "Organization",
      name: "Exilence",
      url: "https://exilence.tech",
    },
    publisher: {
      "@type": "Organization",
      name: "Exilence",
      logo: {
        "@type": "ImageObject",
        url: "https://exilence.tech/logo.png",
      },
    },
    about: seoData?.keywords?.map((keyword: string) => ({
      "@type": "Thing",
      name: keyword,
    })),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((faq: any) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <CaseStudyPageClient caseStudy={caseStudy} />
    </>
  );
}
