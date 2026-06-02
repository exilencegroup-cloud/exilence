import type { BusinessOpportunity } from './businessOpportunityAgent';

export type BusinessOpportunityQualityFailure =
  | 'missing_public_source_proof'
  | 'insufficient_detected_gaps'
  | 'insufficient_solution_opportunities'
  | 'insufficient_benefits'
  | 'email_body_missing_company_name'
  | 'email_body_missing_recommended_service'
  | 'business_specificity_too_low'
  | 'benefit_clarity_too_low'
  | 'service_match_too_low'
  | 'cta_fit_too_low'
  | 'spam_risk_too_high'
  | 'generic_outreach_body'
  | 'placeholder_outreach_body';

export interface BusinessOpportunitySendQuality {
  send_ready: boolean;
  score: number;
  failures: BusinessOpportunityQualityFailure[];
  business_specificity_score: number;
  benefit_clarity_score: number;
  service_match_score: number;
  cta_fit_score: number;
  spam_risk_score: number;
  benefits_count: number;
  detected_gaps_count: number;
  solution_opportunities_count: number;
}

const GENERIC_BODY_PATTERNS = [
  /\bwe can help with ai automation\b/i,
  /\bwe help businesses with ai\b/i,
  /\blet'?s discuss how ai can help\b/i,
  /\btransform your business with ai\b/i,
];

const SPAM_RISK_PATTERNS = [
  /\bguaranteed\b/i,
  /\bfree money\b/i,
  /\bact now\b/i,
  /\blimited time\b/i,
  /\bno obligation\b/i,
  /\b100%\b/i,
  /\bmake \$?\d+/i,
  /!!!+/,
];

export function evaluateBusinessOpportunitySendQuality(
  opportunity: Pick<BusinessOpportunity,
    | 'company_name'
    | 'website'
    | 'source_url'
    | 'public_contact_route'
    | 'detected_gaps'
    | 'recommended_service'
    | 'solution_opportunities'
    | 'proposal_outreach'
  >
): BusinessOpportunitySendQuality {
  const failures: BusinessOpportunityQualityFailure[] = [];
  const body = normalizeText(opportunity.proposal_outreach?.body);
  const companyName = normalizeText(opportunity.company_name);
  const recommendedService = normalizeText(opportunity.recommended_service);
  const benefits = uniqueStrings(
    (opportunity.solution_opportunities || []).flatMap((solution) => solution?.benefits || [])
  );
  const cta = normalizeText(opportunity.proposal_outreach?.cta);
  const hasPublicSourceProof = Boolean(
    normalizeText(opportunity.website) ||
      normalizeText(opportunity.source_url) ||
      normalizeText(opportunity.public_contact_route)
  );
  const businessSpecificityScore = scoreBusinessSpecificity({
    body,
    companyName,
    detectedGaps: opportunity.detected_gaps || [],
    sourceProof: hasPublicSourceProof,
  });
  const benefitClarityScore = scoreBenefitClarity({ body, benefits });
  const serviceMatchScore = scoreServiceMatch({
    body,
    recommendedService,
    solutionServices: (opportunity.solution_opportunities || []).map((solution) => solution?.service || ''),
  });
  const ctaFitScore = scoreCtaFit(cta);
  const spamRiskScore = scoreSpamRisk(body);

  if (!hasPublicSourceProof) failures.push('missing_public_source_proof');
  if ((opportunity.detected_gaps || []).filter(Boolean).length < 2) failures.push('insufficient_detected_gaps');
  if ((opportunity.solution_opportunities || []).filter(Boolean).length < 2) failures.push('insufficient_solution_opportunities');
  if (benefits.length < 3) failures.push('insufficient_benefits');
  if (companyName && !body.toLowerCase().includes(companyName.toLowerCase())) failures.push('email_body_missing_company_name');
  if (recommendedService && !body.toLowerCase().includes(recommendedService.toLowerCase())) failures.push('email_body_missing_recommended_service');
  if (businessSpecificityScore < 70) failures.push('business_specificity_too_low');
  if (benefitClarityScore < 70) failures.push('benefit_clarity_too_low');
  if (serviceMatchScore < 70) failures.push('service_match_too_low');
  if (ctaFitScore < 70) failures.push('cta_fit_too_low');
  if (spamRiskScore > 30) failures.push('spam_risk_too_high');
  if (isGenericBody(body)) failures.push('generic_outreach_body');
  if (/\{\{|\}\}|<company>|company name|your business|your company/i.test(body)) failures.push('placeholder_outreach_body');
  const dimensionScore = Math.round((
    businessSpecificityScore +
    benefitClarityScore +
    serviceMatchScore +
    ctaFitScore +
    (100 - spamRiskScore)
  ) / 5);

  return {
    send_ready: failures.length === 0,
    score: Math.max(0, Math.min(100, Math.round(dimensionScore - failures.length * 8))),
    failures,
    business_specificity_score: businessSpecificityScore,
    benefit_clarity_score: benefitClarityScore,
    service_match_score: serviceMatchScore,
    cta_fit_score: ctaFitScore,
    spam_risk_score: spamRiskScore,
    benefits_count: benefits.length,
    detected_gaps_count: (opportunity.detected_gaps || []).filter(Boolean).length,
    solution_opportunities_count: (opportunity.solution_opportunities || []).filter(Boolean).length,
  };
}

function isGenericBody(body: string) {
  if (body.length < 450) return true;
  if (!/potential benefits/i.test(body)) return true;
  if (!/(best-fit exilence service|best-fit opportunity)/i.test(body)) return true;
  if (!/potential ai solutions/i.test(body)) return true;
  return GENERIC_BODY_PATTERNS.some((pattern) => pattern.test(body));
}

function normalizeText(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function scoreBusinessSpecificity(input: {
  body: string;
  companyName: string;
  detectedGaps: string[];
  sourceProof: boolean;
}) {
  let score = 0;
  const body = input.body.toLowerCase();
  if (input.companyName && body.includes(input.companyName.toLowerCase())) score += 25;
  if (input.sourceProof) score += 20;
  const matchedGaps = input.detectedGaps.filter((gap) => {
    const tokens = meaningfulTokens(gap);
    return tokens.some((token) => body.includes(token));
  }).length;
  score += Math.min(35, matchedGaps * 15);
  if (/public business presence|public company information|public website|reviewed/i.test(input.body)) score += 10;
  if (/strongest opportunit|best-fit|practical first step/i.test(input.body)) score += 10;
  return clampScore(score);
}

function scoreBenefitClarity(input: { body: string; benefits: string[] }) {
  let score = 0;
  const bulletCount = (input.body.match(/^- /gm) || []).length;
  if (/potential benefits/i.test(input.body)) score += 25;
  score += Math.min(40, input.benefits.length * 10);
  score += Math.min(20, bulletCount * 5);
  if (input.benefits.some((benefit) => /faster|reduce|increase|clearer|better|improve|lower/i.test(benefit))) score += 15;
  return clampScore(score);
}

function scoreServiceMatch(input: {
  body: string;
  recommendedService: string;
  solutionServices: string[];
}) {
  const body = input.body.toLowerCase();
  let score = 0;
  if (input.recommendedService && body.includes(input.recommendedService.toLowerCase())) score += 40;
  const uniqueServices = uniqueStrings(input.solutionServices);
  const matchedServices = uniqueServices.filter((service) => service && body.includes(service.toLowerCase())).length;
  score += Math.min(35, matchedServices * 15);
  if (/(best-fit exilence service|best-fit opportunity)/i.test(input.body)) score += 15;
  if (/potential ai solutions|strongest opportunit/i.test(input.body)) score += 10;
  return clampScore(score);
}

function scoreCtaFit(cta: string) {
  if (!cta) return 0;
  if (/\{\{|\}\}|<|>/.test(cta)) return 10;
  if (cta.length > 44) return 45;
  if (/book|strategy|call|audit|explore|reply|request/i.test(cta)) return 90;
  if (cta.endsWith('?')) return 75;
  return 65;
}

function scoreSpamRisk(body: string) {
  let score = 0;
  const exclamationCount = (body.match(/!/g) || []).length;
  const linkCount = (body.match(/https?:\/\//gi) || []).length;
  const allCapsWords = body.split(/\s+/).filter((word) => /^[A-Z]{4,}$/.test(word)).length;
  score += SPAM_RISK_PATTERNS.filter((pattern) => pattern.test(body)).length * 20;
  if (exclamationCount > 1) score += Math.min(25, exclamationCount * 5);
  if (linkCount > 2) score += Math.min(25, (linkCount - 2) * 10);
  if (allCapsWords > 3) score += Math.min(20, allCapsWords * 3);
  return clampScore(score);
}

function meaningfulTokens(value: string) {
  return normalizeText(value)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 4 && !['with', 'from', 'that', 'this', 'your', 'team', 'work'].includes(token));
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function uniqueStrings(values: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const normalized = normalizeText(value);
    const key = normalized.toLowerCase();
    if (!normalized || seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }

  return result;
}
