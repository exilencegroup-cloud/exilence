import { z } from 'zod';

/**
 * AI GROWTH ENGINE - STRICT CONTENT SCHEMA
 * 
 * Core Principle: AI generates content ONLY. System controls design.
 * NO HTML tags allowed
 * NO inline styles allowed  
 * NO Tailwind classes in content
 * Plain text ONLY
 */

// Helper to create safe text schema with custom max length
const createSafeTextSchema = (maxLength: number) => z.string()
  .min(1, "Content cannot be empty")
  .max(maxLength, `Content exceeds maximum length (${maxLength} chars)`)
  .transform(text => {
    // Strip HTML tags
    return text.replace(/<[^>]*>/g, '').trim();
  })
  .refine(
    text => !/<[^>]*>/.test(text),
    "HTML tags are not allowed in content"
  )
  .refine(
    text => !/style\s*=\s*"[^"]*"/.test(text),
    "Inline styles are not allowed"
  )
  .refine(
    text => !/class\s*=\s*"[^"]*"/.test(text),
    "Tailwind classes are not allowed in content"
  );

// Base safe text schema (500 chars default)
const SafeTextSchemaBase = createSafeTextSchema(500);

// Safe text schema factory - use this for different max lengths
const SafeTextSchema = Object.assign(
  (maxLength: number) => createSafeTextSchema(maxLength),
  SafeTextSchemaBase
);

// Safe description text - longer, allows sentences
const createSafeDescriptionSchema = (maxLength: number) => z.string()
  .min(10, "Description too short")
  .max(maxLength, `Description exceeds maximum length (${maxLength} chars)`)
  .transform(text => text.replace(/<[^>]*>/g, '').trim())
  .refine(text => !/<[^>]*>/.test(text), "HTML not allowed");

const SafeDescriptionSchema = createSafeDescriptionSchema(2000);

// Factory for SafeDescriptionSchema
const SafeDescription = Object.assign(
  (maxLength: number) => createSafeDescriptionSchema(maxLength),
  SafeDescriptionSchema
);

// URL slug validation
const SlugSchema = z.string()
  .min(3)
  .max(100)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens only")
  .transform(s => s.toLowerCase().trim());

// SEO Meta Schema
export const SEOMetaSchema = z.object({
  title: createSafeTextSchema(60),
  description: createSafeTextSchema(160),
  keywords: z.array(z.string().min(1).max(30)).max(10, "Max 10 keywords"),
  canonical: z.string().url(),
  ogImage: z.string().url().optional(),
  image_url: z.string().url().optional(), // For distribution integrations
});

// AI Signals for GEO/AIO optimization
export const AISignalsSchema = z.object({
  entities: z.array(createSafeTextSchema(500)).min(2).max(8), // e.g., ["AI Sales Agent", "Revenue Automation"]
  intent: z.enum(['transactional', 'informational', 'commercial', 'navigational']),
  targetAudience: createSafeTextSchema(100),
  geoTarget: z.array(z.string().min(2).max(50)).min(1).max(5), // ["USA", "UK", "Canada"]
  difficulty: z.enum(['low', 'medium', 'high']),
  opportunityScore: z.number().min(0).max(10),
});

// Internal Linking
export const InternalLinkSchema = z.object({
  anchor: createSafeTextSchema(50), // Anchor text
  url: z.string().startsWith('/'), // Internal URL only
  context: createSafeTextSchema(100).optional(), // Where to place it
});

// Chart Data for consistent visualization
export const ChartSchema = z.object({
  type: z.enum(['growth', 'comparison', 'timeline', 'bar', 'line']),
  title: createSafeTextSchema(50),
  data: z.array(z.record(z.string(), z.union([z.string(), z.number()]))),
  labels: z.array(z.string()).optional(),
});

// Before/After Comparison
export const BeforeAfterSchema = z.object({
  before: z.object({
    metric: createSafeTextSchema(30),
    value: createSafeTextSchema(20),
  }),
  after: z.object({
    metric: createSafeTextSchema(30),
    value: createSafeTextSchema(20),
  }),
  improvement: createSafeTextSchema(50), // e.g., "340% increase"
  timeframe: createSafeTextSchema(20).optional(), // e.g., "6 months"
});

// Hero Section Data
export const HeroDataSchema = z.object({
  h1: createSafeTextSchema(60),
  headline: createSafeTextSchema(120),
  subtext: createSafeDescriptionSchema(300),
  clientInfo: z.object({
    type: createSafeTextSchema(30), // e.g., "SaaS Company"
    industry: createSafeTextSchema(30), // e.g., "B2B Software"
    location: createSafeTextSchema(30), // e.g., "USA"
    size: createSafeTextSchema(20).optional(), // e.g., "50-200 employees"
  }),
  stats: z.array(z.object({
    label: createSafeTextSchema(30),
    value: createSafeTextSchema(20), // e.g., "340%"
  })).min(2).max(4),
});

// Overview Section
export const OverviewDataSchema = z.object({
  label: createSafeTextSchema(20).default("Overview"),
  title: createSafeTextSchema(80),
  client: createSafeTextSchema(50),
  results: z.array(createSafeTextSchema(100)).min(3).max(5),
  note: createSafeTextSchema(200).optional(),
});

// Problem Section
export const ProblemDataSchema = z.object({
  label: createSafeTextSchema(20).default("The Challenge"),
  title: createSafeTextSchema(80),
  description: createSafeDescriptionSchema(500),
  issues: z.array(createSafeTextSchema(150)).min(3).max(5),
  painPoints: z.array(createSafeTextSchema(100)).min(3).max(6),
  impact: createSafeTextSchema(200).optional(), // Business impact of the problem
});

// Solution Section
export const SolutionDataSchema = z.object({
  label: createSafeTextSchema(20).default("The Solution"),
  title: createSafeTextSchema(80),
  description: createSafeDescriptionSchema(600),
  components: z.array(z.object({
    name: createSafeTextSchema(40),
    description: createSafeTextSchema(150),
  })).min(2).max(5),
  approach: createSafeDescriptionSchema(400).optional(),
});

// Implementation Section
export const ImplementationDataSchema = z.object({
  label: createSafeTextSchema(20).default("Implementation"),
  title: createSafeTextSchema(80),
  phases: z.array(z.object({
    title: createSafeTextSchema(50),
    description: createSafeTextSchema(200),
    duration: createSafeTextSchema(20).optional(), // e.g., "Week 1-2"
  })).min(2).max(5),
  timeline: createSafeTextSchema(30), // e.g., "8 weeks total"
  keyMilestones: z.array(createSafeTextSchema(100)).min(2).max(4).optional(),
});

// Use Cases Section
export const UseCasesDataSchema = z.object({
  label: createSafeTextSchema(20).default("Use Cases"),
  title: createSafeTextSchema(80),
  useCases: z.array(z.object({
    scenario: createSafeTextSchema(60),
    benefit: createSafeTextSchema(150),
  })).min(2).max(4),
});

// Results Section
export const ResultsDataSchema = z.object({
  label: createSafeTextSchema(20).default("Results"),
  title: createSafeTextSchema(80),
  metrics: z.array(z.object({
    label: createSafeTextSchema(40),
    value: createSafeTextSchema(20),
    context: createSafeTextSchema(100).optional(),
  })).min(3).max(6),
  testimonial: z.object({
    quote: createSafeDescriptionSchema(400),
    author: createSafeTextSchema(50),
    role: createSafeTextSchema(50),
    company: createSafeTextSchema(50),
  }).optional(),
  keyAchievements: z.array(createSafeTextSchema(100)).min(2).max(4).optional(),
});

// Tech Stack Section
export const TechStackDataSchema = z.object({
  label: createSafeTextSchema(20).default("Technology Stack"),
  title: createSafeTextSchema(80),
  categories: z.array(z.object({
    name: createSafeTextSchema(30),
    tools: z.array(createSafeTextSchema(30)).min(1).max(5),
  })).min(2).max(4),
});

// Global Impact Section
export const GlobalDataSchema = z.object({
  label: createSafeTextSchema(20).default("Global Impact"),
  title: createSafeTextSchema(80),
  regions: z.array(z.object({
    name: createSafeTextSchema(30),
    metric: createSafeTextSchema(50),
  })).min(2).max(5),
  achievements: z.array(createSafeTextSchema(100)).min(2).max(4),
  scalability: createSafeDescriptionSchema(300).optional(),
});

// FAQ Section (AEO optimized)
export const FAQDataSchema = z.object({
  title: createSafeTextSchema(60),
  questions: z.array(z.object({
    q: createSafeTextSchema(150), // Question - optimized for PAA
    a: createSafeDescriptionSchema(500), // Direct answer
  })).min(3).max(8),
});

// Final CTA Section
export const FinalCTADataSchema = z.object({
  title: createSafeTextSchema(80),
  description: createSafeDescriptionSchema(300),
  buttonText: createSafeTextSchema(30),
  secondaryCTA: z.object({
    text: createSafeTextSchema(40),
    url: z.string().startsWith('/'),
  }).optional(),
});

// MAIN CASE STUDY SCHEMA
export const CaseStudySchema = z.object({
  id: z.number().int().positive(),
  slug: SlugSchema,
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  
  // SEO Layer
  seoMeta: SEOMetaSchema,
  
  // AI Signals for optimization
  aiSignals: AISignalsSchema,
  
  // Internal Linking Strategy
  internalLinks: z.array(InternalLinkSchema).min(1).max(5),
  
  // Visual Data (AI provides data, components render)
  charts: z.array(ChartSchema).max(3).optional(),
  beforeAfter: BeforeAfterSchema.optional(),
  
  // Content Sections (AI fills, system styles)
  heroData: HeroDataSchema,
  overviewData: OverviewDataSchema,
  problemData: ProblemDataSchema,
  solutionData: SolutionDataSchema,
  implementationData: ImplementationDataSchema,
  useCasesData: UseCasesDataSchema,
  resultsData: ResultsDataSchema,
  techStackData: TechStackDataSchema,
  globalData: GlobalDataSchema,
  faqData: FAQDataSchema,
  finalCtaData: FinalCTADataSchema,
  
  // Metadata
  createdAt: z.string().datetime().optional(),
  updatedAt: z.string().datetime().optional(),
  publishedAt: z.string().datetime().optional(),
  generatedBy: z.literal('ai').default('ai'),
  validationPassed: z.boolean().default(false),
  
  // Performance tracking
  performance: z.object({
    clicks: z.number().int().default(0),
    impressions: z.number().int().default(0),
    ctr: z.number().min(0).max(100).default(0),
    position: z.number().min(0).max(100).default(0),
    conversions: z.number().int().default(0),
    lastUpdated: z.string().datetime().optional(),
  }).optional(),
});

// Type export
export type CaseStudy = z.infer<typeof CaseStudySchema>;
export type SEOMeta = z.infer<typeof SEOMetaSchema>;
export type AISignals = z.infer<typeof AISignalsSchema>;
export type HeroData = z.infer<typeof HeroDataSchema>;
export type FAQItem = z.infer<typeof FAQDataSchema>['questions'][number];

/**
 * Validate AI-generated content
 * Returns validated data or throws error with details
 */
export function validateCaseStudy(data: unknown): CaseStudy {
  const result = CaseStudySchema.safeParse(data);
  
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      path: issue.path.map(String).join('.'),
      message: issue.message,
    }));
    
    throw new Error(
      `Case Study Validation Failed:\n${errors.map((err: { path: string; message: string }) => `  - ${err.path}: ${err.message}`).join('\n')}`
    );
  }
  
  return result.data;
}

/**
 * Quick validation check without throwing
 */
export function isValidCaseStudy(data: unknown): boolean {
  return CaseStudySchema.safeParse(data).success;
}

/**
 * Sanitize content - remove any HTML/styling that AI might have added
 */
export function sanitizeContent(text: string): string {
  return text
    .replace(/<[^>]*>/g, '') // Remove HTML tags
    .replace(/&nbsp;/g, ' ') // Replace HTML entities
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}
