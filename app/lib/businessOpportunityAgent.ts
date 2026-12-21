import type { AgentTask } from './database';
import type { LeadDiscoveryRow } from './leadDiscoveryStorage';
import { buildDefaultOutreachVariant, type OutreachVariantPolicy } from './outreachVariantPolicy';

export type BusinessOpportunityFitDecision = 'send_ready' | 'needs_review' | 'skip';
export type BusinessOpportunitySendStatus = 'draft_ready_for_approval' | 'approved_for_outreach' | 'needs_review' | 'blocked' | 'sent';
export type SolutionOpportunityPriority = 'primary' | 'secondary';

export interface SolutionOpportunity {
  title: string;
  service: string;
  priority: SolutionOpportunityPriority;
  score: number;
  rationale: string;
  benefits: string[];
  implementation_ideas: string[];
}

export interface BusinessOpportunity {
  opportunity_id: string;
  source_run_id: string;
  company_name: string;
  website: string;
  country: string;
  industry: string;
  source_url: string;
  public_contact_route: string;
  publicly_listed_business_email: string;
  contact_name?: string;
  job_title?: string;
  public_company_social_url: string;
  business_summary: string;
  detected_gaps: string[];
  recommended_service: string;
  service_fit_reason: string;
  fit_decision: BusinessOpportunityFitDecision;
  confidence_score: number;
  safety_flags: string[];
  recommended_solution: string;
  solution_opportunities: SolutionOpportunity[];
  proposal_outreach: {
    to: string;
    subject: string;
    body: string;
    cta: string;
    personalization_source: string;
    outreach_variant: OutreachVariantPolicy;
  };
  send_status: BusinessOpportunitySendStatus;
  campaign_preset_id?: string;
  target_profile?: { industry: string; company_size: string; target_markets: string[] };
  handoff_status: 'not_started' | 'reply_waiting' | 'inbound_handoff_ready';
  next_agent?: string;
}

export interface BusinessOpportunityImportResult {
  total: number;
  created: number;
  existing: number;
  sendReady: number;
  needsReview: number;
  skipped: number;
  opportunities: BusinessOpportunity[];
}

const BUSINESS_OPPORTUNITY_AGENT = 'business_opportunity_agent';
const PROPOSAL_OUTREACH_AGENT = 'proposal_outreach_agent';
const BUSINESS_OPPORTUNITY_ENTITY = 'business_opportunity';

export function evaluateBusinessOpportunity(row: LeadDiscoveryRow): BusinessOpportunity {
  const safetyFlags = buildSafetyFlags(row);
  const detectedGaps = inferOperationalGaps(row);
  const serviceLens = selectExilenceService(row, detectedGaps);
  const solutionOpportunities = buildSolutionOpportunities(row, detectedGaps, serviceLens);
  const primarySolution = solutionOpportunities[0];
  const fitDecision = decideFit(row, safetyFlags);
  const recommendedSolution = buildRecommendedSolution(row, detectedGaps, serviceLens, primarySolution, solutionOpportunities);
  const to = row.publicly_listed_business_email;
  const cta = 'Request AI Growth Audit';
  const recommendedService = primarySolution?.service || serviceLens.service;
  const serviceFitReason = primarySolution?.rationale || serviceLens.reason;
  const outreachVariant = buildDefaultOutreachVariant({
    agentName: BUSINESS_OPPORTUNITY_AGENT,
    industry: row.industry,
    country: row.country,
    service: recommendedService,
    campaign: row.recommended_campaign,
    sequenceStep: 1,
  });

  return {
    opportunity_id: businessOpportunityEntityId(row),
    source_run_id: row.run_id,
    company_name: row.company_name,
    website: row.website,
    country: row.country,
    industry: row.industry,
    source_url: row.source_url,
    public_contact_route: row.public_contact_route,
    publicly_listed_business_email: to,
    contact_name: row.contact_name,
    job_title: row.job_title,
    public_company_social_url: row.public_company_social_url,
    business_summary: summarizeBusiness(row),
    detected_gaps: detectedGaps,
    recommended_service: recommendedService,
    service_fit_reason: serviceFitReason,
    fit_decision: fitDecision,
    confidence_score: row.confidence_score,
    safety_flags: safetyFlags,
    recommended_solution: recommendedSolution,
    solution_opportunities: solutionOpportunities,
    proposal_outreach: {
      to,
      subject: buildOutreachSubject(row),
      body: buildOutreachBody(row, detectedGaps, recommendedSolution, cta, recommendedService, solutionOpportunities),
      cta,
      personalization_source: 'Public website, source proof, business email/contact route, and Lead Discovery research only.',
      outreach_variant: outreachVariant,
    },
    send_status: fitDecision === 'send_ready'
      ? 'draft_ready_for_approval'
      : fitDecision === 'needs_review'
        ? 'blocked'
        : 'blocked',
    campaign_preset_id: 'recruitment_staffing',
    target_profile: {
      industry: 'Recruitment / Staffing',
      company_size: '10–100 employees',
      target_markets: ['UK', 'US', 'Canada', 'Australia'],
    },
    handoff_status: 'not_started',
    next_agent: fitDecision === 'send_ready' ? PROPOSAL_OUTREACH_AGENT : undefined,
  };
}

export async function createBusinessOpportunityTasks(
  rows: LeadDiscoveryRow[],
  options: { runId: string; sourceTaskId?: string }
): Promise<BusinessOpportunityImportResult> {
  const { db } = await import('./database');
  const opportunities = rows.map(evaluateBusinessOpportunity);
  const existingTasks = await db.agentTasks.list({
    agentName: BUSINESS_OPPORTUNITY_AGENT,
    entityType: BUSINESS_OPPORTUNITY_ENTITY,
    limit: 5000,
  });
  const existingEntityIds = new Set(existingTasks.map((task) => task.entity_id));
  let created = 0;
  let existing = 0;

  for (const opportunity of opportunities) {
    if (existingEntityIds.has(opportunity.opportunity_id)) {
      existing += 1;
      continue;
    }

    await db.agentTasks.create({
      agent_name: BUSINESS_OPPORTUNITY_AGENT,
      entity_type: BUSINESS_OPPORTUNITY_ENTITY,
      entity_id: opportunity.opportunity_id,
      status: mapOpportunityTaskStatus(opportunity),
      input: {
        source: 'lead_discovery_agent',
        source_task_id: options.sourceTaskId,
        source_run_id: options.runId,
        company_name: opportunity.company_name,
        website: opportunity.website,
        public_email: opportunity.publicly_listed_business_email,
        recommended_service: opportunity.recommended_service,
      },
      output: {
        opportunity,
      },
      confidence: opportunity.confidence_score / 100,
      quality_score: opportunity.confidence_score / 100,
      quality_flags: opportunity.safety_flags,
      manager_decision: mapManagerDecision(opportunity),
      next_agent: opportunity.next_agent,
      requires_human_approval: false,
      completed_at: new Date().toISOString(),
    });
    created += 1;
  }

  return summarizeOpportunityImport(opportunities, created, existing);
}

export function mapBusinessOpportunityTasks(tasks: AgentTask[]) {
  return tasks.map((task) => {
    const opportunity = task.output?.opportunity as BusinessOpportunity | undefined;
    return {
      task_id: task.id,
      status: task.status,
      manager_decision: task.manager_decision,
      next_agent: task.next_agent,
      created_at: task.created_at,
      updated_at: task.updated_at,
      opportunity,
    };
  }).filter((item) => Boolean(item.opportunity));
}

export function summarizeBusinessOpportunities(items: Array<{ opportunity?: BusinessOpportunity }>) {
  const opportunities = items.map((item) => item.opportunity).filter(Boolean) as BusinessOpportunity[];
  return {
    total: opportunities.length,
    sendReady: opportunities.filter((opportunity) => opportunity.fit_decision === 'send_ready').length,
    needsReview: opportunities.filter((opportunity) => opportunity.fit_decision === 'needs_review').length,
    skipped: opportunities.filter((opportunity) => opportunity.fit_decision === 'skip').length,
    draftReady: opportunities.filter((opportunity) => opportunity.send_status === 'draft_ready_for_approval').length,
    sent: opportunities.filter((opportunity) => opportunity.send_status === 'sent').length,
    withPublicEmail: opportunities.filter((opportunity) => Boolean(opportunity.publicly_listed_business_email)).length,
  };
}

function businessOpportunityEntityId(row: LeadDiscoveryRow) {
  const key = [
    row.website,
    row.publicly_listed_business_email,
    row.company_name,
  ].find(Boolean) || `${row.run_id}-${row.company_name}`;
  return `business-opportunity-${slugify(key).slice(0, 120)}`;
}

function buildSafetyFlags(row: LeadDiscoveryRow) {
  const flags: string[] = [];
  const riskNotes = row.risk_notes || '';

  if (!row.publicly_listed_business_email) flags.push('No public business email is available; manual contact-route review required.');
  if (!row.source_url && !row.website) flags.push('No source proof or website is available.');
  if (row.status && /review|needs/i.test(row.status)) flags.push(`Lead Discovery marked this business as ${row.status}.`);
  if (row.confidence_score < 75) flags.push(`Confidence score ${row.confidence_score}% is below the automatic draft threshold.`);
  if (/personal|private|spam|domain mismatch|confirm|verify|validate|unclear|risky/i.test(riskNotes)) {
    flags.push(`Risk note requires review: ${riskNotes}`);
  }

  return flags;
}

function decideFit(row: LeadDiscoveryRow, safetyFlags: string[]): BusinessOpportunityFitDecision {
  if (row.confidence_score < 50) return 'skip';
  if (!row.publicly_listed_business_email && !row.public_contact_route && !row.website) return 'skip';
  if (safetyFlags.length > 0) return 'needs_review';
  return 'send_ready';
}

function summarizeBusiness(row: LeadDiscoveryRow) {
  const parts = [
    row.company_name,
    row.industry ? `operates in ${row.industry}` : 'has a public business presence',
    row.country ? `in ${row.country}` : '',
  ].filter(Boolean);
  return `${parts.join(' ')}. ${row.fit_rationale || 'The business appears to have repeatable operational workflows that may benefit from automation.'}`;
}

function inferOperationalGaps(row: LeadDiscoveryRow) {
  const text = `${row.industry} ${row.recommended_campaign} ${row.fit_rationale} ${row.suggested_exilence_offer_angle}`.toLowerCase();
  const gaps = new Set<string>();

  if (/brand|digital experience|website|web site|seo|aeo|aio|geo|ai search|search visibility|authority|premium|award|conversion|content|positioning|ux|mobile|performance/.test(text)) {
    gaps.add('award-class website and visual trust');
    gaps.add('SEO, AEO, AIO, and GEO search visibility');
    gaps.add('conversion-ready service pages and content architecture');
  }
  if (/logistics|freight|3pl|fulfillment|shipment|dispatch|rfq/.test(text)) {
    gaps.add('RFQ intake and quote handling');
    gaps.add('shipment status updates');
    gaps.add('exception escalation');
  }
  if (/agency|marketing|consult|professional services|client/.test(text)) {
    gaps.add('proposal preparation');
    gaps.add('client reporting');
    gaps.add('lead qualification');
  }
  if (/real estate|property|broker|letting|tenant/.test(text)) {
    gaps.add('lead routing');
    gaps.add('viewing or appointment scheduling');
    gaps.add('document checklist follow-up');
  }
  if (/health|care|clinic|medical|home care/.test(text)) {
    gaps.add('inquiry intake');
    gaps.add('appointment scheduling');
    gaps.add('care follow-up communication');
  }
  if (/local service|hvac|mechanical|contractor|field service/.test(text)) {
    gaps.add('service request triage');
    gaps.add('technician scheduling');
    gaps.add('quote and invoice follow-up');
  }
  if (/ecommerce|commerce|retail|store|shop|order|cart|catalog|product|apparel|fashion/.test(text)) {
    gaps.add('AI-assisted product discovery and customer support');
    gaps.add('SEO, AEO, AIO, and GEO product/category visibility');
    gaps.add('order status communication');
    gaps.add('repeat purchase follow-up');
    gaps.add('conversion-ready ecommerce experience');
  }

  if (gaps.size === 0) {
    gaps.add('lead intake and qualification');
    gaps.add('follow-up communication');
    gaps.add('manual reporting or workflow coordination');
  }

  return Array.from(gaps).slice(0, 4);
}

export function buildSolutionOpportunities(
  row: LeadDiscoveryRow,
  gaps: string[],
  serviceLens: { service: string; reason: string }
): SolutionOpportunity[] {
  const text = `${row.company_name} ${row.industry} ${row.recommended_campaign} ${row.fit_rationale} ${row.suggested_exilence_offer_angle} ${gaps.join(' ')}`.toLowerCase();
  const candidates: Array<Omit<SolutionOpportunity, 'priority'>> = [];
  const ecommerceSignals = /ecommerce|commerce|retail|store|shop|order|cart|catalog|product|apparel|fashion|customer support|repeat purchase/.test(text);

  if (ecommerceSignals) {
    candidates.push(
      {
        title: 'AI shopping and customer support agent',
        service: 'Automated Sales Agents',
        score: 96,
        rationale: 'The business can use an AI-assisted sales and discovery system to answer product questions, guide shoppers, and reduce manual support before and after purchase.',
        benefits: [
          'Help shoppers find the right product faster',
          'Reduce repetitive product, shipping, and order questions',
          'Create more qualified buying conversations',
        ],
        implementation_ideas: [
          'Deploy a site or WhatsApp AI agent trained on products, policies, FAQs, delivery rules, and brand tone.',
          'Route high-intent shoppers or complex requests to the human team with context already summarized.',
        ],
      },
      {
        title: 'Search visibility and product content engine',
        service: 'AI Brand & Digital Experience',
        score: 93,
        rationale: 'Ecommerce growth depends on product/category visibility across SEO, AEO, AIO, and GEO surfaces, not only visual design.',
        benefits: [
          'Improve discoverability for category and product-intent searches',
          'Make the brand easier for AI answer engines to understand',
          'Build more trust before the customer reaches checkout',
        ],
        implementation_ideas: [
          'Create structured category pages, product FAQs, schema, comparison content, and AI-search-ready brand/entity signals.',
          'Upgrade key landing pages so product value, trust, delivery, and support information are easier to scan.',
        ],
      },
      {
        title: 'Repeat purchase and lifecycle automation',
        service: 'Automated Marketing Agents',
        score: 91,
        rationale: 'Retail businesses often leave revenue in post-purchase follow-up, abandoned carts, and segmented repeat purchase journeys.',
        benefits: [
          'Bring customers back with useful follow-up instead of generic blasts',
          'Recover more buying intent from abandoned or paused purchase journeys',
          'Keep customer communication consistent across email, WhatsApp, and social channels',
        ],
        implementation_ideas: [
          'Build automated flows for abandoned cart, post-purchase education, review requests, replenishment reminders, and win-back campaigns.',
          'Segment customers by purchase behavior, product interest, and engagement so messages feel relevant.',
        ],
      },
      {
        title: 'Conversion-ready ecommerce experience',
        service: 'AI Brand & Digital Experience',
        score: 88,
        rationale: 'The store can turn more traffic into sales when the site experience makes trust, product fit, and next action clear.',
        benefits: [
          'Improve confidence on product and collection pages',
          'Reduce friction before checkout',
          'Make the brand feel more premium and memorable',
        ],
        implementation_ideas: [
          'Audit mobile product pages, trust signals, checkout friction, offer clarity, visual hierarchy, and page speed.',
          'Turn the strongest product stories into sharper landing pages and campaign destinations.',
        ],
      },
      {
        title: 'Customer intelligence and inventory signal system',
        service: 'Intelligence & Decision Systems',
        score: 82,
        rationale: 'A lightweight decision layer can reveal which products, questions, channels, and objections deserve attention first.',
        benefits: [
          'Spot recurring customer objections and product questions',
          'Prioritize content and offers using actual demand signals',
          'Give the team a clearer weekly growth dashboard',
        ],
        implementation_ideas: [
          'Connect lead, order, support, search, and campaign signals into a weekly AI summary.',
          'Use the summary to recommend content, offers, agent updates, and product-page improvements.',
        ],
      }
    );
  }

  if (/brand|digital experience|website|web site|seo|aeo|aio|geo|ai search|search visibility|authority|premium|award|conversion|content|positioning|ux/.test(text)) {
    candidates.push({
      title: 'Award-class website and AI-search experience',
      service: 'AI Brand & Digital Experience',
      score: ecommerceSignals ? 86 : 95,
      rationale: 'The business needs a stronger first impression and clearer entity/content signals for search engines, AI answer engines, and premium buyers.',
      benefits: [
        'Increase trust with a sharper visual and content experience',
        'Improve SEO, AEO, AIO, and GEO visibility',
        'Convert better-fit visitors with clearer service and proof architecture',
      ],
      implementation_ideas: [
        'Rebuild the key website journey around positioning, proof, conversion paths, structured data, and AI-search-ready content.',
        'Create content blocks that answer buyer questions directly and support stronger search/entity relevance.',
      ],
    });
  }

  if (/logistics|freight|3pl|fulfillment|shipment|dispatch|rfq/.test(text)) {
    candidates.push({
      title: 'RFQ and shipment operations agent',
      service: 'Automated Sales Agents',
      score: 92,
      rationale: 'Logistics teams can reduce repeated RFQ, shipment status, and exception handling work with an agent that prepares context before humans step in.',
      benefits: [
        'Speed up RFQ intake and qualification',
        'Reduce manual status update work',
        'Escalate exceptions with clearer context',
      ],
      implementation_ideas: [
        'Build an intake agent for RFQs, shipment updates, exception triage, and follow-up reminders.',
        'Connect the agent to CRM, shared inbox, or operations sheets before any deeper system integration.',
      ],
    });
  }

  if (/agency|marketing|consult|professional services|client|proposal/.test(text)) {
    candidates.push({
      title: 'Proposal and lead qualification agent',
      service: 'Automated Sales Agents',
      score: 90,
      rationale: 'Service businesses often lose time converting public interest into qualified briefs, proposals, and next-step conversations.',
      benefits: [
        'Qualify leads before manual follow-up',
        'Prepare proposal angles faster',
        'Keep client reporting and follow-up consistent',
      ],
      implementation_ideas: [
        'Create an agent that studies the prospect, asks qualifying questions, drafts proposal angles, and prepares a human-ready brief.',
        'Connect approved drafts to email, CRM, and meeting workflows.',
      ],
    });
  }

  if (/dashboard|analytics|reporting|forecast|decision|kpi|insight/.test(text)) {
    candidates.push({
      title: 'Management intelligence dashboard',
      service: 'Intelligence & Decision Systems',
      score: 88,
      rationale: 'The business can make faster decisions when operational, sales, and customer signals are summarized into a simple decision system.',
      benefits: [
        'Make weekly priorities clearer',
        'Reduce manual reporting',
        'Spot trends and bottlenecks earlier',
      ],
      implementation_ideas: [
        'Build an AI summary layer over sales, customer, operations, and campaign data.',
        'Send weekly action briefs with recommended next moves and risks.',
      ],
    });
  }

  if (!candidates.some((candidate) => candidate.service === serviceLens.service)) {
    candidates.push({
      title: `${serviceLens.service} starter system`,
      service: serviceLens.service,
      score: 76,
      rationale: serviceLens.reason,
      benefits: [
        'Reduce repeated manual work',
        'Create a clearer first automation step',
        'Keep humans in control while agents handle preparation',
      ],
      implementation_ideas: [
        `Start with ${gaps.slice(0, 2).join(' and ').toLowerCase()} before expanding into deeper automation.`,
      ],
    });
  }

  if (candidates.length < 2) {
    candidates.push({
      title: 'Human-approved outreach and reply handoff',
      service: 'Automated Sales Agents',
      score: 72,
      rationale: 'Even when the first fit is narrow, the system should keep outreach, qualification, and reply handoff measurable and human-approved.',
      benefits: [
        'Keep outbound messages consistent',
        'Capture replies into the sales workflow',
        'Avoid sending anything without approval',
      ],
      implementation_ideas: [
        'Use the opportunity research to prepare a proposal-style email, then hand replies to the inbound sales agent with the business context attached.',
      ],
    });
  }

  return dedupeSolutions(candidates)
    .sort((left, right) => right.score - left.score)
    .slice(0, 5)
    .map((candidate, index) => ({
      ...candidate,
      priority: index === 0 ? 'primary' : 'secondary',
    }));
}

function selectExilenceService(row: LeadDiscoveryRow, gaps: string[]) {
  const text = `${row.industry} ${row.recommended_campaign} ${row.fit_rationale} ${row.suggested_exilence_offer_angle} ${gaps.join(' ')}`.toLowerCase();

  if (/brand|digital experience|website|web site|seo|aeo|aio|geo|ai search|search visibility|authority|premium|award|conversion|content|positioning|ux/.test(text)) {
    return {
      service: 'AI Brand & Digital Experience',
      reason: 'The business may need a more premium, conversion-ready website and stronger SEO/AEO/AIO/GEO visibility across search and AI answer engines.',
    };
  }
  if (/marketing|content|campaign|social|lead magnet|seo|growth engine/.test(text)) {
    return {
      service: 'Automated Marketing Agents',
      reason: 'The business appears to have repeatable marketing, content, or visibility work that can be handled by marketing agents.',
    };
  }
  if (/sales|proposal|quote|rfq|pipeline|crm|lead qualification|follow-up/.test(text)) {
    return {
      service: 'Automated Sales Agents',
      reason: 'The business appears to have repeatable sales qualification, proposal, quote, or follow-up work.',
    };
  }
  if (/dashboard|analytics|reporting|forecast|decision|kpi|insight/.test(text)) {
    return {
      service: 'Intelligence & Decision Systems',
      reason: 'The business may benefit from clearer reporting, decision workflows, and KPI intelligence.',
    };
  }
  if (/product|saas|platform|app|marketplace/.test(text)) {
    return {
      service: 'AI Product Architecture',
      reason: 'The business may need AI capabilities designed into a product, platform, or internal application.',
    };
  }

  return {
    service: 'Autonomous Agent Systems',
    reason: 'The business appears to have repeatable operational workflows that can be improved by autonomous internal agents.',
  };
}

function buildRecommendedSolution(
  row: LeadDiscoveryRow,
  gaps: string[],
  serviceLens: { service: string; reason: string },
  primarySolution?: SolutionOpportunity,
  solutionOpportunities: SolutionOpportunity[] = []
) {
  if (primarySolution) {
    const secondaryTitles = solutionOpportunities
      .slice(1, 3)
      .map((solution) => solution.title.toLowerCase());
    const secondaryText = secondaryTitles.length
      ? ` Secondary opportunities include ${secondaryTitles.join(' and ')}.`
      : '';

    return `${primarySolution.title}: ${primarySolution.implementation_ideas[0]}${secondaryText}`;
  }

  if (serviceLens.service === 'AI Brand & Digital Experience') {
    return row.suggested_exilence_offer_angle ||
      'Build an award-class, AI-search-ready website and brand experience with SEO, AEO, AIO, and GEO foundations so the business looks credible, gets discovered, and converts better-fit customers.';
  }

  return row.suggested_exilence_offer_angle ||
    `Use ${serviceLens.service} to improve ${gaps.slice(0, 2).join(' and ').toLowerCase()}.`;
}

function buildOutreachSubject(row: LeadDiscoveryRow) {
  return `AI growth opportunities for ${row.company_name}`;
}

function buildOutreachBody(
  row: LeadDiscoveryRow,
  gaps: string[],
  recommendedSolution: string,
  cta: string,
  recommendedService: string,
  solutionOpportunities: SolutionOpportunity[]
) {
  const firstGap = gaps[0] || 'manual follow-up';
  const secondGap = gaps[1] || 'workflow coordination';
  const primary = solutionOpportunities[0];
  const topSolutions = solutionOpportunities.slice(0, 3);
  const solutionLines = topSolutions.length
    ? topSolutions.flatMap((solution, index) => [
      `${index + 1}. ${solution.title} (${solution.service})`,
      `   - What it could do: ${solution.implementation_ideas[0]}`,
      `   - Potential benefits: ${solution.benefits.slice(0, 2).join('; ')}`,
    ])
    : [
      `1. ${recommendedService}`,
      `   - What it could do: ${recommendedSolution}`,
      `   - Potential benefits: Improve ${firstGap} and ${secondGap}.`,
    ];
  const benefitLines = uniqueStrings(
    topSolutions.flatMap((solution) => solution.benefits)
  ).slice(0, 5);

  return [
    `Hi ${row.company_name} team,`,
    '',
    `I reviewed ${row.company_name}'s public business presence and noticed a bigger opportunity than a normal website or automation tweak: an AI-assisted sales and discovery system that can help customers understand the offer, get answers faster, and move closer to buying.`,
    '',
    `The strongest opportunity I would start with is ${primary?.title || recommendedService}.`,
    '',
    'Potential AI solutions I would explore:',
    ...solutionLines,
    '',
    'Potential benefits:',
    ...(benefitLines.length ? benefitLines.map((benefit) => `- ${benefit}`) : [`- Improve ${firstGap}`, `- Improve ${secondGap}`]),
    '',
    `Best-fit Exilence service: ${recommendedService}.`,
    `Practical first step: ${recommendedSolution}`,
    '',
    'This is based only on public company information, so I would keep the first step lightweight: a short audit showing what could be improved, what should stay manual, and which first AI agent would create the most useful business impact.',
    '',
    'Would it be useful if I sent the first 2-3 point AI growth audit?',
    cta,
    '',
    'Best,',
    'Exilence',
  ].join('\n');
}

function dedupeSolutions(candidates: Array<Omit<SolutionOpportunity, 'priority'>>) {
  const seen = new Set<string>();
  const result: Array<Omit<SolutionOpportunity, 'priority'>> = [];

  for (const candidate of candidates) {
    const key = `${candidate.title.toLowerCase()}|${candidate.service.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(candidate);
  }

  return result;
}

function uniqueStrings(values: string[]) {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const value of values) {
    const normalized = value.trim();
    const key = normalized.toLowerCase();
    if (!normalized || seen.has(key)) continue;
    seen.add(key);
    result.push(normalized);
  }

  return result;
}

function mapOpportunityTaskStatus(opportunity: BusinessOpportunity) {
  if (opportunity.fit_decision === 'send_ready') return 'completed';
  if (opportunity.fit_decision === 'needs_review') return 'completed';
  return 'completed';
}

function mapManagerDecision(opportunity: BusinessOpportunity) {
  if (opportunity.fit_decision === 'send_ready') return 'ready_for_auto_sender';
  if (opportunity.fit_decision === 'needs_review') return 'auto_blocked_safety_flags';
  return 'skip_no_safe_fit';
}

function summarizeOpportunityImport(
  opportunities: BusinessOpportunity[],
  created: number,
  existing: number
): BusinessOpportunityImportResult {
  return {
    total: opportunities.length,
    created,
    existing,
    sendReady: opportunities.filter((opportunity) => opportunity.fit_decision === 'send_ready').length,
    needsReview: opportunities.filter((opportunity) => opportunity.fit_decision === 'needs_review').length,
    skipped: opportunities.filter((opportunity) => opportunity.fit_decision === 'skip').length,
    opportunities,
  };
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `unknown-${Date.now()}`;
}
