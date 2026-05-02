/**
 * AI Growth Engine - Content Optimizer
 * 
 * Automatically fixes and optimizes AI-generated case study content
 * Ensures content fits design constraints, SEO requirements, and brand voice
 */

import OpenAI from 'openai';
import type { CaseStudy, CaseStudyContent, HeroData, OverviewData, ProblemData, SolutionData, ImplementationData, ResultsData, UseCasesData, TechStackData, GlobalData, FAQData } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// Content length constraints for design compatibility
export const CONTENT_CONSTRAINTS = {
  hero: {
    headline: { min: 20, max: 60, ideal: 45 },
    subtext: { min: 100, max: 200, ideal: 160 },
    statsCount: { min: 3, max: 3 },
  },
  overview: {
    background: { min: 150, max: 400, ideal: 280 },
    challengeSummary: { min: 100, max: 300, ideal: 200 },
    resultsSummary: { min: 100, max: 300, ideal: 200 },
  },
  problem: {
    title: { min: 20, max: 80, ideal: 50 },
    description: { min: 200, max: 600, ideal: 400 },
  },
  solution: {
    title: { min: 20, max: 80, ideal: 50 },
    description: { min: 200, max: 600, ideal: 400 },
  },
  results: {
    title: { min: 20, max: 80, ideal: 50 },
    description: { min: 150, max: 400, ideal: 280 },
    metricsCount: { min: 4, max: 6 },
  },
  useCases: {
    minCases: 3,
    maxCases: 6,
  },
  faq: {
    minItems: 5,
    maxItems: 7,
    questionMax: 100,
    answerMin: 50,
    answerMax: 300,
  },
  seo: {
    metaTitle: { min: 30, max: 60, ideal: 50 },
    metaDescription: { min: 120, max: 160, ideal: 155 },
    keywordCount: { min: 3, max: 7 },
  }
};

// Power words for headlines
const POWER_WORDS = [
  'How', 'Why', 'The', 'Building', 'Transforming', 'Revolutionizing',
  'Maximizing', 'Optimizing', 'Scaling', 'Accelerating', 'Streamlining',
  'AI-Powered', 'Intelligent', 'Automated', 'Enterprise', 'Next-Gen'
];

// Compelling stat templates
const STAT_TEMPLATES = [
  { value: '35-50%', label: 'Efficiency Increase' },
  { value: '2-3x', label: 'ROI Improvement' },
  { value: '40-60%', label: 'Cost Reduction' },
  { value: '60-80%', label: 'Time Savings' },
  { value: '25-40%', label: 'Revenue Growth' },
  { value: '50-70%', label: 'Error Reduction' },
  { value: '3-5x', label: 'Productivity Gain' },
  { value: '20-30%', label: 'Customer Retention' },
];

/**
 * Main optimizer function - processes entire case study
 */
export async function optimizeCaseStudy(caseStudy: CaseStudy): Promise<CaseStudy> {
  const optimized = { ...caseStudy };

  // Optimize each section
  optimized.heroData = await optimizeHero(optimized.heroData, optimized.seoMeta?.keywords || []);
  optimized.overviewData = optimizeOverview(optimized.overviewData);
  optimized.problemData = optimizeProblem(optimized.problemData);
  optimized.solutionData = optimizeSolution(optimized.solutionData);
  optimized.resultsData = optimizeResults(optimized.resultsData);
  optimized.useCasesData = optimizeUseCases(optimized.useCasesData);
  optimized.faqData = optimizeFAQ(optimized.faqData);
  
  // Optimize SEO metadata
  optimized.seoMeta = await optimizeSEO(optimized.seoMeta, optimized.heroData);

  return optimized;
}

/**
 * Optimize hero section for design constraints
 */
async function optimizeHero(hero: HeroData, keywords: string[]): Promise<HeroData> {
  const optimized = { ...hero };

  // Fix headline length
  if (optimized.headline.length > CONTENT_CONSTRAINTS.hero.headline.max) {
    optimized.headline = await shortenHeadline(optimized.headline);
  }
  if (optimized.headline.length < CONTENT_CONSTRAINTS.hero.headline.min) {
    optimized.headline = await expandHeadline(optimized.headline);
  }

  // Ensure headline starts with power word
  if (!POWER_WORDS.some(w => optimized.headline.startsWith(w))) {
    optimized.headline = `How ${optimized.headline}`;
  }

  // Fix subtext length and inject keyword
  optimized.subtext = optimizeSubtext(optimized.subtext, keywords[0]);

  // Ensure exactly 3 stats
  optimized.stats = ensureThreeStats(optimized.stats, optimized.headline);

  return optimized;
}

/**
 * Shorten headline using AI
 */
async function shortenHeadline(headline: string, maxLength: number = 60): Promise<string> {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a copywriting expert. Shorten headlines while preserving impact and meaning. Keep power words. Return ONLY the shortened headline.'
        },
        {
          role: 'user',
          content: `Shorten this headline to under ${maxLength} characters:\n"${headline}"\n\nReturn only the shortened headline, no quotes.`
        }
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    const shortened = completion.choices[0].message.content?.trim() || headline;
    return shortened.length <= maxLength ? shortened : headline.slice(0, maxLength - 3) + '...';
  } catch {
    return headline.slice(0, maxLength - 3) + '...';
  }
}

/**
 * Expand short headline
 */
async function expandHeadline(headline: string, minLength: number = 20): Promise<string> {
  if (headline.length >= minLength) return headline;
  
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a copywriting expert. Expand headlines to be more descriptive while keeping them compelling. Add context or benefits.'
        },
        {
          role: 'user',
          content: `Expand this headline to at least ${minLength} characters:\n"${headline}"\n\nReturn only the expanded headline, no quotes.`
        }
      ],
      temperature: 0.3,
      max_tokens: 100,
    });

    return completion.choices[0].message.content?.trim() || headline;
  } catch {
    return headline;
  }
}

/**
 * Optimize subtext for length and SEO
 */
function optimizeSubtext(subtext: string, primaryKeyword: string): string {
  let optimized = subtext;

  // Trim to max length
  if (optimized.length > CONTENT_CONSTRAINTS.hero.subtext.max) {
    // Find last sentence within limit
    const truncated = optimized.slice(0, CONTENT_CONSTRAINTS.hero.subtext.max);
    const lastPeriod = truncated.lastIndexOf('.');
    optimized = lastPeriod > 0 ? truncated.slice(0, lastPeriod + 1) : truncated + '...';
  }

  // Inject keyword if missing
  if (primaryKeyword && !optimized.toLowerCase().includes(primaryKeyword.toLowerCase())) {
    const sentences = optimized.split('. ');
    if (sentences.length > 0) {
      sentences[0] += ` leveraging ${primaryKeyword}`;
      optimized = sentences.join('. ');
    }
  }

  return optimized;
}

/**
 * Ensure exactly 3 compelling stats
 */
function ensureThreeStats(stats: any[], headline: string): any[] {
  const currentStats = [...stats];
  
  // Normalize existing stats
  const normalized = currentStats.slice(0, 3).map((stat, index) => ({
    value: stat?.value || STAT_TEMPLATES[index % STAT_TEMPLATES.length].value,
    label: stat?.label || STAT_TEMPLATES[index % STAT_TEMPLATES.length].label,
  }));

  // Fill remaining slots
  while (normalized.length < 3) {
    const template = STAT_TEMPLATES[normalized.length % STAT_TEMPLATES.length];
    normalized.push({ ...template });
  }

  return normalized.slice(0, 3);
}

/**
 * Optimize overview section
 */
function optimizeOverview(overview: OverviewData): OverviewData {
  return {
    ...overview,
    note: overview.note ? optimizeTextLength(overview.note, { min: 50, max: 200, ideal: 120 }) : undefined,
  };
}

/**
 * Optimize problem section
 */
function optimizeProblem(problem: ProblemData): ProblemData {
  return {
    ...problem,
    title: optimizeTextLength(problem.title, CONTENT_CONSTRAINTS.problem.title),
    description: optimizeTextLength(problem.description, CONTENT_CONSTRAINTS.problem.description),
  };
}

/**
 * Optimize solution section
 */
function optimizeSolution(solution: SolutionData): SolutionData {
  return {
    ...solution,
    title: optimizeTextLength(solution.title, CONTENT_CONSTRAINTS.solution.title),
    description: optimizeTextLength(solution.description, CONTENT_CONSTRAINTS.solution.description),
  };
}

/**
 * Optimize results section
 */
function optimizeResults(results: ResultsData): ResultsData {
  const optimized = {
    ...results,
    title: optimizeTextLength(results.title, CONTENT_CONSTRAINTS.results.title),
  };

  // Ensure metrics count
  if (!optimized.metrics || optimized.metrics.length < CONTENT_CONSTRAINTS.results.metricsCount.min) {
    const defaultMetrics = [
      { label: 'Efficiency', value: '45%', change: '+45%', icon: 'trending-up' },
      { label: 'Cost Savings', value: '$125K', change: 'Annual savings', icon: 'dollar-sign' },
      { label: 'Time Saved', value: '60hrs', change: 'Per week', icon: 'clock' },
      { label: 'ROI', value: '285%', change: 'First year', icon: 'bar-chart' },
    ];
    optimized.metrics = [...(optimized.metrics || []), ...defaultMetrics].slice(0, CONTENT_CONSTRAINTS.results.metricsCount.max);
  }

  return optimized;
}

/**
 * Optimize use cases section
 */
function optimizeUseCases(useCases: UseCasesData): UseCasesData {
  const useCasesList = useCases?.useCases || [];
  
  // Generate default use cases if needed
  const defaultUseCases = [
    { scenario: 'Enterprise Operations', benefit: 'Streamline complex workflows across departments' },
    { scenario: 'Customer Experience', benefit: 'Deliver personalized interactions at scale' },
    { scenario: 'Data Analytics', benefit: 'Transform raw data into actionable insights' },
  ];

  return {
    ...useCases,
    useCases: useCasesList.length >= CONTENT_CONSTRAINTS.useCases.minCases 
      ? useCasesList.slice(0, CONTENT_CONSTRAINTS.useCases.maxCases)
      : [...useCasesList, ...defaultUseCases].slice(0, CONTENT_CONSTRAINTS.useCases.maxCases),
  };
}

/**
 * Optimize FAQ section
 */
function optimizeFAQ(faq: FAQData): FAQData {
  const questions = faq?.questions || [];
  
  const defaultQuestions = [
    { q: 'How long does implementation typically take?', a: 'Most implementations are completed within 4-8 weeks, depending on complexity and existing infrastructure.' },
    { q: 'What kind of ROI can we expect?', a: 'Clients typically see ROI within 3-6 months, with average returns of 200-400% in the first year.' },
    { q: 'Is this solution scalable for enterprise?', a: 'Yes, the solution is built to scale from hundreds to millions of users with consistent performance.' },
    { q: 'What ongoing support is provided?', a: 'We provide 24/7 support, regular system updates, quarterly business reviews, and dedicated account management.' },
    { q: 'How does this integrate with existing systems?', a: 'Our solution offers robust APIs and pre-built connectors for major enterprise platforms and custom integrations.' },
  ];

  return {
    ...faq,
    questions: questions.length >= CONTENT_CONSTRAINTS.faq.minItems
      ? questions.slice(0, CONTENT_CONSTRAINTS.faq.maxItems)
      : [...questions, ...defaultQuestions].slice(0, CONTENT_CONSTRAINTS.faq.maxItems),
  };
}

/**
 * Optimize SEO metadata
 */
async function optimizeSEO(seo: any, hero: HeroData): Promise<any> {
  const optimized = { ...seo };

  // Fix meta title
  if (!optimized.title || optimized.title.length > CONTENT_CONSTRAINTS.seo.metaTitle.max) {
    optimized.title = hero.headline.slice(0, CONTENT_CONSTRAINTS.seo.metaTitle.max - 15) + ' | Exilence';
  }

  // Fix meta description
  if (!optimized.description || optimized.description.length > CONTENT_CONSTRAINTS.seo.metaDescription.max) {
    optimized.description = hero.subtext.slice(0, CONTENT_CONSTRAINTS.seo.metaDescription.max - 3) + '...';
  }

  // Ensure keywords
  if (!optimized.keywords || optimized.keywords.length < CONTENT_CONSTRAINTS.seo.keywordCount.min) {
    optimized.keywords = [
      'AI automation',
      'enterprise solutions',
      'digital transformation',
      'business intelligence',
      'workflow automation',
    ];
  }

  return optimized;
}

/**
 * Generic text length optimizer
 */
function optimizeTextLength(text: string, constraints: { min: number; max: number; ideal: number }): string {
  if (!text) return '';
  
  if (text.length > constraints.max) {
    // Find last sentence within limit
    const truncated = text.slice(0, constraints.max);
    const lastPeriod = truncated.lastIndexOf('.');
    return lastPeriod > constraints.min ? truncated.slice(0, lastPeriod + 1) : truncated + '...';
  }
  
  return text;
}

/**
 * Validate content against all constraints
 */
export function validateContentConstraints(caseStudy: CaseStudy): { valid: boolean; issues: string[] } {
  const issues: string[] = [];

  // Hero checks
  if (caseStudy.heroData.headline.length > CONTENT_CONSTRAINTS.hero.headline.max) {
    issues.push(`Hero headline too long: ${caseStudy.heroData.headline.length} chars (max ${CONTENT_CONSTRAINTS.hero.headline.max})`);
  }
  if (caseStudy.heroData.stats.length !== 3) {
    issues.push(`Hero must have exactly 3 stats, has ${caseStudy.heroData.stats.length}`);
  }

  // Results checks
  const metricsCount = caseStudy.resultsData?.metrics?.length || 0;
  if (metricsCount < CONTENT_CONSTRAINTS.results.metricsCount.min) {
    issues.push(`Results needs at least ${CONTENT_CONSTRAINTS.results.metricsCount.min} metrics, has ${metricsCount}`);
  }

  // FAQ checks
  const faqCount = caseStudy.faqData?.questions?.length || 0;
  if (faqCount < CONTENT_CONSTRAINTS.faq.minItems) {
    issues.push(`FAQ needs at least ${CONTENT_CONSTRAINTS.faq.minItems} items, has ${faqCount}`);
  }

  return { valid: issues.length === 0, issues };
}

/**
 * Generate content quality score
 */
export function calculateContentScore(caseStudy: CaseStudy): number {
  let score = 100;
  const { issues } = validateContentConstraints(caseStudy);
  
  // Deduct for each constraint violation
  score -= issues.length * 10;

  // Bonus for optimal lengths
  const hero = caseStudy.heroData;
  if (hero.headline.length >= 40 && hero.headline.length <= 55) score += 5;
  if (hero.subtext.length >= 150 && hero.subtext.length <= 180) score += 5;

  return Math.max(0, Math.min(100, score));
}
