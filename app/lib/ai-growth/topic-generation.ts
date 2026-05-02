/**
 * Topic Generation System
 * 
 * This module handles automated topic research, opportunity scoring,
 * and trending topic detection for the AI Growth Engine.
 */

import OpenAI from 'openai';
import { TopicOpportunity } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

/**
 * Research trending topics in SaaS and technology
 */
export async function researchTrendingTopics(industry: string = 'saas'): Promise<TopicOpportunity[]> {
  try {
    const prompt = `
Research current trending topics in ${industry} that would make compelling case studies.
Focus on:
1. Emerging technologies and their business applications
2. Common pain points with high search intent
3. Transformation stories (digital transformation, AI adoption, etc.)
4. ROI-focused topics with measurable outcomes

Return exactly 5 topic ideas with the following structure:
- topic: The topic title/name
- category: Category (ai-automation, cloud-migration, security, performance, etc.)
- opportunity_score: 1-100 based on search potential and business value
- search_volume_estimate: Estimated monthly searches (be realistic: 100-10000)
- difficulty: SEO difficulty 1-100
- ai_suggested_keywords: Array of 5-7 relevant keywords
- why_trending: Brief explanation of why this topic is trending now
- target_audience: Primary audience for this topic
- content_angle: Unique angle for a case study on this topic
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a market research expert specializing in B2B SaaS content strategy.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) return [];

    const result = JSON.parse(content);
    
    if (!result.topics || !Array.isArray(result.topics)) {
      return [];
    }

    return result.topics.map((t: Record<string, unknown>) => ({
      topic: t.topic || t.name || 'Untitled Topic',
      category: t.category || 'general',
      opportunity_score: t.opportunity_score || 50,
      search_volume: t.search_volume_estimate || t.search_volume || 500,
      difficulty: t.difficulty || 50,
      ai_suggested_keywords: t.ai_suggested_keywords || [],
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })) as TopicOpportunity[];

  } catch (error) {
    console.error('Topic research error:', error);
    return [];
  }
}

/**
 * Analyze competitor content gaps
 */
export async function analyzeContentGaps(
  competitorUrls: string[],
  ourTopics: string[]
): Promise<TopicOpportunity[]> {
  try {
    const prompt = `
Analyze these competitor URLs and our existing topics to identify content gaps.

Competitor content focus: ${competitorUrls.join(', ')}
Our existing topics: ${ourTopics.join(', ')}

Identify 3-5 topic opportunities that:
1. Competitors are ranking for but we haven't covered
2. Have clear business value for case studies
3. We can realistically outrank with quality content

Return topics with:
- topic: Topic name
- category: Category
- opportunity_score: 1-100
- search_volume: Monthly search estimate
- difficulty: SEO difficulty
- competitor_gap: Which competitor covers this
- our_advantage: Why we can outrank them
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a competitive content strategist.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) return [];

    const result = JSON.parse(content);
    
    if (!result.topics || !Array.isArray(result.topics)) {
      return [];
    }

    return result.topics.map((t: Record<string, unknown>) => ({
      topic: t.topic || 'Untitled Topic',
      category: t.category || 'competitive-gap',
      opportunity_score: t.opportunity_score || 60,
      search_volume: t.search_volume || 500,
      difficulty: t.difficulty || 50,
      ai_suggested_keywords: t.ai_suggested_keywords || [],
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    })) as TopicOpportunity[];

  } catch (error) {
    console.error('Content gap analysis error:', error);
    return [];
  }
}

/**
 * Calculate opportunity score based on multiple factors
 */
export function calculateOpportunityScore(topic: Partial<TopicOpportunity>): number {
  const searchVolume = topic.search_volume || 0;
  const difficulty = topic.difficulty || 50;
  
  // Higher search volume is better (normalize to 0-40 points)
  const volumeScore = Math.min(searchVolume / 250, 40);
  
  // Lower difficulty is better (normalize to 0-40 points)
  const difficultyNum = typeof difficulty === 'number' ? difficulty : 50;
  const difficultyScore = Math.max(0, 40 - (difficultyNum / 2.5));
  
  // Category bonus (business-critical topics get bonus)
  const categoryBonus = ['ai-automation', 'security', 'compliance'].includes(topic.category || '') 
    ? 15 
    : 10;
  
  // Trending bonus (if marked as trending)
  const trendingBonus = 5;
  
  return Math.round(volumeScore + difficultyScore + categoryBonus + trendingBonus);
}

/**
 * Prioritize topics by opportunity score and business alignment
 */
export function prioritizeTopics(topics: TopicOpportunity[]): TopicOpportunity[] {
  return topics
    .map(topic => ({
      ...topic,
      opportunity_score: calculateOpportunityScore(topic)
    }))
    .sort((a, b) => b.opportunity_score - a.opportunity_score);
}

/**
 * Generate topic variations for A/B testing content angles
 */
export async function generateTopicVariations(
  baseTopic: string
): Promise<{ angle: string; title: string; target_audience: string }[]> {
  try {
    const prompt = `
Given this base topic: "${baseTopic}"

Generate 3 different content angles for a case study:
1. Technical angle - focused on implementation details and tech stack
2. Business angle - focused on ROI, efficiency gains, and business outcomes
3. Human angle - focused on team transformation, user experience, and people impact

Return as JSON array with:
- angle: The angle name (technical/business/human)
- title: A compelling case study title for this angle
- target_audience: Who this angle would resonate with most
`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a content marketing strategist.' },
        { role: 'user', content: prompt }
      ],
      response_format: { type: 'json_object' }
    });

    const content = completion.choices[0].message.content;
    if (!content) return [];

    const result = JSON.parse(content);
    return result.variations || [];

  } catch (error) {
    console.error('Topic variation error:', error);
    return [];
  }
}

/**
 * Extract trending keywords from industry news (simulated)
 * In production, this would connect to news APIs, Reddit, Twitter trends, etc.
 */
export async function extractTrendingKeywords(): Promise<string[]> {
  // Simulated trending keywords
  // In production, this would:
  // 1. Scrape tech news sites
  // 2. Monitor Reddit r/SaaS, r/startups
  // 3. Track Twitter/X trending topics
  // 4. Analyze Google Trends API
  
  const trendingKeywords = [
    'AI automation ROI',
    'cloud migration case study',
    'zero trust security',
    'API-first architecture',
    'real-time analytics',
    'compliance automation',
    'DevOps transformation',
    'microservices migration'
  ];
  
  return trendingKeywords;
}

/**
 * Batch research and score multiple topics
 */
export async function batchResearchAndScore(seedTopics: string[]): Promise<TopicOpportunity[]> {
  const opportunities: TopicOpportunity[] = [];
  
  for (const topic of seedTopics) {
    // Generate variations
    const variations = await generateTopicVariations(topic);
    
    // Take the best variation (highest business potential)
    const bestVariation = variations.find(v => v.angle === 'business') || variations[0];
    
    if (bestVariation) {
      opportunities.push({
        topic: bestVariation.title,
        category: 'ai-automation', // Would be determined by classification
        opportunityScore: 0, // Will be calculated
        search_volume: 1000, // Would come from keyword research API
        difficulty: 45,
        ai_suggested_keywords: [topic, bestVariation.angle],
        status: 'pending',
        keywords: [],
        intent: 'informational',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      } as TopicOpportunity);
    }
  }
  
  // Score and prioritize
  return prioritizeTopics(opportunities);
}
