"use client";

import { validateCaseStudyData, CaseStudyData } from '../../types/contracts';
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

interface CaseStudyPageClientProps {
  caseStudy: CaseStudyData;
}

function CaseStudyPageContent({ caseStudy }: CaseStudyPageClientProps) {
  // Validate and standardize case study data
  const validatedCaseStudy: CaseStudyData = validateCaseStudyData(caseStudy);

  return (
    <main className="bg-[#0B0B0C] mobile-container">
      <CaseStudyHero data={validatedCaseStudy.heroData} />
      <CaseStudyOverview data={validatedCaseStudy.overviewData} />
      <CaseStudyProblem data={validatedCaseStudy.problemData} />
      <CaseStudySolution data={validatedCaseStudy.solutionData} />
      <CaseStudyImplementation data={validatedCaseStudy.implementationData} />
      <CaseStudyUseCases data={validatedCaseStudy.useCasesData} />
      <CaseStudyResults data={validatedCaseStudy.resultsData} />
      <CaseStudyTechStack data={validatedCaseStudy.techStackData} />
      <CaseStudyGlobal data={validatedCaseStudy.globalData} />
      <CaseStudyFAQ data={validatedCaseStudy.faqData} />
      <CaseStudyFinalCTA data={validatedCaseStudy.finalCtaData} />
    </main>
  );
}

export default function CaseStudyPageClient({ caseStudy }: CaseStudyPageClientProps) {
  return (
    <>
      <CaseStudyPageContent caseStudy={caseStudy} />
      <Footer />
    </>
  );
}
