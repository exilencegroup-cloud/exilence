/**
 * Case Study Data Service
 * Combines static case studies with AI Growth Engine database case studies
 */

import { caseStudiesData } from '@/app/data/caseStudyData';
import { caseStudyDB } from './ai-growth/database';
import type { DatabaseCaseStudy } from './ai-growth/types';

// Type matching the static case studies
export interface CaseStudy {
  slug: string;
  heroData: {
    h1: string;
    headline: string;
    subtext: string;
    clientInfo: {
      type: string;
      industry: string;
      location: string;
    };
    stats: { label: string; value: string }[];
  };
  overviewData: Record<string, unknown>;
  problemData: Record<string, unknown>;
  solutionData: Record<string, unknown>;
  implementationData: Record<string, unknown>;
  useCasesData: Record<string, unknown>;
  resultsData: Record<string, unknown>;
  techStackData: Record<string, unknown>;
  globalData: Record<string, unknown>;
  faqData: Record<string, unknown>;
  finalCtaData: Record<string, unknown>;
  status?: string;
  created_at?: string;
  published_at?: string;
  ai_generated: boolean;
}

// Convert DatabaseCaseStudy to the format used by the frontend
function transformDatabaseCaseStudy(dbCaseStudy: DatabaseCaseStudy): CaseStudy {
  // Database stores content as nested structure or merged based on schema
  const content = dbCaseStudy.content as Record<string, unknown> || {};
  
  return {
    slug: dbCaseStudy.slug,
    heroData: {
      h1: (dbCaseStudy.seo_meta as { title?: string })?.title || (content.headline as string) || 'Case Study',
      headline: (content.headline as string) || (dbCaseStudy.seo_meta as { title?: string })?.title || 'Case Study',
      subtext: (content.subtext as string) || (dbCaseStudy.seo_meta as { description?: string })?.description || '',
      clientInfo: (content.clientInfo as CaseStudy['heroData']['clientInfo']) || {
        type: 'Business',
        industry: 'Technology',
        location: 'Global'
      },
      stats: (content.stats as CaseStudy['heroData']['stats']) || []
    },
    overviewData: (content.overviewData as Record<string, unknown>) || {},
    problemData: (content.problemData as Record<string, unknown>) || {},
    solutionData: (content.solutionData as Record<string, unknown>) || {},
    implementationData: (content.implementationData as Record<string, unknown>) || {},
    useCasesData: (content.useCasesData as Record<string, unknown>) || {},
    resultsData: (content.resultsData as Record<string, unknown>) || {},
    techStackData: (content.techStackData as Record<string, unknown>) || {},
    globalData: (content.globalData as Record<string, unknown>) || {},
    faqData: (content.faqData as Record<string, unknown>) || {},
    finalCtaData: (content.finalCtaData as Record<string, unknown>) || {},
    // Metadata
    status: dbCaseStudy.status,
    created_at: dbCaseStudy.created_at,
    published_at: dbCaseStudy.published_at,
    ai_generated: true
  };
}

/**
 * Get all case studies (static + published from database)
 */
export async function getAllCaseStudies(): Promise<CaseStudy[]> {
  // Get static case studies
  const staticCaseStudies = Object.entries(caseStudiesData).map(([id, data]) => ({
    ...data,
    id: parseInt(id),
    ai_generated: false
  }));

  // Get published case studies from database
  let dynamicCaseStudies: any[] = [];
  try {
    const { data: dbStudies, error } = await caseStudyDB.list({ 
      status: 'published',
      limit: 100 
    });
    
    if (!error && dbStudies) {
      dynamicCaseStudies = dbStudies.map(transformDatabaseCaseStudy);
    }
  } catch (err) {
    console.warn('Failed to fetch dynamic case studies:', err);
  }

  // Combine and deduplicate by slug (static takes precedence)
  const staticSlugs = new Set(staticCaseStudies.map(cs => cs.slug));
  const filteredDynamic = dynamicCaseStudies.filter(cs => !staticSlugs.has(cs.slug));
  
  return [...staticCaseStudies, ...filteredDynamic];
}

/**
 * Get a single case study by slug (checks static first, then database)
 */
export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | null> {
  // Check static case studies first
  const staticCaseStudy = Object.values(caseStudiesData).find(cs => cs.slug === slug);
  if (staticCaseStudy) {
    return {
      ...staticCaseStudy,
      ai_generated: false as const
    } as CaseStudy;
  }

  // Check database for published case studies
  try {
    const { data: dbCaseStudy, error } = await caseStudyDB.getBySlug(slug);
    
    if (!error && dbCaseStudy && dbCaseStudy.status === 'published') {
      return transformDatabaseCaseStudy(dbCaseStudy) as CaseStudy;
    }
  } catch (err) {
    console.warn('Failed to fetch case study from database:', err);
  }

  return null;
}

/**
 * Get all case study slugs (for generateStaticParams)
 */
export async function getAllCaseStudySlugs() {
  const staticSlugs = Object.values(caseStudiesData).map(cs => cs.slug);
  
  let dynamicSlugs: string[] = [];
  try {
    const { data: dbStudies, error } = await caseStudyDB.list({ 
      status: 'published',
      limit: 100 
    });
    
    if (!error && dbStudies) {
      dynamicSlugs = dbStudies.map(cs => cs.slug);
    }
  } catch (err) {
    console.warn('Failed to fetch dynamic slugs:', err);
  }

  // Combine and deduplicate
  return [...new Set([...staticSlugs, ...dynamicSlugs])];
}

/**
 * Get featured case studies for homepage
 */
export async function getFeaturedCaseStudies(limit: number = 4): Promise<CaseStudy[]> {
  const allStudies = await getAllCaseStudies();
  
  // Return published studies, sorted by published_at date
  return allStudies
    .filter(cs => !cs.status || cs.status === 'published')
    .sort((a, b) => {
      const dateA = new Date(a.published_at || a.created_at || 0);
      const dateB = new Date(b.published_at || b.created_at || 0);
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, limit);
}
