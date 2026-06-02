export interface InboundChatMemory {
  industry?: string;
  goal?: string;
  revenue?: string;
  mainProblem?: string;
  automationLevel?: string;
  timeline?: string;
  intentScore?: number;
  conversationSummary?: string;
  name?: string;
  email?: string;
  company?: string;
}

export interface InboundChatMessage {
  role: string;
  content: string;
  timestamp?: string;
}

export interface ChatLeadFormInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  website?: string;
  projectType?: string;
  timeline?: string;
}

export interface ConsultantStreamMeta {
  requestContactDetails: boolean;
  qualificationSignals: number;
  needsClarification: boolean;
}

const revenueSignalPattern = /(?:\brevenue\b|\barr\b|\bmrr\b|\bincome\b|\bturnover\b|\bbudget\b|[$€£₹])/i;
const revenueAmountPattern =
  /(?:[$€£₹]\s*)?(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|m|mn|million|b|bn|billion|lakh|lakhs|lac|lacs|crore|crores|cr)?\b/i;

const industryPatterns: Array<{ label: string; patterns: string[] }> = [
  { label: 'Ecommerce', patterns: ['ecommerce', 'e-commerce', 'e commerce'] },
  { label: 'SaaS', patterns: ['saas', 'software as a service'] },
  { label: 'Software', patterns: ['software'] },
  { label: 'Startup', patterns: ['startup', 'start-up'] },
  { label: 'Agency', patterns: ['agency'] },
  { label: 'Enterprise', patterns: ['enterprise', 'corporate'] },
  { label: 'Retail', patterns: ['retail'] },
  { label: 'Fashion', patterns: ['fashion', 'clothing'] },
  { label: 'Healthcare', patterns: ['healthcare', 'medical', 'health'] },
  { label: 'Fintech', patterns: ['fintech'] },
  { label: 'Finance', patterns: ['finance', 'financial'] },
  { label: 'Education', patterns: ['education', 'edtech', 'learning'] },
  { label: 'Real Estate', patterns: ['real estate', 'property'] },
  { label: 'Manufacturing', patterns: ['manufacturing', 'factory'] },
  { label: 'Logistics', patterns: ['logistics', 'shipping', 'transport'] },
  { label: 'Food', patterns: ['food', 'restaurant', 'hospitality'] },
  { label: 'Media', patterns: ['media', 'entertainment'] },
  { label: 'Consulting', patterns: ['consulting', 'professional services'] },
];

const clarificationPatterns = [
  /^(help|hello|hi|hey|ai|automation|growth)$/i,
  /^(need help|want ai|need ai|need automation)$/i,
];

const urgencyPatterns = [
  /\basap\b/i,
  /\burgent\b/i,
  /\bthis month\b/i,
  /\bnext month\b/i,
  /\bnext quarter\b/i,
  /\bthis quarter\b/i,
  /\b\d+\s*(day|days|week|weeks|month|months)\b/i,
];

const highIntentPatterns = [
  /\bbook\b/i,
  /\bschedule\b/i,
  /\bready to move\b/i,
  /\bmove quickly\b/i,
  /\bneed this live\b/i,
  /\bproposal\b/i,
  /\bbudget\b/i,
];

function normalizeWhitespace(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function cleanupExtractedValue(value: string) {
  return normalizeWhitespace(value.replace(/^[\s:,-]+/, '').replace(/[.?!\s]+$/, ''));
}

function formatScaleValue(amount: number, scale?: string) {
  switch (scale) {
    case 'k':
    case 'thousand':
      return Math.floor(amount * 1_000);
    case 'm':
    case 'mn':
    case 'million':
      return Math.floor(amount * 1_000_000);
    case 'b':
    case 'bn':
    case 'billion':
      return Math.floor(amount * 1_000_000_000);
    case 'lakh':
    case 'lakhs':
    case 'lac':
    case 'lacs':
      return Math.floor(amount * 100_000);
    case 'crore':
    case 'crores':
    case 'cr':
      return Math.floor(amount * 10_000_000);
    default:
      return Math.floor(amount);
  }
}

function extractTrailingPhrase(message: string, patterns: RegExp[]) {
  for (const pattern of patterns) {
    const match = message.match(pattern);
    const extracted = match?.[1] ? cleanupExtractedValue(match[1]) : '';
    if (extracted.length > 5) {
      return extracted;
    }
  }

  return undefined;
}

function extractTimeline(message: string) {
  const lower = message.toLowerCase();
  const patterns = [
    { pattern: /\bnext\s+(\d+\s+(?:day|days|week|weeks|month|months))\b/i, format: (value: string) => `next ${value}` },
    { pattern: /\bin\s+the\s+next\s+(\d+\s+(?:day|days|week|weeks|month|months))\b/i, format: (value: string) => `next ${value}` },
    { pattern: /\b(within|in)\s+(\d+\s+(?:day|days|week|weeks|month|months))\b/i, format: (_: string, match: RegExpMatchArray) => match[2] },
    { pattern: /\b(asap|immediately|this week|this month|next month|this quarter|next quarter)\b/i, format: (value: string) => value.toLowerCase() },
  ];

  for (const entry of patterns) {
    const match = lower.match(entry.pattern);
    if (!match) continue;
    return cleanupExtractedValue(entry.format(match[1] || match[0], match));
  }

  return undefined;
}

function extractAutomationLevel(message: string) {
  const lower = message.toLowerCase();

  if (/\b(spreadsheet|manual|manually|not automated|no automation|copy[- ]paste)\b/.test(lower)) {
    return 'manual';
  }

  if (/\b(partly automated|partial automation|semi[- ]automated|some automation)\b/.test(lower)) {
    return 'partial';
  }

  if (/\b(hubspot|salesforce|crm|zapier|make\.com|automated workflow|automation)\b/.test(lower)) {
    return 'existing';
  }

  return undefined;
}

export function countQualificationSignals(memory: InboundChatMemory) {
  const signals = [
    memory.industry,
    memory.goal,
    memory.revenue,
    memory.mainProblem,
    memory.automationLevel,
    memory.timeline,
    memory.company,
  ];

  return signals.filter((value) => typeof value === 'string' && value.trim().length > 0).length;
}

export function calculateInboundIntentScore(
  memory: InboundChatMemory,
  latestMessage = ''
) {
  let score = Math.max(0, Math.min(10, Number(memory.intentScore || 0)));
  const normalizedMessage = latestMessage.toLowerCase();
  const qualificationSignals = countQualificationSignals(memory);

  score = Math.max(score, Math.min(qualificationSignals * 2, 6));

  if (urgencyPatterns.some((pattern) => pattern.test(normalizedMessage) || (memory.timeline ? pattern.test(memory.timeline) : false))) {
    score += 2;
  }

  if (highIntentPatterns.some((pattern) => pattern.test(normalizedMessage))) {
    score += 2;
  }

  if (memory.automationLevel === 'manual') {
    score += 1;
  }

  return Math.min(score, 10);
}

function messageNeedsClarification(message: string) {
  const normalized = normalizeWhitespace(message).toLowerCase();
  if (normalized.length < 12) {
    return true;
  }

  return clarificationPatterns.some((pattern) => pattern.test(normalized));
}

export function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseChatMarkdown(text: string) {
  const codeSegments: string[] = [];
  let parsed = escapeHtml(text).replace(/`([^`]+)`/g, (_, code: string) => {
    const token = `%%CODE_${codeSegments.length}%%`;
    codeSegments.push(`<code class="bg-white/10 px-1 rounded text-xs">${code}</code>`);
    return token;
  });

  parsed = parsed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  parsed = parsed.replace(/__(.+?)__/g, '<strong>$1</strong>');
  parsed = parsed.replace(/\*(?!\*)(.+?)\*/g, '<em>$1</em>');
  parsed = parsed.replace(/_(?!_)(.+?)_/g, '<em>$1</em>');
  parsed = parsed.replace(/\n/g, '<br />');

  return codeSegments.reduce(
    (html, codeSegment, index) => html.replace(`%%CODE_${index}%%`, codeSegment),
    parsed
  );
}

export function shouldRequestContactDetails(
  content: string,
  context?: { memory?: InboundChatMemory; latestMessage?: string }
) {
  const normalized = content.toLowerCase();
  const contactRequestPatterns = [
    /personalized strategy.*(?:get|share).*(?:details|email|contact)/i,
    /can i get your (?:details|email|contact information)/i,
    /what(?:'|’)s the best email/i,
    /share (?:your )?(?:name|company|email)/i,
    /send (?:you )?(?:a )?(?:personalized strategy|blueprint).*(?:email|details)/i,
  ];

  const modelAsked = contactRequestPatterns.some((pattern) => pattern.test(normalized));
  if (!modelAsked) return false;

  if (!context?.memory) {
    return true;
  }

  const memory = context?.memory || {};
  const qualificationSignals = countQualificationSignals(memory);
  const intentScore = calculateInboundIntentScore(memory, context?.latestMessage || '');

  if (qualificationSignals === 0 && !context?.latestMessage) {
    return true;
  }

  return qualificationSignals >= 3 || (qualificationSignals >= 2 && intentScore >= 5);
}

export function buildConsultantStreamMeta(
  content: string,
  context?: { memory?: InboundChatMemory; latestMessage?: string }
): ConsultantStreamMeta {
  const memory = context?.memory || {};
  return {
    requestContactDetails: shouldRequestContactDetails(content, context),
    qualificationSignals: countQualificationSignals(memory),
    needsClarification: messageNeedsClarification(context?.latestMessage || ''),
  };
}

export function extractRevenueValue(message: string) {
  if (!revenueSignalPattern.test(message)) {
    return undefined;
  }

  const amountMatch = message.match(revenueAmountPattern);
  if (!amountMatch) {
    return undefined;
  }

  const [, rawAmount, rawScale] = amountMatch;
  const amount = Number.parseFloat(rawAmount.replace(/,/g, ''));
  if (Number.isNaN(amount)) {
    return undefined;
  }

  return String(formatScaleValue(amount, rawScale?.toLowerCase()));
}

export function deriveMemoryUpdatesFromMessage(
  message: string,
  currentMemory: InboundChatMemory = {}
) {
  const lower = message.toLowerCase();
  const updates: Partial<InboundChatMemory> = {};

  const revenue = extractRevenueValue(message);
  if (revenue) {
    updates.revenue = revenue;
  } else if (revenueSignalPattern.test(message)) {
    updates.revenue = normalizeWhitespace(message);
  }

  const mainProblem = extractTrailingPhrase(message, [
    /(?:biggest\s+)?problem\s*(?:is|:)?\s*(.+)$/i,
    /(?:biggest\s+)?challenge\s*(?:is|:)?\s*(.+)$/i,
    /(?:biggest\s+)?issue\s*(?:is|:)?\s*(.+)$/i,
    /struggling with\s+(.+)$/i,
    /stuck on\s+(.+)$/i,
  ]);
  if (mainProblem) {
    updates.mainProblem = mainProblem;
  }

  if (!currentMemory.industry) {
    const industry = industryPatterns.find(({ patterns }) =>
      patterns.some((pattern) => lower.includes(pattern))
    );
    if (industry) {
      updates.industry = industry.label;
    }
  }

  const goal = extractTrailingPhrase(message, [
    /(?:goal|objective|aim)\s*(?:is|:)?\s*(.+)$/i,
    /want to\s+(.+)$/i,
    /looking to\s+(.+)$/i,
  ]);
  if (goal) {
    updates.goal = goal;
  }

  const timeline = extractTimeline(message);
  if (timeline) {
    updates.timeline = timeline;
  }

  const automationLevel = extractAutomationLevel(message);
  if (automationLevel) {
    updates.automationLevel = automationLevel;
  }

  return updates;
}

export function buildChatLeadPayload(input: {
  form: ChatLeadFormInput;
  memory: InboundChatMemory;
  messages: InboundChatMessage[];
}) {
  const { form, memory, messages } = input;

  return {
    name: form.name.trim(),
    email: form.email.trim(),
    phone_number: form.phone?.trim() || undefined,
    company: form.company?.trim() || undefined,
    industry: memory.industry,
    revenue: memory.revenue,
    intentScore: memory.intentScore ?? 0,
    messages,
    product_type: form.projectType || undefined,
    mainProblem: memory.mainProblem || undefined,
    website: form.website?.trim() || undefined,
    timeline: form.timeline || undefined,
    source: 'chatbot',
  };
}
