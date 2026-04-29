/**
 * Backend Lead Scoring Logic
 * Calculates lead score (1-10) based on company revenue, industry, urgency, and company size
 */

export interface LeadScoringInput {
  revenue?: string;
  industry?: string;
  company?: string;
  conversation?: any[];
}

export function calculateLeadScore(input: LeadScoringInput): number {
  let score = 0;

  // Company Revenue (0-4 points)
  if (input.revenue) {
    const revenue = input.revenue.toLowerCase();
    if (revenue.includes('$10m') || revenue.includes('$5m') || revenue.includes('$10 m')) {
      score += 4;
    } else if (revenue.includes('$1m') || revenue.includes('$1 m')) {
      score += 3;
    } else if (revenue.includes('$500k') || revenue.includes('$500 k')) {
      score += 2;
    } else if (revenue.includes('$100k') || revenue.includes('$100 k')) {
      score += 1;
    } else {
      score += 1; // Minimum for having revenue info
    }
  }

  // Industry (0-3 points)
  const highMarginIndustries = ['Finance', 'Healthcare', 'Technology', 'E-commerce', 'SaaS', 'Fintech', 'AI', 'Software'];
  const mediumMarginIndustries = ['Retail', 'Manufacturing', 'Education', 'Real Estate', 'Logistics'];
  
  if (input.industry) {
    const industry = input.industry.toLowerCase();
    if (highMarginIndustries.some(i => industry.includes(i.toLowerCase()))) {
      score += 3;
    } else if (mediumMarginIndustries.some(i => industry.includes(i.toLowerCase()))) {
      score += 2;
    } else {
      score += 1;
    }
  }

  // Urgency indicators from conversation (0-2 points)
  if (input.conversation && input.conversation.length > 0) {
    const urgencyKeywords = ['urgent', 'asap', 'immediately', 'need now', 'deadline', 'priority', 'critical', 'as soon as possible'];
    const conversationText = JSON.stringify(input.conversation).toLowerCase();
    
    const urgencyCount = urgencyKeywords.filter(keyword => conversationText.includes(keyword)).length;
    if (urgencyCount >= 2) {
      score += 2;
    } else if (urgencyCount === 1) {
      score += 1;
    }
  }

  // Company size (0-1 point) - based on company name length as proxy
  if (input.company && input.company.length > 10) {
    score += 1; // Longer company name likely indicates established business
  }

  // Ensure score is between 1 and 10
  return Math.max(1, Math.min(score, 10));
}

/**
 * Get lead quality category based on score
 */
export function getLeadQualityCategory(score: number): string {
  if (score >= 8) return 'high';
  if (score >= 5) return 'medium';
  return 'low';
}

/**
 * Get email sequence recommendation based on score
 */
export function getEmailSequenceRecommendation(score: number): string {
  if (score >= 8) return 'High-Value Lead Sequence';
  if (score >= 5) return 'Medium-Value Lead Sequence';
  return 'Low-Value Lead Sequence';
}
