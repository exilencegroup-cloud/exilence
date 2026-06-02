export type EmailReplyClassification =
  | 'interested'
  | 'not_now'
  | 'not_interested'
  | 'question'
  | 'wrong_person'
  | 'other';

export interface EmailReplySignals {
  wrongPerson: boolean;
  stakeholderEmails: string[];
  ambiguous: boolean;
  asksForLater: boolean;
  asksQuestion: boolean;
  readyToMeet: boolean;
  negative: boolean;
}

export interface EmailReplyAnalysis {
  classification: EmailReplyClassification;
  shouldAutoRespond: boolean;
  shouldAutoTransition: boolean;
  followUpDays?: number;
  reason: string;
  signals: EmailReplySignals;
}

const VALID_CLASSIFICATIONS: EmailReplyClassification[] = [
  'interested',
  'not_now',
  'not_interested',
  'question',
  'wrong_person',
  'other',
];

const EMAIL_PATTERN = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const WRONG_PERSON_PATTERNS = [
  /\bnot the right person\b/i,
  /\bwrong person\b/i,
  /\bi am not the right (?:contact|person)\b/i,
  /\bno longer with\b/i,
  /\bplease loop in\b/i,
  /\bplease contact\b/i,
  /\breach out to\b/i,
  /\bforward this to\b/i,
];
const NEGATIVE_PATTERNS = [
  /\bunsubscribe\b/i,
  /\bremove me\b/i,
  /\bstop emailing\b/i,
  /\bdo not contact\b/i,
  /\bnot interested\b/i,
  /\bno thanks\b/i,
  /\bno thank you\b/i,
  /\bpass\b/i,
];
const NOT_NOW_PATTERNS = [
  /\bnot now\b/i,
  /\bnext month\b/i,
  /\bnext quarter\b/i,
  /\bthis quarter\b/i,
  /\blater\b/i,
  /\bbusy\b/i,
  /\bcircle back\b/i,
  /\bfollow up\b/i,
  /\breach out again\b/i,
  /\bsend later\b/i,
  /\bafter\b/i,
];
const QUESTION_PATTERNS = [
  /\?/,
  /\bhow\b/i,
  /\bwhat\b/i,
  /\bwhen\b/i,
  /\bwhere\b/i,
  /\bwhy\b/i,
  /\bpricing\b/i,
  /\bcost\b/i,
  /\btimeline\b/i,
  /\bintegrate\b/i,
  /\bdetails\b/i,
];
const INTEREST_PATTERNS = [
  /\bcall\b/i,
  /\bmeet\b/i,
  /\bmeeting\b/i,
  /\bdemo\b/i,
  /\bbook\b/i,
  /\bschedule\b/i,
  /\binterested\b/i,
  /\bsounds good\b/i,
  /\blet'?s talk\b/i,
  /\bsend details\b/i,
];

function normalizeClassification(value: string): EmailReplyClassification {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
    .replace(/[^a-z_]/g, '') as EmailReplyClassification;
  return VALID_CLASSIFICATIONS.includes(normalized) ? normalized : 'other';
}

function extractStakeholderEmails(emailContent: string, senderEmail?: string) {
  const matches = emailContent.match(EMAIL_PATTERN) || [];
  const normalizedSender = senderEmail?.toLowerCase();
  return Array.from(
    new Set(
      matches
        .map((email) => email.toLowerCase())
        .filter((email) => email !== normalizedSender)
    )
  );
}

function inferFollowUpDays(emailContent: string) {
  const content = emailContent.toLowerCase();
  const explicitDelay = content.match(/\b(?:in|after)\s+(\d+)\s*(day|days|week|weeks|month|months)\b/i);
  if (explicitDelay) {
    const count = Number(explicitDelay[1]);
    const unit = explicitDelay[2].toLowerCase();

    if (unit.startsWith('day')) return count;
    if (unit.startsWith('week')) return count * 7;
    if (unit.startsWith('month')) return count * 30;
  }

  if (/\bnext quarter\b/i.test(content)) return 90;
  if (/\bthis quarter\b/i.test(content)) return 45;
  if (/\bnext month\b/i.test(content)) return 30;
  if (/\bnext week\b/i.test(content)) return 7;
  if (/\blater\b/i.test(content) || /\bfollow up\b/i.test(content) || /\bcircle back\b/i.test(content)) {
    return 14;
  }

  return undefined;
}

function buildSignals(emailContent: string, senderInfo: { email?: string } = {}): EmailReplySignals {
  const stakeholderEmails = extractStakeholderEmails(emailContent, senderInfo.email);
  const wrongPerson = WRONG_PERSON_PATTERNS.some((pattern) => pattern.test(emailContent));
  const negative = NEGATIVE_PATTERNS.some((pattern) => pattern.test(emailContent));
  const asksForLater = NOT_NOW_PATTERNS.some((pattern) => pattern.test(emailContent));
  const asksQuestion = QUESTION_PATTERNS.some((pattern) => pattern.test(emailContent));
  const readyToMeet = INTEREST_PATTERNS.some((pattern) => pattern.test(emailContent));
  const normalized = emailContent.trim().toLowerCase();
  const ambiguous =
    normalized.length <= 20 &&
    /\b(maybe|thanks|thank you|okay|ok|sure)\b/i.test(normalized) &&
    !asksQuestion &&
    !readyToMeet &&
    !asksForLater &&
    !negative &&
    !wrongPerson;

  return {
    wrongPerson: wrongPerson || stakeholderEmails.length > 0,
    stakeholderEmails,
    ambiguous,
    asksForLater,
    asksQuestion,
    readyToMeet,
    negative,
  };
}

function buildAnalysis(
  classification: EmailReplyClassification,
  reason: string,
  signals: EmailReplySignals,
  followUpDays?: number
): EmailReplyAnalysis {
  if (signals.wrongPerson || classification === 'wrong_person') {
    return {
      classification: 'wrong_person',
      shouldAutoRespond: false,
      shouldAutoTransition: false,
      reason,
      signals,
    };
  }

  if (signals.ambiguous) {
    return {
      classification: 'other',
      shouldAutoRespond: false,
      shouldAutoTransition: false,
      reason,
      signals,
    };
  }

  if (classification === 'not_interested') {
    return {
      classification,
      shouldAutoRespond: true,
      shouldAutoTransition: true,
      reason,
      signals,
    };
  }

  if (classification === 'not_now') {
    return {
      classification,
      shouldAutoRespond: true,
      shouldAutoTransition: true,
      followUpDays,
      reason,
      signals,
    };
  }

  if (classification === 'interested' || classification === 'question') {
    return {
      classification,
      shouldAutoRespond: true,
      shouldAutoTransition: true,
      reason,
      signals,
    };
  }

  return {
    classification,
    shouldAutoRespond: false,
    shouldAutoTransition: false,
    reason,
    signals,
  };
}

export function analyzeEmailReplyHeuristic(
  emailContent: string,
  senderInfo: { name?: string; email?: string } = {}
): EmailReplyAnalysis {
  const content = emailContent.trim();
  const signals = buildSignals(content, senderInfo);
  const followUpDays = inferFollowUpDays(content);

  if (signals.wrongPerson) {
    return buildAnalysis('wrong_person', 'Reply appears to redirect us to a different stakeholder.', signals);
  }

  if (signals.negative) {
    return buildAnalysis('not_interested', 'Reply explicitly opts out or declines interest.', signals);
  }

  if (signals.asksForLater) {
    return buildAnalysis('not_now', 'Reply asks us to come back later.', signals, followUpDays);
  }

  if (signals.asksQuestion) {
    return buildAnalysis('question', 'Reply asks for additional information.', signals);
  }

  if (signals.readyToMeet) {
    return buildAnalysis('interested', 'Reply shows clear meeting or next-step intent.', signals);
  }

  if (signals.ambiguous) {
    return buildAnalysis('other', 'Reply is too ambiguous for a safe automatic response.', signals);
  }

  return buildAnalysis('other', 'Reply does not safely match an automated path.', signals);
}

function normalizeAnalysis(value: any, fallback: EmailReplyAnalysis): EmailReplyAnalysis {
  const classification = normalizeClassification(String(value?.classification || 'other'));
  const followUpDays =
    typeof value?.followUpDays === 'number' && Number.isFinite(value.followUpDays)
      ? Math.max(1, Math.round(value.followUpDays))
      : fallback.followUpDays;

  return buildAnalysis(
    classification,
    typeof value?.reason === 'string' && value.reason.trim().length > 0
      ? value.reason.trim()
      : fallback.reason,
    {
      ...fallback.signals,
      wrongPerson: Boolean(value?.signals?.wrongPerson ?? fallback.signals.wrongPerson),
      stakeholderEmails: Array.isArray(value?.signals?.stakeholderEmails)
        ? value.signals.stakeholderEmails.filter((entry: unknown) => typeof entry === 'string')
        : fallback.signals.stakeholderEmails,
      ambiguous: Boolean(value?.signals?.ambiguous ?? fallback.signals.ambiguous),
      asksForLater: Boolean(value?.signals?.asksForLater ?? fallback.signals.asksForLater),
      asksQuestion: Boolean(value?.signals?.asksQuestion ?? fallback.signals.asksQuestion),
      readyToMeet: Boolean(value?.signals?.readyToMeet ?? fallback.signals.readyToMeet),
      negative: Boolean(value?.signals?.negative ?? fallback.signals.negative),
    },
    followUpDays
  );
}

export async function analyzeEmailReply(
  emailContent: string,
  senderInfo: { name?: string; email?: string } = {}
): Promise<EmailReplyAnalysis> {
  const fallback = analyzeEmailReplyHeuristic(emailContent, senderInfo);
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return fallback;

  try {
    const prompt = `Review this inbound sales reply from ${senderInfo.name || senderInfo.email || 'a lead'}.

Reply:
"${emailContent.slice(0, 6000)}"

Return JSON with:
- classification: interested | not_now | not_interested | question | wrong_person | other
- reason: one short sentence
- followUpDays: integer or null
- signals: {
  wrongPerson: boolean,
  stakeholderEmails: string[],
  ambiguous: boolean,
  asksForLater: boolean,
  asksQuestion: boolean,
  readyToMeet: boolean,
  negative: boolean
}

Rules:
- If the reply is wrong-person or only redirects us to another stakeholder/contact, use classification "wrong_person".
- If the reply is ambiguous, use classification "other".
- If the reply asks us to loop in another person, include those email addresses.
- Prefer safe automation; do not force optimism.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You classify sales email replies for safe automation. Return valid JSON only.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.1,
        max_tokens: 250,
      }),
    });

    if (!response.ok) return fallback;

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';
    const jsonStart = raw.indexOf('{');
    const jsonEnd = raw.lastIndexOf('}');
    if (jsonStart === -1 || jsonEnd === -1) return fallback;

    const parsed = JSON.parse(raw.slice(jsonStart, jsonEnd + 1));
    return normalizeAnalysis(parsed, fallback);
  } catch (error) {
    console.error('Email reply analysis fallback:', error);
    return fallback;
  }
}

export function classifyEmailReplyHeuristic(emailContent: string): EmailReplyClassification {
  return analyzeEmailReplyHeuristic(emailContent).classification;
}

export async function classifyEmailReply(
  emailContent: string,
  senderInfo: { name?: string; email?: string } = {}
): Promise<EmailReplyClassification> {
  const analysis = await analyzeEmailReply(emailContent, senderInfo);
  return analysis.classification;
}
