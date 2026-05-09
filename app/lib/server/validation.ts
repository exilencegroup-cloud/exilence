/**
 * Server-Side Data Validation
 * Pure server validation without client-side dependencies
 */

import { validateCaseStudyData, CaseStudyData, FALLBACK_CASE_STUDY } from '../../types/contracts';

// Server-side validation for case studies
export function validateCaseStudyOnServer(input: unknown): CaseStudyData {
  try {
    // Log validation attempt for debugging
    console.log('Server validation: Processing case study data');
    
    // Validate using the unified validation function
    const validatedData = validateCaseStudyData(input);
    
    // Additional server-specific validation
    if (!validatedData.slug || validatedData.slug === 'unknown-case-study') {
      console.warn('Server validation: Invalid slug detected');
      return FALLBACK_CASE_STUDY;
    }
    
    // Ensure all required sections are present
    const requiredSections = [
      'heroData', 'overviewData', 'problemData', 'solutionData',
      'implementationData', 'useCasesData', 'resultsData', 'techStackData',
      'globalData', 'faqData', 'finalCtaData'
    ];
    
    for (const section of requiredSections) {
      if (!validatedData[section as keyof CaseStudyData]) {
        console.warn(`Server validation: Missing required section: ${section}`);
        return FALLBACK_CASE_STUDY;
      }
    }
    
    console.log('Server validation: Case study data validated successfully');
    return validatedData;
    
  } catch (error) {
    console.error('Server validation: Error validating case study data:', error);
    return FALLBACK_CASE_STUDY;
  }
}

// Server-side data sanitization
export function sanitizeCaseStudyData(input: unknown): CaseStudyData {
  const validated = validateCaseStudyOnServer(input);
  
  // Additional sanitization for security
  return {
    ...validated,
    slug: sanitizeString(validated.slug),
    heroData: {
      ...validated.heroData,
      h1: sanitizeString(validated.heroData.h1),
      headline: sanitizeString(validated.heroData.headline),
      subtext: sanitizeString(validated.heroData.subtext)
    },
    // Add sanitization for other sections as needed
  };
}

// Simple string sanitization
function sanitizeString(input: string): string {
  if (!input || typeof input !== 'string') return '';
  
  // Basic sanitization - remove potentially harmful content
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .substring(0, 500); // Limit length
}

// Server-side validation for API endpoints
export function validateAPIRequest(input: unknown): { valid: boolean; data?: any; error?: string } {
  try {
    if (!input || typeof input !== 'object') {
      return { valid: false, error: 'Invalid request format' };
    }
    
    const data = input as Record<string, unknown>;
    
    // Validate common API request fields
    if (data.slug && typeof data.slug !== 'string') {
      return { valid: false, error: 'Invalid slug format' };
    }
    
    if (data.action && typeof data.action !== 'string') {
      return { valid: false, error: 'Invalid action format' };
    }
    
    return { valid: true, data };
    
  } catch (error) {
    console.error('API validation error:', error);
    return { valid: false, error: 'Validation failed' };
  }
}

// Server-side error logging
export function logServerError(error: Error, context: string, additionalData?: Record<string, unknown>): void {
  const errorLog = {
    timestamp: new Date().toISOString(),
    context,
    message: error.message,
    stack: error.stack,
    additionalData,
    environment: process.env.NODE_ENV || 'development'
  };
  
  console.error('Server Error:', errorLog);
  
  // In production, send to monitoring service
  if (process.env.NODE_ENV === 'production') {
    // TODO: Implement production error logging service
    // sendToMonitoringService(errorLog);
  }
}
