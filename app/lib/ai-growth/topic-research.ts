/**
 * Advanced Topic Research System
 * 
 * Integrates with search trends, competitor analysis, and industry news
 * to identify high-value content opportunities.
 */

import OpenAI from 'openai';
import { TopicOpportunity } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// Mock data for development - replace with actual API integrations
const MOCK_TRENDING_DATA = {
  keywords: [
    { term: 'AI automation ROI', volume: 5400, growth: 145, competition: 'medium' },
    { term: 'enterprise workflow automation', volume: 3200, growth: 89, competition: 'medium' },
    { term: 'business process automation case studies', volume: 1800, growth: 67, competition: 'low' },
    { term: 'AI integration services', volume: 2900, growth: 203, competition: 'high' },
    { term: 'intelligent automation platform', volume: 2100, growth: 156, competition: 'medium' },
    { term: 'digital transformation consulting', volume: 4400, growth: 45, competition: 'high' },
    { term: 'cloud migration case study', volume: 1600, growth: 78, competition: 'low' },
    { term: 'zero trust security implementation', volume: 3800, growth: 234, competition: 'medium' },
    { term: 'API-first architecture', volume: 1200, growth: 112, competition: 'low' },
    { term: 'real-time analytics platform', volume: 2100, growth: 89, competition: 'medium' }
  ],
  industryNews: [
    { title: 'Enterprises Accelerating AI Adoption in 2024', category: 'ai-automation', relevance: 95 },
    { title: 'Security Concerns Drive Zero Trust Architecture Demand', category: 'security', relevance: 88 },
    { title: 'Cloud Migration ROI Exceeds Projections', category: 'cloud-migration', relevance: 82 },
    { title: 'Legacy System Modernization Critical Priority', category: 'modernization', relevance: 79 },
    { title: 'Compliance Automation Reducing Costs by 40%', category: 'compliance', relevance: 91 }
  ]
};

/**
 * Research topics from Google Trends data
 * In production, this would use the Google Trends API
 */
export async function researchFromSearchTrends(
  seedKeywords: string[] = ['AI automation', 'workflow optimization', 'enterprise SaaS']
): Promise<Partial<TopicOpportunity>[]> {
  try {
    // In production: const trendsData = await fetchGoogleTrendsData(seedKeywords);
    const trendsData = MOCK_TRENDING_DATA.keywords.filter(
      k => seedKeywords.some(sk => k.term.toLowerCase().includes(sk.toLowerCase()) || 
           k.term.toLowerCase().includes(sk.split(' ')[0].toLowerCase()))
    );

    const opportunities = trendsData.map(keyword => ({
      topic: formatTopicFromKeyword(keyword.term),
      search_volume: keyword.volume,
      opportunityScore: calculateTrendScore(keyword.volume, keyword.growth, keyword.competition),
      category: categorizeKeyword(keyword.term),
      difficulty: mapCompetitionToDifficulty(keyword.competition),
      keywords: [keyword.term],
      trending: true,
      trend_growth: keyword.growth,
      source: 'search-trends'
    }));

    return opportunities;
  } catch (error) {
    console.error('Search trends research error:', error);
    return [];
  }
}

/**
 * Analyze competitor content to identify gaps
 */
export async function analyzeCompetitorContent(
  competitorDomains: string[] = ['competitor1.com', 'competitor2.com']
): Promise<Partial<TopicOpportunity>[]> {
  try {
    const prompt = `
Analyze these competitor domains for content gaps: ${competitorDomains.join(', ')}

For each competitor, identify:
1. Topics they rank for that we could outrank with better content
2. Content angles they're missing
3. Case study formats they haven't tried

Return 3-5 content opportunities with:
- topic: Specific topic name
- category: Category classification
- competitor_gap: Which competitor has weak coverage
- our_advantage: Why we can outrank them
- estimated_traffic: Monthly traffic potential
- priority: high/medium/low
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a competitive SEO analyst specializing in B2B SaaS.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) return [];

    const result = JSON.parse(content);
    
    return (result.opportunities || []).map((opp: Record<string, unknown>) => ({
      topic: opp.topic || opp.title,
      category: opp.category || 'general',
      search_volume: opp.estimated_traffic || 500,
      opportunityScore: opp.priority === 'high' ? 85 : opp.priority === 'medium' ? 65 : 45,
      difficulty: 50,
      keywords: [opp.topic],
      competitor_gap: opp.competitor_gap,
      our_advantage: opp.our_advantage,
      source: 'competitor-analysis'
    }));

  } catch (error) {
    console.error('Competitor analysis error:', error);
    return [];
  }
}

/**
 * Research from industry news and publications
 */
export async function researchFromIndustryNews(
  industries: string[] = ['saas', 'ai', 'enterprise-software']
): Promise<Partial<TopicOpportunity>[]> {
  try {
    // In production: fetch from NewsAPI, TechCrunch, etc.
    const newsData = MOCK_TRENDING_DATA.industryNews.filter(
      n => industries.some(ind => n.category.includes(ind) || n.title.toLowerCase().includes(ind))
    );

    const opportunities = await Promise.all(
      newsData.map(async (news) => {
        // Generate case study angle from news
        const angle = await generateCaseStudyAngle(news.title, news.category);
        
        return {
          topic: angle.title,
          category: news.category,
          search_volume: estimateSearchVolume(news.relevance),
          opportunityScore: news.relevance,
          difficulty: 45,
          keywords: extractKeywords(news.title),
          news_source: news.title,
          trending: true,
          timeliness: 'high',
          source: 'industry-news'
        };
      })
    );

    return opportunities;
  } catch (error) {
    console.error('Industry news research error:', error);
    return [];
  }
}

/**
 * Advanced opportunity scoring algorithm
 * Considers multiple weighted factors
 */
export function calculateOpportunityScoreAdvanced(
  topic: Partial<TopicOpportunity> & { 
    search_volume?: number; 
    trend_growth?: number; 
    competitor_gap?: string;
    timeliness?: string;
    relevance?: number;
  }
): number {
  const weights = {
    searchVolume: 0.25,
    difficulty: 0.20,
    trendGrowth: 0.20,
    businessValue: 0.20,
    timeliness: 0.15
  };

  // Search volume score (0-100, logarithmic scale)
  const searchVolume = topic.search_volume || 0;
  const volumeScore = Math.min(100, Math.log10(searchVolume + 1) * 25);

  // Difficulty score (lower is better, invert)
  const difficulty = typeof topic.difficulty === 'number' ? topic.difficulty : 50;
  const difficultyScore = Math.max(0, 100 - difficulty);

  // Trend growth score
  const trendGrowth = topic.trend_growth || 0;
  const growthScore = Math.min(100, trendGrowth);

  // Business value score by category
  const businessValueScores: Record<string, number> = {
    'ai-automation': 95,
    'security': 90,
    'compliance': 88,
    'cloud-migration': 85,
    'modernization': 80,
    'performance': 75,
    'general': 50
  };
  const businessValue = businessValueScores[topic.category || ''] || 50;

  // Timeliness score
  const timelinessScores: Record<string, number> = {
    'high': 100,
    'medium': 70,
    'low': 40
  };
  const timelinessScore = timelinessScores[topic.timeliness || ''] || 50;

  // Weighted calculation
  const score = (
    volumeScore * weights.searchVolume +
    difficultyScore * weights.difficulty +
    growthScore * weights.trendGrowth +
    businessValue * weights.businessValue +
    timelinessScore * weights.timeliness
  );

  return Math.round(score);
}

/**
 * Keyword gap analysis between our content and competitors
 */
export async function performKeywordGapAnalysis(
  ourKeywords: string[],
  competitorKeywords: string[]
): Promise<{
  gaps: string[];
  opportunities: Partial<TopicOpportunity>[];
  overlap: string[];
  uniqueToUs: string[];
}> {
  // Find keywords competitors rank for that we don't
  const gaps = competitorKeywords.filter(kw => !ourKeywords.some(okw => 
    okw.toLowerCase().includes(kw.toLowerCase()) || 
    kw.toLowerCase().includes(okw.toLowerCase())
  ));

  // Calculate opportunity for each gap
  const opportunities = gaps.slice(0, 10).map(keyword => ({
    topic: formatTopicFromKeyword(keyword),
    keywords: [keyword],
    search_volume: estimateSearchVolumeForKeyword(keyword),
    opportunityScore: 70, // High potential since it's a gap
    difficulty: 50,
    category: categorizeKeyword(keyword),
    gap_type: 'competitor-has-we-dont'
  }));

  // Find overlap (we both rank for these)
  const overlap = ourKeywords.filter(okw => 
    competitorKeywords.some(ckw => 
      ckw.toLowerCase().includes(okw.toLowerCase()) || 
      okw.toLowerCase().includes(ckw.toLowerCase())
    )
  );

  // Find unique keywords we have
  const uniqueToUs = ourKeywords.filter(okw => 
    !competitorKeywords.some(ckw => 
      ckw.toLowerCase().includes(okw.toLowerCase()) || 
      okw.toLowerCase().includes(ckw.toLowerCase())
    )
  );

  return { gaps, opportunities, overlap, uniqueToUs };
}

/**
 * Detect trending topics across multiple sources
 */
export async function detectTrendingTopics(
  sources: ('search' | 'social' | 'news' | 'forums')[] = ['search', 'news']
): Promise<Partial<TopicOpportunity>[]> {
  const allTrending: Partial<TopicOpportunity>[] = [];

  if (sources.includes('search')) {
    const searchTrends = await researchFromSearchTrends();
    allTrending.push(...searchTrends);
  }

  if (sources.includes('news')) {
    const newsTrends = await researchFromIndustryNews();
    allTrending.push(...newsTrends);
  }

  // Score and rank all trending topics
  const scored = allTrending.map(topic => ({
    ...topic,
    opportunityScore: calculateOpportunityScoreAdvanced(topic)
  }));

  // Sort by score and remove duplicates
  const unique = removeDuplicateTopics(scored);
  
  return unique.sort((a, b) => (b.opportunityScore || 0) - (a.opportunityScore || 0));
}

// Helper functions
function formatTopicFromKeyword(keyword: string): string {
  return keyword
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function categorizeKeyword(keyword: string): string {
  const categories: Record<string, string> = {
    'ai': 'ai-automation',
    'automation': 'ai-automation',
    'workflow': 'ai-automation',
    'security': 'security',
    'cloud': 'cloud-migration',
    'migration': 'cloud-migration',
    'compliance': 'compliance',
    'api': 'modernization',
    'analytics': 'performance'
  };

  const lower = keyword.toLowerCase();
  for (const [key, category] of Object.entries(categories)) {
    if (lower.includes(key)) return category;
  }
  return 'general';
}

function mapCompetitionToDifficulty(competition: string): number {
  const map: Record<string, number> = {
    'low': 30,
    'medium': 50,
    'high': 75
  };
  return map[competition] || 50;
}

function calculateTrendScore(volume: number, growth: number, competition: string): number {
  const competitionMultiplier = competition === 'low' ? 1.2 : competition === 'medium' ? 1.0 : 0.8;
  const growthBonus = growth > 100 ? 20 : growth > 50 ? 10 : 0;
  return Math.round((volume / 100) * competitionMultiplier + growthBonus);
}

function estimateSearchVolume(relevance: number): number {
  // Higher relevance = higher estimated search volume
  return Math.round((relevance / 100) * 5000 + 500);
}

function estimateSearchVolumeForKeyword(keyword: string): number {
  // Simulate search volume estimation
  const baseVolume = 1000;
  const lengthFactor = Math.max(0.5, 1 - (keyword.length / 100));
  return Math.round(baseVolume * lengthFactor);
}

async function generateCaseStudyAngle(newsTitle: string, category: string): Promise<{ title: string; angle: string }> {
  const angles: Record<string, string[]> = {
    'ai-automation': [
      'How AI Automation Delivered X% ROI for Enterprise',
      'The Complete Guide to Enterprise AI Implementation',
      'From Manual to Automated: A Digital Transformation Story'
    ],
    'security': [
      'Zero Trust Security Implementation: A Case Study',
      'How We Reduced Security Incidents by X%',
      'Enterprise Security Modernization Journey'
    ],
    'cloud-migration': [
      'Cloud Migration Success: Cost Savings and Performance Gains',
      'The 6-Month Cloud Transformation Case Study',
      'From On-Premise to Cloud: Complete Migration Guide'
    ],
    'compliance': [
      'Compliance Automation: Reducing Audit Time by X%',
      'How We Achieved SOC 2 Compliance in Record Time',
      'GDPR Compliance Through Automation: Case Study'
    ],
    'general': [
      'Digital Transformation Success Story',
      'Enterprise Modernization Case Study',
      'Technology Implementation ROI Analysis'
    ]
  };

  const options = angles[category] || angles.general;
  const title = options[Math.floor(Math.random() * options.length)];
  
  return { title, angle: category };
}

function extractKeywords(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(' ')
    .filter(word => word.length > 3)
    .slice(0, 5);
}

function removeDuplicateTopics(topics: Partial<TopicOpportunity>[]): Partial<TopicOpportunity>[] {
  const seen = new Set<string>();
  return topics.filter(topic => {
    const key = topic.topic?.toLowerCase().replace(/\s+/g, '-');
    if (seen.has(key || '')) return false;
    seen.add(key || '');
    return true;
  });
}
