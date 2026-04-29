import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import CaseStudyHero from "../sections/CaseStudyHero";
import CaseStudyOverview from "../sections/CaseStudyOverview";
import CaseStudyProblem from "../sections/CaseStudyProblem";
import CaseStudySolution from "../sections/CaseStudySolution";
import CaseStudyImplementation from "../sections/CaseStudyImplementation";
import CaseStudyUseCases from "../sections/CaseStudyUseCases";
import CaseStudyResults from "../sections/CaseStudyResults";
import CaseStudyTechStack from "../sections/CaseStudyTechStack";
import CaseStudyGlobal from "../sections/CaseStudyGlobal";
import CaseStudyFAQ from "../sections/CaseStudyFAQ";
import CaseStudyFinalCTA from "../sections/CaseStudyFinalCTA";
import Footer from "../../sections/Footer";
import { caseStudiesData } from "../../data/caseStudyData";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for all case studies
export async function generateStaticParams() {
  return Object.values(caseStudiesData).map((caseStudy) => ({
    slug: caseStudy.slug,
  }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // Find case study by slug
  const caseStudy = Object.values(caseStudiesData).find(cs => cs.slug === slug);
  
  if (!caseStudy) {
    return {
      title: "Case Study Not Found | Exilence",
    };
  }

  return {
    title: `${caseStudy.heroData.headline} | Exilence`,
    description: caseStudy.heroData.subtext,
    keywords: ["AI case study", "business automation", "operational efficiency"],
    openGraph: {
      title: caseStudy.heroData.headline,
      description: caseStudy.heroData.subtext,
      type: "article",
    },
  };
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  
  // Find case study by slug
  const caseStudy = Object.values(caseStudiesData).find(cs => cs.slug === slug);
  
  if (!caseStudy) {
    notFound();
  }

  return (
    <>
      <main className="bg-[#0B0B0C]">
        <CaseStudyHero data={caseStudy.heroData} />
        <CaseStudyOverview data={caseStudy.overviewData} />
        <CaseStudyProblem data={caseStudy.problemData} />
        <CaseStudySolution data={caseStudy.solutionData} />
        <CaseStudyImplementation data={caseStudy.implementationData} />
        <CaseStudyUseCases data={caseStudy.useCasesData} />
        <CaseStudyResults data={caseStudy.resultsData} />
        <CaseStudyTechStack data={caseStudy.techStackData} />
        <CaseStudyGlobal data={caseStudy.globalData} />
        <CaseStudyFAQ data={caseStudy.faqData} />
        <CaseStudyFinalCTA data={caseStudy.finalCtaData} />
      </main>
      <Footer />
    </>
  );
}
