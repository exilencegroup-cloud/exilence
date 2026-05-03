import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
import { getCaseStudyBySlug, getAllCaseStudySlugs, type CaseStudy } from "../../lib/case-studies";
import { getComponentDesignHints } from "../../lib/ai-growth/design-hints";

interface CaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

// Generate static params for all case studies (static + dynamic)
export async function generateStaticParams() {
  const slugs = await getAllCaseStudySlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  // Find case study by slug (static or dynamic)
  const caseStudy = await getCaseStudyBySlug(slug);
  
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
  
  // Find case study by slug (static or dynamic from database)
  const caseStudy = await getCaseStudyBySlug(slug);
  
  if (!caseStudy) {
    notFound();
  }

  // Generate design hints for each component (convert to expected type)
  const heroHints = getComponentDesignHints(caseStudy as any, 'hero');
  const overviewHints = getComponentDesignHints(caseStudy as any, 'overview');
  const problemHints = getComponentDesignHints(caseStudy as any, 'problem');
  const solutionHints = getComponentDesignHints(caseStudy as any, 'solution');
  const resultsHints = getComponentDesignHints(caseStudy as any, 'results');
  const useCasesHints = getComponentDesignHints(caseStudy as any, 'useCases');
  const techStackHints = getComponentDesignHints(caseStudy as any, 'techStack');
  const faqHints = getComponentDesignHints(caseStudy as any, 'faq');

  return (
    <>
      <main className="bg-[#0B0B0C] mobile-container">
        <CaseStudyHero data={caseStudy.heroData} designHints={heroHints} />
        <CaseStudyOverview data={caseStudy.overviewData} designHints={overviewHints} />
        <CaseStudyProblem data={caseStudy.problemData} designHints={problemHints} />
        <CaseStudySolution data={caseStudy.solutionData} designHints={solutionHints} />
        <CaseStudyImplementation data={caseStudy.implementationData} />
        <CaseStudyUseCases data={caseStudy.useCasesData} designHints={useCasesHints} />
        <CaseStudyResults data={caseStudy.resultsData} designHints={resultsHints} />
        <CaseStudyTechStack data={caseStudy.techStackData} designHints={techStackHints} />
        <CaseStudyGlobal data={caseStudy.globalData} />
        <CaseStudyFAQ data={caseStudy.faqData} designHints={faqHints} />
        <CaseStudyFinalCTA data={caseStudy.finalCtaData} />
      </main>
      <Footer />
    </>
  );
}
