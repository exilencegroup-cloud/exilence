/**
 * AI GROWTH ENGINE - TYPE DEFINITIONS
 * 
 * Shared types for the AI Growth Engine system
 */

import { z } from 'zod';
import { 
  CaseStudySchema, 
  SEOMetaSchema, 
  AISignalsSchema,
  HeroDataSchema,
  OverviewDataSchema,
  ProblemDataSchema,
  SolutionDataSchema,
  ImplementationDataSchema,
  UseCasesDataSchema,
  ResultsDataSchema,
  TechStackDataSchema,
  GlobalDataSchema,
  FAQDataSchema,
  FinalCTADataSchema,
  InternalLinkSchema,
  ChartSchema,
  BeforeAfterSchema
} from './schema';

// Export all schema types
export type CaseStudy = z.infer<typeof CaseStudySchema>;
export type SEOMeta = z.infer<typeof SEOMetaSchema>;
export type AISignals = z.infer<typeof AISignalsSchema>;
export type HeroData = z.infer<typeof HeroDataSchema>;
export type OverviewData = z.infer<typeof OverviewDataSchema>;
export type ProblemData = z.infer<typeof ProblemDataSchema>;
export type SolutionData = z.infer<typeof SolutionDataSchema>;
export type ImplementationData = z.infer<typeof ImplementationDataSchema>;
export type UseCasesData = z.infer<typeof UseCasesDataSchema>;
export type ResultsData = z.infer<typeof ResultsDataSchema>;
export type TechStackData = z.infer<typeof TechStackDataSchema>;
export type GlobalData = z.infer<typeof GlobalDataSchema>;
export type FAQData = z.infer<typeof FAQDataSchema>;
export type FinalCTAData = z.infer<typeof FinalCTADataSchema>;
export type InternalLink = z.infer<typeof InternalLinkSchema>;
export type Chart = z.infer<typeof ChartSchema>;
export type BeforeAfter = z.infer<typeof BeforeAfterSchema>;

// Database record types (from Supabase)
export interface DatabaseCaseStudy extends Record<string, unknown> {
  id: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  seo_meta: SEOMeta;
  ai_signals: AISignals;
  content: CaseStudy['heroData'] & CaseStudy['overviewData'] & CaseStudy['problemData'] & 
           CaseStudy['solutionData'] & CaseStudy['implementationData'] & 
           CaseStudy['useCasesData'] & CaseStudy['resultsData'] & 
           CaseStudy['techStackData'] & CaseStudy['globalData'] & 
           CaseStudy['faqData'] & CaseStudy['finalCtaData'];
  internal_links: InternalLink[];
  charts?: Chart[];
  before_after?: BeforeAfter;
  topic_id?: string;
  validation_passed: boolean;
  validation_errors: string[];
  generated_by: string;
  created_at: string;
  updated_at: string;
  published_at?: string;
  performance?: {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
    conversions: number;
    lastUpdated?: string;
  };
}

// Topic types
export interface TopicOpportunity {
  id?: string;
  topic: string;
  intent: 'transactional' | 'informational' | 'commercial' | 'navigational';
  difficulty: 'low' | 'medium' | 'high' | number;
  opportunityScore: number;
  search_volume?: number;
  category?: string;
  keywords: string[];
  questions?: string[];
  competitors?: string[];
  ai_suggested_keywords?: string[];
  status: 'pending' | 'selected' | 'rejected' | 'completed' | 'approved' | 'used';
  selectedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  created_at?: string;
  updated_at?: string;
}

// AI Generation Request
export interface GenerationRequest extends Record<string, unknown> {
  topic: string;
  targetAudience?: string;
  geoTarget?: string[];
  intent?: string;
  keywords?: string[];
}

// AI Generation Response
export interface GenerationResponse {
  success: boolean;
  data?: CaseStudy;
  error?: string;
  validationErrors?: z.ZodError;
  rawOutput?: string;
  metadata?: {
    score?: number;
    warnings?: string[];
    suggestions?: string[];
    designHints?: any;
  };
}

// Validation Result
export interface ValidationResult {
  valid: boolean;
  passed?: boolean;
  schemaValid?: boolean;
  contentSafe?: boolean;
  seoOptimized?: boolean;
  data?: CaseStudy;
  errors?: string[];
  warnings?: string[];
  suggestions?: string[];
  zodError?: z.ZodError;
}

// Performance Metrics
export interface PerformanceMetrics {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  conversions: number;
  lastUpdated?: string;
}

// Learning Insight
export interface LearningInsight {
  id?: string;
  category: string;
  insight: string;
  confidence: number;
  generated_from: string;
  context: Record<string, unknown>;
  applied: boolean;
  created_at?: string;
  applied_to?: string[];
}

// Learning Data
export interface LearningData {
  id?: string;
  analysisPeriod: string;
  analysisDate: string;
  topPerformers: Array<{
    slug: string;
    topic: string;
    metrics: PerformanceMetrics;
    reasons: string[];
  }>;
  underperformers: Array<{
    slug: string;
    topic: string;
    metrics: PerformanceMetrics;
    issues: string[];
  }>;
  insights: string[];
  recommendations: string[];
  promptUpdates?: Record<string, string>;
  applied: boolean;
  appliedAt?: string;
}

// Workflow Log
export interface WorkflowLog {
  id?: string;
  workflowName?: string;
  workflow_type?: string; // Alias for workflowName for API compatibility
  executionId?: string;
  status: 'running' | 'success' | 'failed' | 'retry';
  inputData?: Record<string, unknown>;
  outputData?: Record<string, unknown>;
  errorMessage?: string;
  case_study_id?: string;
  topic_id?: string;
  details?: Record<string, unknown>;
  metadata?: Record<string, unknown>; // Alias for details
  errorStack?: string;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
}

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Content Status
export type ContentStatus = 'draft' | 'published' | 'archived';

// SEO Intent
export type SEOIntent = 'transactional' | 'informational' | 'commercial' | 'navigational';

// Difficulty Level
export type DifficultyLevel = 'low' | 'medium' | 'high';

// Entity Definition
export interface Entity {
  name: string;
  type: string;
  description?: string;
  related?: string[];
}

// Internal Link Strategy
export interface LinkStrategy {
  anchor: string;
  url: string;
  context: string;
  priority: number;
}

// Chart Data
export interface ChartData {
  type: 'growth' | 'comparison' | 'timeline' | 'bar' | 'line';
  title: string;
  data: Array<Record<string, string | number>>;
  labels?: string[];
}

// Section Data Helper
export interface SectionData {
  hero: HeroData;
  overview: OverviewData;
  problem: ProblemData;
  solution: SolutionData;
  implementation: ImplementationData;
  useCases: UseCasesData;
  results: ResultsData;
  techStack: TechStackData;
  global: GlobalData;
  faq: FAQData;
  finalCTA: FinalCTAData;
}

// CaseStudyContent combines all content sections
export type CaseStudyContent = HeroData & OverviewData & ProblemData & SolutionData & ImplementationData & UseCasesData & ResultsData & TechStackData & GlobalData & FAQData & FinalCTAData;
