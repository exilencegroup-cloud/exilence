/**
 * AI GROWTH ENGINE - VALIDATION UTILITIES
 * 
 * Strict validation layer to ensure AI output safety
 * Prevents HTML, styling, and schema violations
 */

import { z } from 'zod';
import { 
  CaseStudySchema, 
  validateCaseStudy as schemaValidate,
  isValidCaseStudy as schemaIsValid,
  sanitizeContent 
} from './schema';
import type { CaseStudy, ValidationResult, DatabaseCaseStudy } from './types';
import { optimizeCaseStudy, validateContentConstraints, calculateContentScore } from './content-optimizer';
import { validateDesignConstraints, generateDesignHints } from './design-constraints';

/**
 * Content Safety Patterns
 * Detects forbidden content that AI might inject
 */
const SAFETY_PATTERNS = {
  htmlTags: /<[^>]+>/g,
  inlineStyles: /style\s*=\s*["'][^"']*["']/gi,
  cssClasses: /class\s*=\s*["'][^"']*["']/gi,
  markdownHeadings: /^#{1,6}\s+/gm,
  markdownBold: /\*\*[^*]+\*\*/g,
  markdownItalic: /\*[^*]+\*/g,
  markdownLinks: /\[([^\]]+)\]\(([^)]+)\)/g,
  javascript: /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  eventHandlers: /on\w+\s*=\s*["'][^"']*["']/gi,
  dataAttributes: /data-[\w-]+\s*=\s*["'][^"']*["']/gi,
};

/**
 * Check if content contains any forbidden patterns
 */
export function checkContentSafety(content: string): {
  safe: boolean;
  violations: string[];
} {
  const violations: string[] = [];

  if (SAFETY_PATTERNS.htmlTags.test(content)) {
    violations.push('HTML tags detected');
  }

  if (SAFETY_PATTERNS.inlineStyles.test(content)) {
    violations.push('Inline styles detected');
  }

  if (SAFETY_PATTERNS.cssClasses.test(content)) {
    violations.push('CSS classes detected');
  }

  if (SAFETY_PATTERNS.markdownHeadings.test(content)) {
    violations.push('Markdown headings detected');
  }

  if (SAFETY_PATTERNS.javascript.test(content)) {
    violations.push('JavaScript detected');
  }

  if (SAFETY_PATTERNS.eventHandlers.test(content)) {
    violations.push('Event handlers detected');
  }

  // Reset regex lastIndex
  Object.values(SAFETY_PATTERNS).forEach(pattern => {
    pattern.lastIndex = 0;
  });

  return {
    safe: violations.length === 0,
    violations,
  };
}

/**
 * Deep content safety check on entire case study object
 */
export function validateContentSafety(data: unknown): {
  safe: boolean;
  violations: string[];
  path?: string;
} {
  const violations: string[] = [];
  let violationPath = '';

  function traverse(obj: unknown, path: string = '') {
    if (typeof obj === 'string') {
      const check = checkContentSafety(obj);
      if (!check.safe) {
        violations.push(...check.violations.map(v => `${path}: ${v}`));
        if (!violationPath) violationPath = path;
      }
    } else if (Array.isArray(obj)) {
      obj.forEach((item, index) => {
        traverse(item, `${path}[${index}]`);
      });
    } else if (obj !== null && typeof obj === 'object') {
      Object.entries(obj).forEach(([key, value]) => {
        traverse(value, path ? `${path}.${key}` : key);
      });
    }
  }

  traverse(data);

  return {
    safe: violations.length === 0,
    violations,
    path: violationPath,
  };
}

/**
 * Validate AI-generated content
 * Checks for required fields and basic formatting
 */
export function validateAIGeneratedContent(data: CaseStudy): {
  valid: boolean;
  errors: string[];
  data: CaseStudy;
} {
  const errors: string[] = [];

  // Check for required fields using correct schema properties
  if (!data.heroData.headline) {
    errors.push('Hero headline is required');
  }
  if (!data.heroData.subtext) {
    errors.push('Hero subtext is required');
  }
  if (!data.overviewData.title) {
    errors.push('Overview title is required');
  }

  // Check for basic formatting
  if (data.heroData.headline.length < 5) {
    errors.push('Hero headline is too short');
  }
  if (data.heroData.subtext.length < 20) {
    errors.push('Hero subtext is too short');
  }

  // Check FAQ count (AEO requirement)
  if (data.faqData.questions.length < 3) {
    errors.push('At least 3 FAQ items required for AEO');
  }

  // Check entities count (GEO requirement)
  if (data.aiSignals.entities.length < 2) {
    errors.push('At least 2 entities required for GEO optimization');
  }

  return {
    valid: errors.length === 0,
    errors,
    data,
  };
}

/**
 * Comprehensive validation with optimization
 * Validates schema, safety, design constraints, and auto-optimizes content
 */
export async function comprehensiveValidation(data: unknown): Promise<{
  valid: boolean;
  optimized: CaseStudy | null;
  designHints: any;
  errors: string[];
  warnings: string[];
  suggestions: string[];
  score: number;
}> {
  const errors: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  let caseStudy: CaseStudy | null = null;

  try {
    // Step 1: Schema validation
    caseStudy = schemaValidate(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      errors.push(...error.issues.map((e: z.ZodIssue) => `Schema: ${e.path.map(String).join('.')} - ${e.message}`));
    } else {
      errors.push(`Schema validation failed: ${String(error)}`);
    }
    return { valid: false, optimized: null, designHints: null, errors, warnings, suggestions, score: 0 };
  }

  // Step 2: Content safety check
  const safety = validateContentSafety(caseStudy);
  if (!safety.safe) {
    errors.push(...safety.violations.map(v => `Safety: ${v}`));
  }

  // Step 3: Content optimization
  try {
    caseStudy = await optimizeCaseStudy(caseStudy);
  } catch (error) {
    warnings.push(`Content optimization failed: ${String(error)}`);
  }

  // Step 4: Design constraints validation
  if (caseStudy) {
    const designValidation = validateDesignConstraints(caseStudy);
    errors.push(...designValidation.issues);
    warnings.push(...designValidation.warnings);
    suggestions.push(...designValidation.recommendations);

    // Step 5: Generate design hints
    const designHints = generateDesignHints(caseStudy);

    // Step 6: Calculate content score
    const score = calculateContentScore(caseStudy);

    return {
      valid: errors.length === 0,
      optimized: caseStudy,
      designHints,
      errors,
      warnings,
      suggestions,
      score
    };
  }

  return { valid: false, optimized: null, designHints: null, errors, warnings, suggestions, score: 0 };
}

/**
 * Retry validation with auto-fix attempts
 * Tries to fix common AI mistakes
 */
export function autoFixValidation(data: unknown): {
  fixed: boolean;
  data?: CaseStudy;
  errors: string[];
} {
  const errors: string[] = [];
  
  try {
    // First, try to validate the schema
    const schemaResult = schemaValidate(data);
    
    // Check for content safety violations
    const safety = validateContentSafety(data);
    if (!safety.safe) {
      // Try to sanitize content if it's a string
      if (typeof data === 'string') {
        const sanitized = sanitizeContent(data);
        const sanitizedResult = schemaValidate(sanitized);
        return { fixed: true, data: sanitizedResult, errors: [] };
      }
      return { fixed: false, data: undefined, errors: safety.violations };
    }
    
    return { fixed: false, data: schemaResult, errors: [] };
  } catch (error) {
    errors.push(`Auto-fix failed: ${String(error)}`);
    return { fixed: false, data: undefined, errors };
  }
}

/**
 * Sanitize entire case study object
 * Removes any styling that might have slipped through
 */
export function sanitizeCaseStudy(data: CaseStudy): CaseStudy {
  function sanitizeValue(value: unknown): unknown {
    if (typeof value === 'string') {
      return sanitizeContent(value);
    }
    if (Array.isArray(value)) {
      return value.map(sanitizeValue);
    }
    if (value !== null && typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, val]) => [key, sanitizeValue(val)])
      );
    }
    return value;
  }

  return sanitizeValue(data) as CaseStudy;
}

/**
 * Validate and prepare for database storage
 */
export function prepareForDatabase(data: CaseStudy): DatabaseCaseStudy {
  const validated = validateAIGeneratedContent(data);

  if (!validated.valid) {
    throw new Error(`Validation failed: ${validated.errors?.join(', ')}`);
  }

  const sanitized = sanitizeCaseStudy(validated.data!);

  // Transform to database format
  return {
    id: crypto.randomUUID(),
    slug: sanitized.slug,
    status: 'draft',
    seo_meta: sanitized.seoMeta,
    ai_signals: sanitized.aiSignals,
    content: {
      ...sanitized.heroData,
      ...sanitized.overviewData,
      ...sanitized.problemData,
      ...sanitized.solutionData,
      ...sanitized.implementationData,
      ...sanitized.useCasesData,
      ...sanitized.resultsData,
      ...sanitized.techStackData,
      ...sanitized.globalData,
      ...sanitized.faqData,
      ...sanitized.finalCtaData,
    },
    internal_links: sanitized.internalLinks,
    charts: sanitized.charts,
    before_after: sanitized.beforeAfter,
    validation_passed: true,
    validation_errors: [],
    generated_by: 'ai',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    performance: {
      clicks: 0,
      impressions: 0,
      ctr: 0,
      position: 0,
      conversions: 0,
    },
  };
}

/**
 * Legacy validation function for backward compatibility
 */
export function validateCaseStudy(data: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Schema validation
  let parsedData: CaseStudy | undefined;
  try {
    parsedData = schemaValidate(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      errors.push(...error.issues.map((e: z.ZodIssue) => `Schema: ${e.path.map(String).join('.')} - ${e.message}`));
    } else {
      errors.push(`Schema validation failed: ${String(error)}`);
    }
  }

  // Content safety
  const safety = validateContentSafety(data);
  if (!safety.safe) {
    errors.push(...safety.violations.map(v => `Safety: ${v}`));
  }

  // SEO optimization checks
  if (parsedData) {
    // Title length
    if (parsedData.seoMeta.title.length < 30) {
      warnings.push('SEO title is short (< 30 chars), may not be descriptive enough');
    }
    if (parsedData.seoMeta.title.length > 60) {
      errors.push('SEO title too long (> 60 chars), will be truncated in SERP');
    }

    // Description length
    if (parsedData.seoMeta.description.length < 120) {
      warnings.push('Meta description is short, add more detail');
    }
    if (parsedData.seoMeta.description.length > 160) {
      errors.push('Meta description too long (> 160 chars)');
    }

    // Keywords
    if (parsedData.seoMeta.keywords.length < 5) {
      suggestions.push('Add more target keywords (aim for 5-10)');
    }

    // Entities (GEO)
    if (parsedData.aiSignals.entities.length < 3) {
      suggestions.push('Add more entities for better GEO optimization');
    }

    // FAQ (AEO)
    if (parsedData.faqData.questions.length < 5) {
      suggestions.push('Add more FAQ items for AEO (aim for 5-8)');
    }

    // Content structure
    if (parsedData.heroData.subtext.length < 100) {
      suggestions.push('Hero subtext could be more detailed');
    }

    // Internal linking
    if (parsedData.internalLinks.length < 2) {
      suggestions.push('Add more internal links for SEO (aim for 3-5)');
    }
  }

  return {
    valid: errors.length === 0,
    passed: errors.length === 0,
    schemaValid: parsedData !== undefined,
    contentSafe: safety.safe,
    seoOptimized: errors.length === 0 && warnings.length < 3,
    errors,
    warnings,
    suggestions,
  };
}

/**
 * Check if case study is valid (quick check)
 */
export function isValidCaseStudy(data: unknown): boolean {
  return schemaIsValid(data);
}

/**
 * Remove HTML tags from a string
 */
function removeHtml(str: string): string {
  return str.replace(/<[^>]+>/g, '').trim();
}
