/**
 * AI Growth Engine - Design Constraints Validator
 * 
 * Ensures AI-generated content fits perfectly with UI/UX design system
 * Validates against component requirements, responsive layouts, and visual hierarchy
 */

import type { CaseStudy } from './types';

// Design system specifications
export const DESIGN_SYSTEM = {
  // Typography scale
  typography: {
    hero: {
      desktop: { size: 'text-5xl', maxLines: 2, maxChars: 60 },
      tablet: { size: 'text-4xl', maxLines: 3, maxChars: 80 },
      mobile: { size: 'text-3xl', maxLines: 3, maxChars: 70 },
    },
    subtext: {
      desktop: { size: 'text-xl', maxLines: 2, maxChars: 200 },
      mobile: { size: 'text-lg', maxLines: 3, maxChars: 180 },
    },
    sectionTitle: {
      maxLines: 2,
      maxChars: 80,
    },
    body: {
      maxLines: 6,
      lineHeight: 1.6,
    }
  },

  // Layout grids
  layout: {
    heroStats: {
      desktop: { columns: 3, maxPerRow: 3 },
      tablet: { columns: 3, maxPerRow: 3 },
      mobile: { columns: 1, maxPerRow: 1, scroll: true },
    },
    useCases: {
      desktop: { columns: 3, minItems: 3, maxItems: 6 },
      tablet: { columns: 2, minItems: 3, maxItems: 6 },
      mobile: { columns: 1, minItems: 3, maxItems: 4 },
    },
    metrics: {
      desktop: { columns: 4, minItems: 4, maxItems: 6 },
      tablet: { columns: 2, minItems: 4, maxItems: 6 },
      mobile: { columns: 2, minItems: 4, maxItems: 4 },
    },
    faq: {
      desktop: { columns: 1, maxItems: 7, expandable: true },
      mobile: { columns: 1, maxItems: 5, expandable: true },
    }
  },

  // Spacing and sizing
  spacing: {
    sectionPadding: { desktop: 'py-24', tablet: 'py-16', mobile: 'py-12' },
    cardPadding: { desktop: 'p-8', mobile: 'p-6' },
    gap: { desktop: 'gap-8', tablet: 'gap-6', mobile: 'gap-4' },
  },

  // Colors and visual
  visual: {
    maxImagesPerSection: 1,
    statsHighlightColors: ['blue', 'green', 'purple'],
    chartHeight: { desktop: 400, mobile: 250 },
  }
};

// Component-specific requirements
export const COMPONENT_REQUIREMENTS = {
  CaseStudyHero: {
    requiredFields: ['headline', 'subtext', 'clientName', 'stats'],
    statsCount: 3,
    hasBackgroundImage: true,
    animation: 'fade-up',
  },
  Overview: {
    requiredFields: ['background', 'challengeSummary', 'resultsSummary', 'metrics'],
    metricsCount: 3,
    layout: 'split',
  },
  Problem: {
    requiredFields: ['title', 'description', 'painPoints'],
    minPainPoints: 3,
    maxPainPoints: 5,
  },
  Solution: {
    requiredFields: ['title', 'description', 'approach', 'features'],
    minFeatures: 3,
    maxFeatures: 6,
  },
  Results: {
    requiredFields: ['title', 'description', 'metrics', 'chartData'],
    minMetrics: 4,
    maxMetrics: 6,
    chartTypes: ['bar', 'line', 'area'],
  },
  UseCases: {
    requiredFields: ['title', 'cases'],
    minCases: 3,
    maxCases: 6,
    cardHeight: 'equal',
  },
  TechStack: {
    requiredFields: ['title', 'technologies'],
    displayStyle: 'grid' as const,
  },
  Global: {
    requiredFields: ['regions', 'impact'],
    mapEnabled: true,
  },
  FAQ: {
    requiredFields: ['title', 'questions'],
    minItems: 5,
    maxItems: 7,
    expandable: true,
  },
};

/**
 * Validate case study against design system
 */
export function validateDesignConstraints(caseStudy: CaseStudy): {
  valid: boolean;
  issues: string[];
  warnings: string[];
  recommendations: string[];
} {
  const issues: string[] = [];
  const warnings: string[] = [];
  const recommendations: string[] = [];

  // Hero validation
  validateHero(caseStudy.heroData, issues, warnings, recommendations);

  // Overview validation
  validateOverview(caseStudy.overviewData, issues, warnings);

  // Problem validation
  validateProblem(caseStudy.problemData, issues, warnings);

  // Solution validation
  validateSolution(caseStudy.solutionData, issues, warnings);

  // Results validation
  validateResults(caseStudy.resultsData, issues, warnings, recommendations);

  // Use cases validation
  validateUseCases(caseStudy.useCasesData, issues, warnings);

  // Tech stack validation
  if (caseStudy.techStackData) {
    validateTechStack(caseStudy.techStackData, issues, warnings);
  }

  // Global validation
  if (caseStudy.globalData) {
    validateGlobal(caseStudy.globalData, issues, warnings);
  }

  // FAQ validation
  validateFAQ(caseStudy.faqData, issues, warnings);

  return { 
    valid: issues.length === 0, 
    issues, 
    warnings, 
    recommendations 
  };
}

/**
 * Validate hero section
 */
function validateHero(
  hero: any, 
  issues: string[], 
  warnings: string[], 
  recommendations: string[]
): void {
  const req = COMPONENT_REQUIREMENTS.CaseStudyHero;

  // Check required fields
  req.requiredFields.forEach(field => {
    if (!hero[field]) {
      issues.push(`Hero missing required field: ${field}`);
    }
  });

  // Check stats count
  if (!hero.stats || hero.stats.length !== req.statsCount) {
    issues.push(`Hero must have exactly ${req.statsCount} stats, has ${hero.stats?.length || 0}`);
  }

  // Check headline length for responsive design
  const headlineLength = hero.headline?.length || 0;
  if (headlineLength > DESIGN_SYSTEM.typography.hero.desktop.maxChars) {
    issues.push(`Hero headline too long for desktop: ${headlineLength} chars (max ${DESIGN_SYSTEM.typography.hero.desktop.maxChars})`);
  }
  if (headlineLength > DESIGN_SYSTEM.typography.hero.mobile.maxChars) {
    warnings.push(`Hero headline may truncate on mobile: ${headlineLength} chars (recommended max ${DESIGN_SYSTEM.typography.hero.mobile.maxChars})`);
  }

  // Check subtext length
  const subtextLength = hero.subtext?.length || 0;
  if (subtextLength > DESIGN_SYSTEM.typography.subtext.desktop.maxChars) {
    warnings.push(`Hero subtext may overflow: ${subtextLength} chars`);
  }

  // Recommendations
  if (headlineLength < 30) {
    recommendations.push('Consider expanding headline for more impact');
  }
  if (!hero.subtext?.includes('?') && !hero.subtext?.includes('!')) {
    recommendations.push('Consider adding emotional punctuation to subtext');
  }
}

/**
 * Validate overview section
 */
function validateOverview(overview: any, issues: string[], warnings: string[]): void {
  const req = COMPONENT_REQUIREMENTS.Overview;

  req.requiredFields.forEach(field => {
    if (!overview[field]) {
      issues.push(`Overview missing required field: ${field}`);
    }
  });

  if (!overview.metrics || overview.metrics.length !== req.metricsCount) {
    warnings.push(`Overview has ${overview.metrics?.length || 0} metrics, expected ${req.metricsCount}`);
  }
}

/**
 * Validate problem section
 */
function validateProblem(problem: any, issues: string[], warnings: string[]): void {
  const req = COMPONENT_REQUIREMENTS.Problem;

  req.requiredFields.forEach(field => {
    if (!problem[field]) {
      issues.push(`Problem missing required field: ${field}`);
    }
  });

  const painPoints = problem.painPoints || [];
  if (painPoints.length < req.minPainPoints) {
    issues.push(`Problem needs at least ${req.minPainPoints} pain points, has ${painPoints.length}`);
  }
  if (painPoints.length > req.maxPainPoints) {
    warnings.push(`Problem has ${painPoints.length} pain points, max ${req.maxPainPoints} recommended`);
  }
}

/**
 * Validate solution section
 */
function validateSolution(solution: any, issues: string[], warnings: string[]): void {
  const req = COMPONENT_REQUIREMENTS.Solution;

  req.requiredFields.forEach(field => {
    if (!solution[field]) {
      issues.push(`Solution missing required field: ${field}`);
    }
  });

  const features = solution.features || [];
  if (features.length < req.minFeatures) {
    warnings.push(`Solution has ${features.length} features, minimum ${req.minFeatures} recommended`);
  }
  if (features.length > req.maxFeatures) {
    warnings.push(`Solution has ${features.length} features, may overwhelm users`);
  }
}

/**
 * Validate results section
 */
function validateResults(
  results: any, 
  issues: string[], 
  warnings: string[], 
  recommendations: string[]
): void {
  const req = COMPONENT_REQUIREMENTS.Results;

  req.requiredFields.forEach(field => {
    if (!results[field]) {
      issues.push(`Results missing required field: ${field}`);
    }
  });

  const metrics = results.metrics || [];
  if (metrics.length < req.minMetrics) {
    issues.push(`Results needs at least ${req.minMetrics} metrics, has ${metrics.length}`);
  }
  if (metrics.length > req.maxMetrics) {
    warnings.push(`Results has ${metrics.length} metrics, max ${req.maxMetrics} recommended`);
  }

  // Check for compelling metrics
  const hasPercentage = metrics.some((m: any) => m.value?.includes('%'));
  const hasDollar = metrics.some((m: any) => m.value?.includes('$') || m.value?.includes('K') || m.value?.includes('M'));
  const hasTime = metrics.some((m: any) => m.value?.toLowerCase().includes('hr') || m.value?.toLowerCase().includes('min'));

  if (!hasPercentage) recommendations.push('Add percentage-based metric for impact');
  if (!hasDollar) recommendations.push('Add dollar-value metric for business value');
  if (!hasTime) recommendations.push('Add time-based metric for efficiency gains');
}

/**
 * Validate use cases section
 */
function validateUseCases(useCases: any, issues: string[], warnings: string[]): void {
  const req = COMPONENT_REQUIREMENTS.UseCases;
  const layout = DESIGN_SYSTEM.layout.useCases;

  if (!useCases || !useCases.cases) {
    issues.push('Use cases section missing');
    return;
  }

  const cases = useCases.cases;
  if (cases.length < req.minCases) {
    issues.push(`Use cases needs at least ${req.minCases} cases, has ${cases.length}`);
  }
  if (cases.length > layout.desktop.maxItems) {
    warnings.push(`Use cases has ${cases.length} cases, grid supports max ${layout.desktop.maxItems}`);
  }

  // Validate each case has required fields
  cases.forEach((c: any, index: number) => {
    if (!c.scenario) issues.push(`Use case ${index + 1} missing scenario`);
    if (!c.benefit) issues.push(`Use case ${index + 1} missing benefit`);
  });
}

/**
 * Validate tech stack section
 */
function validateTechStack(techStack: any, issues: string[], warnings: string[]): void {
  if (!techStack.technologies || techStack.technologies.length === 0) {
    warnings.push('Tech stack has no technologies listed');
  }
}

/**
 * Validate global section
 */
function validateGlobal(global: any, issues: string[], warnings: string[]): void {
  if (!global.regions || global.regions.length === 0) {
    warnings.push('Global section has no regions specified');
  }
}

/**
 * Validate FAQ section
 */
function validateFAQ(faq: any, issues: string[], warnings: string[]): void {
  const req = COMPONENT_REQUIREMENTS.FAQ;

  if (!faq || !faq.questions) {
    issues.push('FAQ section missing');
    return;
  }

  const items = faq.questions;
  if (items.length < req.minItems) {
    issues.push(`FAQ needs at least ${req.minItems} items, has ${items.length}`);
  }
  if (items.length > req.maxItems) {
    warnings.push(`FAQ has ${items.length} items, max ${req.maxItems} recommended`);
  }

  // Validate Q&A lengths
  items.forEach((item: any, index: number) => {
    if (!item.q) {
      issues.push(`FAQ item ${index + 1} missing question`);
    } else if (item.q.length > 100) {
      warnings.push(`FAQ item ${index + 1} question very long`);
    }

    if (!item.a) {
      issues.push(`FAQ item ${index + 1} missing answer`);
    } else if (item.a.length < 50) {
      warnings.push(`FAQ item ${index + 1} answer quite short`);
    }
  });
}

/**
 * Generate design hints for frontend
 */
export function generateDesignHints(caseStudy: CaseStudy): DesignHints {
  const hints: DesignHints = {
    hero: calculateHeroHints(caseStudy.heroData),
    layout: calculateLayoutHints(caseStudy),
    responsive: calculateResponsiveHints(caseStudy),
  };

  return hints;
}

/**
 * Calculate hero section design hints
 */
function calculateHeroHints(hero: any): HeroDesignHints {
  const headlineLength = hero.headline?.length || 0;
  const subtextLength = hero.subtext?.length || 0;

  return {
    headlineSize: headlineLength > 50 ? 'text-4xl lg:text-5xl' : 'text-5xl lg:text-6xl',
    subtextSize: subtextLength > 160 ? 'text-lg lg:text-xl' : 'text-xl lg:text-2xl',
    statsLayout: 'grid-cols-3',
    needsGradientOverlay: true,
    animationDelay: 0,
  };
}

/**
 * Calculate layout hints based on content
 */
function calculateLayoutHints(caseStudy: CaseStudy): LayoutDesignHints {
  const useCasesCount = caseStudy.useCasesData?.useCases?.length || 0;
  const metricsCount = caseStudy.resultsData?.metrics?.length || 0;
  const faqCount = caseStudy.faqData?.questions?.length || 0;

  return {
    useCasesColumns: useCasesCount >= 4 ? 3 : useCasesCount >= 2 ? 2 : 1,
    metricsColumns: metricsCount >= 4 ? (metricsCount > 4 ? 3 : 4) : 2,
    faqExpandedByDefault: faqCount <= 5,
    sectionSpacing: 'large', // Always generous spacing for case studies
  };
}

/**
 * Calculate responsive hints
 */
function calculateResponsiveHints(caseStudy: CaseStudy): ResponsiveDesignHints {
  const hasLongContent = (caseStudy.solutionData?.description?.length || 0) > 400;
  const hasManyUseCases = (caseStudy.useCasesData?.useCases?.length || 0) > 4;
  const hasManyFAQ = (caseStudy.faqData?.questions?.length || 0) > 5;

  return {
    heroStackOnMobile: true,
    useCasesScrollOnMobile: hasManyUseCases,
    faqAccordionOnMobile: hasManyFAQ,
    solutionSplitLayout: !hasLongContent,
  };
}

// Type definitions
export interface DesignHints {
  hero: HeroDesignHints;
  layout: LayoutDesignHints;
  responsive: ResponsiveDesignHints;
}

export interface HeroDesignHints {
  headlineSize: string;
  subtextSize: string;
  statsLayout: string;
  needsGradientOverlay: boolean;
  animationDelay: number;
}

export interface LayoutDesignHints {
  useCasesColumns: number;
  metricsColumns: number;
  faqExpandedByDefault: boolean;
  sectionSpacing: 'small' | 'medium' | 'large';
}

export interface ResponsiveDesignHints {
  heroStackOnMobile: boolean;
  useCasesScrollOnMobile: boolean;
  faqAccordionOnMobile: boolean;
  solutionSplitLayout: boolean;
}

/**
 * Quick validation helper
 */
export function quickValidate(caseStudy: CaseStudy): boolean {
  const { valid } = validateDesignConstraints(caseStudy);
  return valid;
}

/**
 * Get critical fixes needed
 */
export function getCriticalFixes(caseStudy: CaseStudy): string[] {
  const { issues } = validateDesignConstraints(caseStudy);
  return issues;
}
