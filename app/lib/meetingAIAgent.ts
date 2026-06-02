import type { Lead, Meeting } from './database';

export type MeetingQualification = 'qualified' | 'follow_up' | 'needs_info' | 'not_interested';

export interface MeetingPrepPacket {
  leadId: string;
  meetingId: string;
  meetingType: string;
  scheduledAt: string;
  brief: string;
  sourceSignals: string[];
  recommendedAgenda: string[];
  discoveryQuestions: string[];
  qualificationChecklist: string[];
  riskFlags: string[];
}

export interface MeetingIntelligence {
  leadId: string;
  meetingId: string;
  qualification: MeetingQualification;
  confidence: number;
  summary: string;
  painPoints: string[];
  desiredOutcomes: string[];
  budgetMentioned?: string;
  timelineMentioned?: string;
  stakeholders: string[];
  objections: string[];
  nextSteps: string[];
  riskFlags: string[];
  proposalRecommendation: {
    rationale: string;
    items: Array<{
      name: string;
      description: string;
      quantity: number;
      unit_price: number;
    }>;
  };
}

const QUALIFICATION_CHECKLIST = [
  'pain',
  'budget',
  'timeline',
  'decision process',
  'stakeholders',
  'success metric',
  'implementation owner',
];

const BASE_DISCOVERY_QUESTIONS = [
  'What business workflow is most painful today?',
  'What happens if this process stays manual for another quarter?',
  'Which teams and tools are involved in the current workflow?',
  'What budget range has been discussed for this initiative?',
  'What timeline would make this project successful?',
  'Who needs to approve the scope, data access, and final contract?',
  'What measurable outcome should the first implementation prove?',
];

const DEFAULT_AGENDA = [
  'Confirm the problem, current workflow, and urgency',
  'Map stakeholders, systems, data access, and approval path',
  'Qualify budget, timeline, and success metrics',
  'Shape the first proposal scope and next approval step',
];

export function buildMeetingPrepPacket(lead: Lead, meeting: Meeting): MeetingPrepPacket {
  const companyLabel = lead.company || lead.name;
  const problem = lead.main_problem || lead.message || lead.strategy?.business_summary || 'No problem statement captured yet';
  const recommendedSystems = lead.strategy?.recommended_systems || [];
  const outcomes = lead.strategy?.expected_outcomes || [];
  const sourceSignals = uniqueCompact([
    lead.industry ? `Industry: ${lead.industry}` : '',
    lead.source ? `Source: ${lead.source}` : '',
    lead.score ? `Lead score: ${lead.score}/10` : '',
    lead.timeline ? `Timeline signal: ${lead.timeline}` : '',
    lead.revenue ? `Budget/revenue signal: ${lead.revenue}` : '',
    recommendedSystems.length ? `Recommended systems: ${recommendedSystems.join(', ')}` : '',
  ]);

  const riskFlags = uniqueCompact([
    lead.timeline ? '' : 'Missing timeline',
    lead.revenue ? '' : 'Missing budget',
    hasStakeholderSignal(lead) ? '' : 'Missing stakeholder/decision-maker',
    recommendedSystems.length ? '' : 'No recommended system captured from AI chat',
  ]);

  const brief = [
    `${companyLabel} is booked for a ${humanize(meeting.type)}.`,
    `Primary problem: ${problem}.`,
    recommendedSystems.length ? `Likely scope: ${recommendedSystems.join(', ')}.` : '',
    outcomes.length ? `Desired outcomes: ${outcomes.join(', ')}.` : '',
    `AI agent focus: qualify pain, budget, timeline, stakeholders, and proposal readiness before the call closes.`,
  ].filter(Boolean).join(' ');

  return {
    leadId: lead.id,
    meetingId: meeting.id,
    meetingType: meeting.type,
    scheduledAt: meeting.scheduled_at,
    brief,
    sourceSignals,
    recommendedAgenda: DEFAULT_AGENDA,
    discoveryQuestions: buildDiscoveryQuestions(lead),
    qualificationChecklist: QUALIFICATION_CHECKLIST,
    riskFlags,
  };
}

export function analyzeMeetingTranscriptForSales(
  transcript: string,
  lead: Lead,
  meeting: Meeting
): MeetingIntelligence {
  const sentences = splitSentences(transcript);
  const lowerTranscript = transcript.toLowerCase();
  const budgetMentioned = extractBudget(transcript);
  const timelineMentioned = extractTimeline(transcript);
  const painPoints = extractSignals(sentences, [
    'manual',
    'slow',
    'lose',
    'lost',
    'bottleneck',
    'problem',
    'challenge',
    'pain',
    'fix',
    'moving data',
    'handoff',
    'onboarding',
  ], lead.main_problem ? [lead.main_problem] : []);
  const desiredOutcomes = extractSignals(sentences, [
    'goal',
    'outcome',
    'success',
    'launch',
    'faster',
    'reduce',
    'increase',
    'improve',
    'automate',
  ], lead.strategy?.expected_outcomes || []);
  const stakeholders = extractStakeholders(sentences);
  const objections = extractSignals(sentences, [
    'concern',
    'security',
    'legal',
    'approval',
    'budget',
    'access',
    'risk',
    'procurement',
    'compliance',
  ]);
  const nextSteps = extractSignals(sentences, [
    'next step',
    'proposal',
    'send',
    'follow up',
    'schedule',
    'looped in',
    'approve',
  ]);
  const qualification = qualifyMeeting(lowerTranscript, {
    budgetMentioned,
    timelineMentioned,
    painPoints,
    stakeholders,
    nextSteps,
  });
  const riskFlags = uniqueCompact([
    budgetMentioned ? '' : 'Budget not confirmed',
    timelineMentioned ? '' : 'Timeline not confirmed',
    stakeholders.length ? '' : 'Stakeholders not confirmed',
    objections.length ? `Objections to resolve: ${objections.slice(0, 2).join(' | ')}` : '',
  ]);
  const proposalItems = buildProposalItems(transcript, lead);
  const confidence = calculateConfidence({
    qualification,
    budgetMentioned,
    timelineMentioned,
    painPoints,
    stakeholders,
    nextSteps,
  });

  return {
    leadId: lead.id,
    meetingId: meeting.id,
    qualification,
    confidence,
    summary: buildSummary(lead, qualification, painPoints, budgetMentioned, timelineMentioned),
    painPoints,
    desiredOutcomes,
    budgetMentioned,
    timelineMentioned,
    stakeholders,
    objections,
    nextSteps,
    riskFlags,
    proposalRecommendation: {
      rationale: buildProposalRationale(lead, proposalItems, budgetMentioned, timelineMentioned),
      items: proposalItems,
    },
  };
}

export function buildMeetingIntelligenceQuoteContext(intelligence: MeetingIntelligence): string {
  const lines = [
    `Meeting AI qualification: ${titleCase(intelligence.qualification)} (${Math.round(intelligence.confidence * 100)}% confidence)`,
    intelligence.summary,
    intelligence.budgetMentioned ? `Budget signal: ${intelligence.budgetMentioned}` : 'Budget signal: Not confirmed',
    intelligence.timelineMentioned ? `Timeline signal: ${intelligence.timelineMentioned}` : 'Timeline signal: Not confirmed',
    intelligence.painPoints.length ? `Pain points: ${intelligence.painPoints.join(' | ')}` : '',
    intelligence.desiredOutcomes.length ? `Desired outcomes: ${intelligence.desiredOutcomes.join(' | ')}` : '',
    intelligence.stakeholders.length ? `Stakeholders: ${intelligence.stakeholders.join(' | ')}` : '',
    intelligence.objections.length ? `Objections / approval risks: ${intelligence.objections.join(' | ')}` : '',
    intelligence.nextSteps.length ? `Next steps: ${intelligence.nextSteps.join(' | ')}` : '',
    intelligence.proposalRecommendation.items.length
      ? `Recommended proposal items: ${intelligence.proposalRecommendation.items.map((item) => item.name).join(', ')}`
      : '',
    intelligence.proposalRecommendation.rationale,
  ];

  return lines.filter(Boolean).join('\n');
}

export function formatMeetingIntelligenceSummary(intelligence: MeetingIntelligence): string {
  return [
    `Qualification: ${titleCase(intelligence.qualification)}`,
    `Confidence: ${Math.round(intelligence.confidence * 100)}%`,
    intelligence.summary,
    intelligence.budgetMentioned ? `Budget: ${intelligence.budgetMentioned}` : 'Budget: Not confirmed',
    intelligence.timelineMentioned ? `Timeline: ${intelligence.timelineMentioned}` : 'Timeline: Not confirmed',
    intelligence.painPoints.length ? `Pain points: ${intelligence.painPoints.join(' | ')}` : '',
    intelligence.objections.length ? `Objections: ${intelligence.objections.join(' | ')}` : '',
    intelligence.nextSteps.length ? `Next steps: ${intelligence.nextSteps.join(' | ')}` : 'Next steps: Confirm follow-up path',
  ].filter(Boolean).join('\n');
}

function buildDiscoveryQuestions(lead: Lead) {
  const customQuestions = uniqueCompact([
    lead.main_problem ? `What would a successful fix for "${lead.main_problem}" look like in measurable terms?` : '',
    lead.strategy?.recommended_systems?.length
      ? `Which of these systems should be prioritized first: ${lead.strategy.recommended_systems.join(', ')}?`
      : '',
    lead.website ? `What should we understand about the customer journey on ${lead.website}?` : '',
  ]);

  return uniqueCompact([...customQuestions, ...BASE_DISCOVERY_QUESTIONS]).slice(0, 8);
}

function hasStakeholderSignal(lead: Lead) {
  const text = [
    lead.message,
    lead.main_problem,
    JSON.stringify(lead.conversation || []),
  ].filter(Boolean).join(' ').toLowerCase();

  return /\b(stakeholder|decision|founder|ceo|cto|cmo|ops|revops|team|approval|approve)\b/.test(text);
}

function splitSentences(text: string) {
  return text
    .split(/\n+|(?<=[.!?])\s+/)
    .map((sentence) => cleanSentence(sentence))
    .filter((sentence) => sentence.length > 0);
}

function cleanSentence(sentence: string) {
  return sentence
    .replace(/^\s*[-*]\s*/, '')
    .replace(/^[A-Z][A-Za-z\s]{0,30}:\s*/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractBudget(text: string) {
  const currencyMatch = text.match(/\$\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|m|million|thousand))?/i);
  if (currencyMatch) return currencyMatch[0].replace(/\$\s+/, '$');

  const budgetPhrase = text.match(/\bbudget\b.{0,60}?\b\d[\d,]*(?:\s?(?:k|m|million|thousand))?\b/i);
  if (budgetPhrase) return cleanSentence(budgetPhrase[0]);

  return undefined;
}

function extractTimeline(text: string) {
  const timelinePattern = /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d+)\s+(?:day|days|week|weeks|month|months|quarter|quarters)\b/i;
  const relativePattern = /\b(?:next|this)\s+(?:week|month|quarter|year)\b|\bby\s+[A-Z]?[a-z]+\b/i;
  const sentences = splitSentences(text);
  const prioritySentence = sentences.find((sentence) => (
    /\b(launch|timeline|deadline|go live|budget|proposal|implement|implementation)\b/i.test(sentence)
    && (timelinePattern.test(sentence) || relativePattern.test(sentence))
  ));

  const priorityTimeline = prioritySentence?.match(timelinePattern) || prioritySentence?.match(relativePattern);
  if (priorityTimeline) return priorityTimeline[0];

  const numberTimeline = text.match(timelinePattern);
  if (numberTimeline) return numberTimeline[0];

  const relativeTimeline = text.match(relativePattern);
  if (relativeTimeline) return relativeTimeline[0];

  return undefined;
}

function extractSignals(sentences: string[], keywords: string[], fallback: string[] = []) {
  const matches = sentences.filter((sentence) => {
    const lower = sentence.toLowerCase();
    return keywords.some((keyword) => lower.includes(keyword));
  });

  return uniqueCompact([...matches, ...fallback]).slice(0, 5);
}

function extractStakeholders(sentences: string[]) {
  const stakeholderSentences = extractSignals(sentences, [
    'stakeholder',
    'decision',
    'approve',
    'approval',
    'looped in',
    'from operations',
    'revops',
    'legal',
    'finance',
    'cto',
    'ceo',
    'founder',
  ]);

  return uniqueCompact(stakeholderSentences).slice(0, 5);
}

function qualifyMeeting(
  lowerTranscript: string,
  signals: {
    budgetMentioned?: string;
    timelineMentioned?: string;
    painPoints: string[];
    stakeholders: string[];
    nextSteps: string[];
  }
): MeetingQualification {
  if (/\b(not interested|wrong person|unsubscribe|no longer needed|stop contacting)\b/.test(lowerTranscript)) {
    return 'not_interested';
  }

  if (/\b(send later|not now|next quarter|circle back|follow up later)\b/.test(lowerTranscript) && !signals.nextSteps.length) {
    return 'follow_up';
  }

  if (signals.painPoints.length && signals.budgetMentioned && signals.timelineMentioned) {
    return 'qualified';
  }

  if (signals.painPoints.length && (signals.stakeholders.length || signals.nextSteps.length)) {
    return 'needs_info';
  }

  return 'follow_up';
}

function buildProposalItems(transcript: string, lead: Lead) {
  const lower = transcript.toLowerCase();
  const items: MeetingIntelligence['proposalRecommendation']['items'] = [];

  if (lower.includes('crm') || lower.includes('hubspot') || lower.includes('jira') || lower.includes('slack') || lower.includes('workflow')) {
    items.push({
      name: 'CRM workflow automation',
      description: 'Automate revenue handoffs across CRM, delivery tools, notifications, and approval workflows.',
      quantity: 1,
      unit_price: 18000,
    });
  }

  if (lower.includes('onboarding') || lead.main_problem?.toLowerCase().includes('onboarding')) {
    items.push({
      name: 'AI onboarding assistant',
      description: 'Guide customer onboarding, collect required inputs, and keep implementation status visible.',
      quantity: 1,
      unit_price: 15000,
    });
  }

  if (lower.includes('security') || lower.includes('access') || lower.includes('sandbox')) {
    items.push({
      name: 'Security and access readiness',
      description: 'Define data access, sandbox setup, permissions, and approval checkpoints before implementation.',
      quantity: 1,
      unit_price: 6000,
    });
  }

  if (!items.length && lead.strategy?.recommended_systems?.length) {
    lead.strategy.recommended_systems.slice(0, 3).forEach((system) => {
      items.push({
        name: system,
        description: `Implementation planning and build for ${system}.`,
        quantity: 1,
        unit_price: 12000,
      });
    });
  }

  if (!items.length) {
    items.push({
      name: 'AI sales workflow discovery',
      description: 'Deep discovery, solution architecture, and implementation roadmap for the highest-priority workflow.',
      quantity: 1,
      unit_price: 5000,
    });
  }

  return items;
}

function buildProposalRationale(
  lead: Lead,
  items: MeetingIntelligence['proposalRecommendation']['items'],
  budgetMentioned?: string,
  timelineMentioned?: string
) {
  const companyLabel = lead.company || lead.name;
  return [
    `Recommended scope for ${companyLabel}: ${items.map((item) => item.name).join(', ')}.`,
    budgetMentioned ? `Anchor pricing against the stated ${budgetMentioned} budget signal.` : '',
    timelineMentioned ? `Frame milestones around the ${timelineMentioned} timeline signal.` : '',
  ].filter(Boolean).join(' ');
}

function buildSummary(
  lead: Lead,
  qualification: MeetingQualification,
  painPoints: string[],
  budgetMentioned?: string,
  timelineMentioned?: string
) {
  const companyLabel = lead.company || lead.name;
  const pain = painPoints[0] || lead.main_problem || 'the discussed business workflow';
  const budget = budgetMentioned ? ` Budget signal: ${budgetMentioned}.` : '';
  const timeline = timelineMentioned ? ` Timeline signal: ${timelineMentioned}.` : '';
  return `${companyLabel} is ${titleCase(qualification)} based on ${pain}.${budget}${timeline}`;
}

function calculateConfidence(signals: {
  qualification: MeetingQualification;
  budgetMentioned?: string;
  timelineMentioned?: string;
  painPoints: string[];
  stakeholders: string[];
  nextSteps: string[];
}) {
  let score = signals.qualification === 'qualified' ? 0.45 : 0.25;
  if (signals.budgetMentioned) score += 0.15;
  if (signals.timelineMentioned) score += 0.15;
  if (signals.painPoints.length) score += 0.1;
  if (signals.stakeholders.length) score += 0.1;
  if (signals.nextSteps.length) score += 0.05;
  return Math.min(0.95, Number(score.toFixed(2)));
}

function uniqueCompact(values: Array<string | undefined | null>) {
  const seen = new Set<string>();
  const cleaned: string[] = [];

  values.forEach((value) => {
    const normalized = value?.trim();
    if (!normalized) return;
    const key = normalized.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    cleaned.push(normalized);
  });

  return cleaned;
}

function humanize(value: string) {
  return value.replace(/_/g, ' ');
}

function titleCase(value: string) {
  return humanize(value).replace(/\b\w/g, (char) => char.toUpperCase());
}
