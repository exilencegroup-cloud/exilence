import { redirect } from "next/navigation";
import { caseStudiesData } from "../data/caseStudyData";

interface CaseStudyPageProps {
  searchParams: Promise<{ id?: string }>;
}

export default async function CaseStudyPage({ searchParams }: CaseStudyPageProps) {
  const params = await searchParams;
  const caseStudyId = parseInt(params.id || "14");
  const caseStudy = caseStudiesData[caseStudyId];
  
  if (caseStudy) {
    // Redirect to the new slug-based URL
    redirect(`/case-study/${caseStudy.slug}`);
  }
  
  // If no case study found, redirect to default
  redirect(`/case-study/ai-operational-automation`);
}
