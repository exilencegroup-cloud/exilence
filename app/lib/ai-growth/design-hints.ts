/**
 * AI Growth Engine - Design Hints Generator
 * 
 * Generates dynamic layout hints for case study components
 * Based on content analysis and design system requirements
 */

import type { CaseStudy } from './types';

/**
 * Enhanced design hints with component-specific recommendations
 */
export interface EnhancedDesignHints {
  hero: HeroSectionHints;
  layout: LayoutHints;
  responsive: ResponsiveHints;
  sections: SectionDesignHints;
  animations: AnimationHints;
  seo: SEODesignHints;
}

export interface LayoutHints {
  useCasesColumns: number;
  metricsColumns: number;
  faqExpandedByDefault: boolean;
  sectionSpacing: 'small' | 'medium' | 'large';
}

export interface SectionDesignHints {
  hero: HeroSectionHints;
  overview: OverviewSectionHints;
  problem: ProblemSectionHints;
  solution: SolutionSectionHints;
  results: ResultsSectionHints;
  useCases: UseCasesSectionHints;
  techStack: TechStackSectionHints;
  faq: FAQSectionHints;
}

export interface HeroSectionHints {
  headlineSize: string;
  subtextSize: string;
  statsLayout: 'grid-3' | 'horizontal-scroll';
  needsGradientOverlay: boolean;
  animationDelay: number;
  clientInfoPosition: 'left' | 'right' | 'center';
  statsAnimation: 'stagger' | 'simultaneous' | 'sequential';
}

export interface OverviewSectionHints {
  layout: 'split' | 'stacked' | 'cards';
  metricsCount: number;
  showClientInfo: boolean;
  animationStyle: 'fade-up' | 'slide-in' | 'scale';
}

export interface ProblemSectionHints {
  painPointsLayout: 'list' | 'grid' | 'timeline';
  showVisuals: boolean;
  animationTrigger: 'scroll' | 'immediate';
  maxPainPoints: number;
}

export interface SolutionSectionHints {
  featuresLayout: 'grid' | 'carousel' | 'accordion';
  showApproach: boolean;
  animationStyle: 'reveal' | 'cascade' | 'bounce';
  featuresPerRow: number;
}

export interface ResultsSectionHints {
  metricsLayout: 'grid' | 'horizontal' | 'circular';
  showChart: boolean;
  testimonialPosition: 'side' | 'bottom' | 'overlay';
  animationType: 'counter' | 'progress' | 'static';
}

export interface UseCasesSectionHints {
  cardsPerRow: number;
  cardStyle: 'standard' | 'featured' | 'minimal';
  showIcons: boolean;
  scrollable: boolean;
  animationDelay: number;
}

export interface TechStackSectionHints {
  categoryLayout: 'tabs' | 'grid' | 'list';
  showLogos: boolean;
  groupBy: 'category' | 'alphabetical' | 'popularity';
  maxItemsPerCategory: number;
}

export interface FAQSectionHints {
  layout: 'accordion' | 'grid' | 'list';
  expandedByDefault: boolean;
  showSearch: boolean;
  maxVisible: number;
  animationStyle: 'smooth' | 'bouncy' | 'instant';
}

export interface AnimationHints {
  scrollTrigger: boolean;
  staggerDelay: number;
  easing: string;
  duration: {
    fast: number;
    medium: number;
    slow: number;
  };
}

export interface ResponsiveHints {
  mobile: MobileHints;
  tablet: TabletHints;
  desktop: DesktopHints;
}

export interface MobileHints {
  heroStack: boolean;
  useCasesScroll: boolean;
  faqAccordion: boolean;
  metricsColumns: number;
  fontSize: 'compact' | 'normal' | 'large';
}

export interface TabletHints {
  useCasesColumns: number;
  statsColumns: number;
  sectionSpacing: 'compact' | 'normal' | 'generous';
}

export interface DesktopHints {
  maxContentWidth: string;
  sectionSpacing: 'compact' | 'normal' | 'generous';
  sidebarEnabled: boolean;
}

export interface SEODesignHints {
  schemaType: string;
  structuredData: boolean;
  breadcrumbs: boolean;
  internalLinks: number;
  relatedContent: number;
}

/**
 * Generate comprehensive design hints for a case study
 */
export function generateEnhancedDesignHints(caseStudy: CaseStudy): EnhancedDesignHints {
  const sections = generateSectionHints(caseStudy);

  return {
    hero: sections.hero,
    layout: generateLayoutHints(caseStudy),
    sections,
    animations: generateAnimationHints(caseStudy),
    responsive: generateResponsiveHints(caseStudy),
    seo: generateSEOHints(caseStudy),
  };
}

/**
 * Generate layout hints
 */
function generateLayoutHints(caseStudy: CaseStudy): LayoutHints {
  const useCasesCount = caseStudy.useCasesData?.useCases?.length || 0;
  const metricsCount = caseStudy.resultsData?.metrics?.length || 0;
  const faqCount = caseStudy.faqData?.questions?.length || 0;

  return {
    useCasesColumns: useCasesCount > 3 ? 2 : 3,
    metricsColumns: metricsCount > 3 ? 2 : 3,
    faqExpandedByDefault: faqCount <= 3,
    sectionSpacing: 'large',
  };
}

/**
 * Generate section-specific design hints
 */
function generateSectionHints(caseStudy: CaseStudy): SectionDesignHints {
  const hero = generateHeroSectionHints(caseStudy.heroData);
  const overview = generateOverviewSectionHints(caseStudy.overviewData);
  const problem = generateProblemSectionHints(caseStudy.problemData);
  const solution = generateSolutionSectionHints(caseStudy.solutionData);
  const results = generateResultsSectionHints(caseStudy.resultsData);
  const useCases = generateUseCasesSectionHints(caseStudy.useCasesData);
  const techStack = generateTechStackSectionHints(caseStudy.techStackData);
  const faq = generateFAQSectionHints(caseStudy.faqData);

  return {
    hero,
    overview,
    problem,
    solution,
    results,
    useCases,
    techStack,
    faq,
  };
}

/**
 * Generate hero section hints
 */
function generateHeroSectionHints(heroData: any): HeroSectionHints {
  const headlineLength = heroData.headline?.length || 0;
  const subtextLength = heroData.subtext?.length || 0;
  const statsCount = heroData.stats?.length || 0;

  return {
    headlineSize: headlineLength > 50 ? 'text-4xl lg:text-5xl' : 'text-5xl lg:text-6xl',
    subtextSize: subtextLength > 160 ? 'text-lg lg:text-xl' : 'text-xl lg:text-2xl',
    statsLayout: statsCount === 3 ? 'grid-3' : 'horizontal-scroll',
    needsGradientOverlay: true,
    animationDelay: 0,
    clientInfoPosition: 'left',
    statsAnimation: statsCount === 3 ? 'stagger' : 'simultaneous',
  };
}

/**
 * Generate overview section hints
 */
function generateOverviewSectionHints(overviewData: any): OverviewSectionHints {
  const hasMetrics = overviewData.metrics?.length > 0;
  const hasClientInfo = !!(overviewData.client || overviewData.company);

  return {
    layout: hasMetrics ? 'split' : 'stacked',
    metricsCount: Math.min(overviewData.metrics?.length || 0, 3),
    showClientInfo: hasClientInfo,
    animationStyle: 'fade-up',
  };
}

/**
 * Generate problem section hints
 */
function generateProblemSectionHints(problemData: any): ProblemSectionHints {
  const painPointsCount = problemData.issues?.length || problemData.painPoints?.length || 0;

  return {
    painPointsLayout: painPointsCount > 4 ? 'grid' : 'list',
    showVisuals: painPointsCount >= 3,
    animationTrigger: 'scroll',
    maxPainPoints: Math.min(painPointsCount, 5),
  };
}

/**
 * Generate solution section hints
 */
function generateSolutionSectionHints(solutionData: any): SolutionSectionHints {
  const featuresCount = solutionData.components?.length || solutionData.features?.length || 0;
  const hasApproach = !!solutionData.approach;

  return {
    featuresLayout: featuresCount > 4 ? 'carousel' : 'grid',
    showApproach: hasApproach,
    animationStyle: featuresCount > 3 ? 'cascade' : 'reveal',
    featuresPerRow: Math.min(featuresCount, 3),
  };
}

/**
 * Generate results section hints
 */
function generateResultsSectionHints(resultsData: any): ResultsSectionHints {
  const metricsCount = resultsData.metrics?.length || 0;
  const hasTestimonial = !!resultsData.testimonial;
  const hasChart = !!resultsData.chartData;

  return {
    metricsLayout: metricsCount > 4 ? 'horizontal' : 'grid',
    showChart: hasChart,
    testimonialPosition: hasTestimonial ? 'side' : 'bottom',
    animationType: metricsCount > 3 ? 'counter' : 'static',
  };
}

/**
 * Generate use cases section hints
 */
function generateUseCasesSectionHints(useCasesData: any): UseCasesSectionHints {
  const casesCount = useCasesData.useCases?.length || useCasesData.cases?.length || 0;

  return {
    cardsPerRow: Math.min(casesCount, 3),
    cardStyle: casesCount > 4 ? 'minimal' : 'standard',
    showIcons: casesCount <= 6,
    scrollable: casesCount > 3,
    animationDelay: 0.1,
  };
}

/**
 * Generate tech stack section hints
 */
function generateTechStackSectionHints(techStackData: any): TechStackSectionHints {
  const categoriesCount = techStackData.categories?.length || 0;
  const hasLogos = techStackData.showLogos !== false;

  return {
    categoryLayout: categoriesCount > 2 ? 'tabs' : 'grid',
    showLogos: hasLogos,
    groupBy: 'category',
    maxItemsPerCategory: 5,
  };
}

/**
 * Generate FAQ section hints
 */
function generateFAQSectionHints(faqData: any): FAQSectionHints {
  const questionsCount = faqData.questions?.length || faqData.items?.length || 0;

  return {
    layout: 'accordion',
    expandedByDefault: questionsCount <= 3,
    showSearch: questionsCount > 5,
    maxVisible: Math.min(questionsCount, 7),
    animationStyle: 'smooth',
  };
}

/**
 * Generate animation hints
 */
function generateAnimationHints(caseStudy: CaseStudy): AnimationHints {
  const contentDensity = calculateContentDensity(caseStudy);

  return {
    scrollTrigger: true,
    staggerDelay: contentDensity > 0.7 ? 0.2 : 0.1,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    duration: {
      fast: 0.3,
      medium: 0.6,
      slow: 1.2,
    },
  };
}

/**
 * Generate responsive hints
 */
function generateResponsiveHints(caseStudy: CaseStudy): ResponsiveHints {
  const hasLongContent = (caseStudy.solutionData?.description?.length || 0) > 400;
  const hasManyUseCases = (caseStudy.useCasesData?.useCases?.length || 0) > 4;
  const hasManyFAQ = (caseStudy.faqData?.questions?.length || 0) > 5;

  return {
    mobile: {
      heroStack: true,
      useCasesScroll: hasManyUseCases,
      faqAccordion: hasManyFAQ,
      metricsColumns: 2,
      fontSize: hasLongContent ? 'compact' : 'normal',
    },
    tablet: {
      useCasesColumns: hasManyUseCases ? 2 : 3,
      statsColumns: 3,
      sectionSpacing: 'normal',
    },
    desktop: {
      maxContentWidth: '7xl',
      sectionSpacing: 'generous',
      sidebarEnabled: hasLongContent,
    },
  };
}

/**
 * Generate SEO hints
 */
function generateSEOHints(caseStudy: CaseStudy): SEODesignHints {
  const keywordCount = caseStudy.seoMeta?.keywords?.length || 0;
  const internalLinksCount = caseStudy.internalLinks?.length || 0;

  return {
    schemaType: 'Article',
    structuredData: true,
    breadcrumbs: true,
    internalLinks: Math.max(internalLinksCount, 3),
    relatedContent: Math.min(keywordCount, 5),
  };
}

/**
 * Calculate content density (0-1 scale)
 */
function calculateContentDensity(caseStudy: CaseStudy): number {
  let totalLength = 0;
  let sections = 0;

  // Count content length across all sections
  const sectionsWithData = [
    caseStudy.heroData,
    caseStudy.overviewData,
    caseStudy.problemData,
    caseStudy.solutionData,
    caseStudy.resultsData,
  ];

  sectionsWithData.forEach(section => {
    if (section) {
      Object.values(section).forEach(value => {
        if (typeof value === 'string') {
          totalLength += value.length;
        }
      });
      sections++;
    }
  });

  return sections > 0 ? Math.min(totalLength / (sections * 1000), 1) : 0;
}

/**
 * Export design hints for specific components
 */
export function getComponentDesignHints(
  caseStudy: CaseStudy, 
  component: keyof SectionDesignHints
): any {
  const hints = generateEnhancedDesignHints(caseStudy);
  return hints.sections[component];
}

/**
 * Export responsive hints for specific device
 */
export function getResponsiveHints(
  caseStudy: CaseStudy, 
  device: 'mobile' | 'tablet' | 'desktop'
): any {
  const hints = generateEnhancedDesignHints(caseStudy);
  return hints.responsive[device];
}
