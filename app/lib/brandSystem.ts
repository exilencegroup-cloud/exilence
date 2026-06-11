export const BRAND = {
  name: 'EXILENCE',
  displayName: 'Exilence',
  tagline: 'AI-First Development Company',
  promise: 'Engineering growth machines',
  contactEmail: 'exilencegroup@gmail.com',
  calendlyUrl: 'https://calendly.com/exilence/30min',
  phone: '+91 9313020476',
  website: 'https://exilence.tech',
  logoPath: '/logo.png',
  colors: {
    background: '#0B0B0C',
    surface: '#111111',
    surfaceAlt: '#18181B',
    text: '#FFFFFF',
    muted: '#A1A1AA',
    border: '#27272A',
    accent: '#FFFFFF',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
  },
} as const;

export const brandDocumentTheme = {
  bg: BRAND.colors.background,
  panel: BRAND.colors.surface,
  panelAlt: BRAND.colors.surfaceAlt,
  border: BRAND.colors.border,
  text: BRAND.colors.text,
  muted: BRAND.colors.muted,
  accent: BRAND.colors.accent,
  success: BRAND.colors.success,
  warning: BRAND.colors.warning,
} as const;

export interface BrandedEmailCta {
  label: string;
  url: string;
}

export interface BrandedEmailInput {
  subject: string;
  title: string;
  preheader?: string;
  eyebrow?: string;
  recipientName?: string;
  bodyHtml: string;
  cta?: BrandedEmailCta;
  secondaryCta?: BrandedEmailCta;
  footerNote?: string;
}

export interface BrandedEmailOutput {
  subject: string;
  html: string;
  text: string;
}

export interface DiscordApprovalEmbedInput {
  title: string;
  description: string;
  reviewUrl?: string;
  status?: 'proposal' | 'contract' | 'kickoff' | 'automation';
  fields: Array<{
    name: string;
    value?: string | number | null;
    inline?: boolean;
  }>;
}

export function appBaseUrl() {
  return BRAND.website;
}

export function logoUrl() {
  return `${appBaseUrl().replace(/\/$/, '')}${BRAND.logoPath}`;
}

function normalizeAppBaseUrl(value: unknown) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;

  try {
    const url = new URL(candidate);
    const host = url.hostname.toLowerCase();
    if (isUnsafeEmailHost(host)) return '';
    return url.origin;
  } catch {
    return '';
  }
}

function safeEmailLinkUrl(value: string) {
  const raw = String(value || '').trim();
  if (!raw) return BRAND.website;
  if (/^mailto:/i.test(raw)) return raw;

  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : raw.startsWith('/')
      ? `${BRAND.website}${raw}`
      : `https://${raw}`;

  try {
    const url = new URL(candidate);
    if (isUnsafeEmailHost(url.hostname.toLowerCase())) return BRAND.website;
    if (url.hostname.toLowerCase() === new URL(BRAND.website).hostname && !isKnownPublicWebsitePath(url.pathname)) {
      return BRAND.website;
    }
    return url.href;
  } catch {
    return BRAND.website;
  }
}

const KNOWN_PUBLIC_WEBSITE_PATHS = new Set([
  '/',
  '/about',
  '/contact',
  '/industries',
  '/services',
  '/services/ai-brand-digital-experience',
  '/services/ai-product-architecture',
  '/services/autonomous-agent-systems',
  '/services/autonomous-growth-systems',
  '/services/intelligence-decision-systems',
  '/services/revenue-acceleration',
  '/work',
  '/case-study',
]);

function isKnownPublicWebsitePath(pathname: string) {
  const normalized = `/${String(pathname || '/').replace(/^\/+|\/+$/g, '')}`;
  return KNOWN_PUBLIC_WEBSITE_PATHS.has(normalized === '/.' ? '/' : normalized);
}

function safeEmailButtonLabel(value: string) {
  const label = String(value || '').replace(/\s+/g, ' ').trim();
  if (!label) return 'Start Conversation';

  const lower = label.toLowerCase();
  if (lower.includes('proposal') || lower.includes('quote')) return 'Review Proposal';
  if (lower.includes('strategy') && (lower.includes('call') || lower.includes('session'))) return 'Book a Strategy Call';
  if (lower.includes('demo')) return 'Book Demo';
  if (lower.includes('meeting') || lower.includes('call') || lower.includes('meet')) return 'Book a Call';
  if (lower.includes('audit')) return lower.includes('growth') ? 'Request AI Growth Audit' : 'Request AI Audit';
  if (lower.includes('reply')) return 'Reply to Exilence';
  if (isQuestionLikeCta(label) || label.length > 36) return 'Start Conversation';

  return label;
}

function isQuestionLikeCta(value: string) {
  return (
    value.endsWith('?') ||
    /^(open to|would it|would you|can i|can we|should we|interested in)\b/i.test(value)
  );
}

function isUnsafeEmailHost(host: string) {
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.vercel.app') ||
    host === 'vercel.app' ||
    host === 'exilence.app' ||
    host.endsWith('.exilence.app')
  );
}

export function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHtmlToText(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/li>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+\n/g, '\n')
    .replace(/\n\s+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function buildBrandedEmailText(input: BrandedEmailInput) {
  const lines = [
    BRAND.name,
    input.title,
    '',
    input.recipientName ? `Hi ${input.recipientName},` : '',
    stripHtmlToText(input.bodyHtml),
    input.cta ? `${safeEmailButtonLabel(input.cta.label)}: ${safeEmailLinkUrl(input.cta.url)}` : '',
    input.secondaryCta ? `${safeEmailButtonLabel(input.secondaryCta.label)}: ${safeEmailLinkUrl(input.secondaryCta.url)}` : '',
    '',
    BRAND.promise,
    `${BRAND.website} | ${BRAND.contactEmail}`,
  ];

  return lines.filter((line) => line !== '').join('\n');
}

export function buildBrandedEmail(input: BrandedEmailInput): BrandedEmailOutput {
  const preheader = input.preheader || input.title;
  const eyebrow = input.eyebrow || BRAND.promise;
  const footerNote = input.footerNote || 'You are receiving this because you started a conversation with Exilence.';
  const ctaUrl = input.cta ? safeEmailLinkUrl(input.cta.url) : '';
  const secondaryCtaUrl = input.secondaryCta ? safeEmailLinkUrl(input.secondaryCta.url) : '';
  const ctaLabel = input.cta ? safeEmailButtonLabel(input.cta.label) : '';
  const secondaryCtaLabel = input.secondaryCta ? safeEmailButtonLabel(input.secondaryCta.label) : '';
  const ctaHtml = input.cta
    ? `<a class="button" href="${escapeHtml(ctaUrl)}">${escapeHtml(ctaLabel)}</a>`
    : '';
  const secondaryCtaHtml = input.secondaryCta
    ? `<a class="secondary-link" href="${escapeHtml(secondaryCtaUrl)}">${escapeHtml(secondaryCtaLabel)}</a>`
    : '';

  const greeting = input.recipientName
    ? `<p class="greeting">Hi ${escapeHtml(input.recipientName)},</p>`
    : '';

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(input.subject)}</title>
    <style>
      body {
        margin: 0;
        padding: 0;
        background: ${BRAND.colors.background};
        color: ${BRAND.colors.text};
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
      }
      .preheader {
        display: none;
        max-height: 0;
        overflow: hidden;
        opacity: 0;
      }
      .shell {
        width: 100%;
        background: ${BRAND.colors.background};
        padding: 28px 12px;
      }
      .container {
        max-width: 640px;
        margin: 0 auto;
        background: ${BRAND.colors.surface};
        border: 1px solid ${BRAND.colors.border};
        border-radius: 14px;
        overflow: hidden;
      }
      .header {
        padding: 32px 34px 26px;
        border-bottom: 1px solid ${BRAND.colors.border};
        background: ${BRAND.colors.surface};
      }
      .brand-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 18px;
      }
      .logo {
        max-width: 142px;
        height: auto;
      }
      .brand-name {
        color: ${BRAND.colors.text};
        font-size: 13px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        text-align: right;
      }
      .eyebrow {
        color: ${BRAND.colors.muted};
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        margin: 26px 0 10px;
      }
      h1 {
        margin: 0;
        color: ${BRAND.colors.text};
        font-size: 28px;
        line-height: 1.18;
        letter-spacing: 0;
      }
      h2 {
        margin: 10px 0 8px;
        color: ${BRAND.colors.text};
        font-size: 20px;
        line-height: 1.3;
        letter-spacing: 0;
      }
      h3 {
        margin: 9px 0 8px;
        color: ${BRAND.colors.text};
        font-size: 16px;
        line-height: 1.35;
        letter-spacing: 0;
      }
      .content {
        padding: 32px 34px 36px;
      }
      .greeting,
      .content p,
      .content li {
        color: ${BRAND.colors.muted};
        font-size: 15px;
        line-height: 1.7;
      }
      .content strong,
      .content b {
        color: ${BRAND.colors.text};
      }
      .content ul {
        margin: 14px 0 20px;
        padding-left: 20px;
      }
      .panel {
        margin: 22px 0;
        padding: 18px 20px;
        border: 1px solid ${BRAND.colors.border};
        border-radius: 10px;
        background: ${BRAND.colors.surfaceAlt};
      }
      .section-label,
      .meta-line {
        color: ${BRAND.colors.muted};
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.12em;
        line-height: 1.5;
        text-transform: uppercase;
      }
      .content-card {
        margin: 0 0 12px;
        padding: 16px;
        border: 1px solid ${BRAND.colors.border};
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.035);
      }
      .content-card p {
        margin: 0 0 10px;
        font-size: 13px;
        line-height: 1.65;
      }
      .content-card ul {
        margin: 0;
        padding-left: 18px;
      }
      .content-card li {
        font-size: 13px;
        line-height: 1.65;
      }
      .divider {
        margin: 24px 0 22px;
        border-top: 1px solid ${BRAND.colors.border};
      }
      .muted-note {
        color: ${BRAND.colors.muted};
        font-size: 13px;
        line-height: 1.7;
      }
      .button {
        display: inline-block;
        margin: 24px 0 8px;
        padding: 14px 22px;
        border-radius: 8px;
        background: ${BRAND.colors.accent};
        color: ${BRAND.colors.background};
        font-size: 14px;
        font-weight: 700;
        text-decoration: none;
      }
      .secondary-link {
        display: block;
        margin-top: 12px;
        color: ${BRAND.colors.text};
        font-size: 13px;
      }
      .signature {
        margin-top: 28px;
        padding-top: 20px;
        border-top: 1px solid ${BRAND.colors.border};
        color: ${BRAND.colors.muted};
        font-size: 14px;
        line-height: 1.7;
      }
      .signature strong {
        color: ${BRAND.colors.text};
      }
      .footer {
        padding: 24px 34px 30px;
        border-top: 1px solid ${BRAND.colors.border};
        color: ${BRAND.colors.muted};
        font-size: 12px;
        line-height: 1.7;
      }
      .footer a {
        color: ${BRAND.colors.text};
        text-decoration: none;
      }
      @media (max-width: 560px) {
        .header,
        .content,
        .footer {
          padding-left: 22px;
          padding-right: 22px;
        }
        h1 {
          font-size: 23px;
        }
        h2 {
          font-size: 18px;
        }
        .brand-row {
          align-items: flex-start;
          flex-direction: column;
        }
        .brand-name {
          text-align: left;
        }
      }
    </style>
  </head>
  <body>
    <div class="preheader">${escapeHtml(preheader)}</div>
    <div class="shell">
      <main class="container">
        <header class="header">
          <div class="brand-row">
            <img class="logo" src="${escapeHtml(logoUrl())}" alt="${BRAND.name}" />
            <div class="brand-name">${BRAND.name}</div>
          </div>
          <div class="eyebrow">${escapeHtml(eyebrow)}</div>
          <h1>${escapeHtml(input.title)}</h1>
        </header>
        <section class="content">
          ${greeting}
          ${input.bodyHtml}
          ${ctaHtml}
          ${secondaryCtaHtml}
          <div class="signature">
            <strong>The Exilence Team</strong><br />
            ${BRAND.promise}<br />
            <a href="mailto:${BRAND.contactEmail}">${BRAND.contactEmail}</a>
          </div>
        </section>
        <footer class="footer">
          <div>${escapeHtml(footerNote)}</div>
          <div>${BRAND.website} &middot; <a href="mailto:${BRAND.contactEmail}">${BRAND.contactEmail}</a></div>
          <div>&copy; ${new Date().getFullYear()} ${BRAND.name}. All rights reserved.</div>
        </footer>
      </main>
    </div>
  </body>
</html>`;

  return {
    subject: input.subject,
    html,
    text: buildBrandedEmailText(input),
  };
}

export function formatCurrencyUsd(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function truncateDiscordValue(value: string, maxLength = 1000) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 3).trimEnd()}...`;
}

export function buildDiscordApprovalEmbed(input: DiscordApprovalEmbedInput) {
  const colorByStatus = {
    proposal: 0xFFFFFF,
    contract: 0xA1A1AA,
    kickoff: 0x10B981,
    automation: 0xF59E0B,
  } as const;

  return {
    title: `${BRAND.name} | ${input.title}`,
    description: input.description,
    color: colorByStatus[input.status || 'automation'],
    url: input.reviewUrl,
    thumbnail: {
      url: logoUrl(),
    },
    fields: input.fields
      .filter((field) => field.value !== undefined && field.value !== null && String(field.value).trim() !== '')
      .map((field) => ({
        name: field.name,
        value: truncateDiscordValue(String(field.value)),
        inline: Boolean(field.inline),
      })),
    footer: {
      text: `${BRAND.name} approval queue`,
    },
  };
}

export function brandDiscordApprovalContent(input: {
  label: string;
  leadName: string;
  approveCommand: string;
  rejectCommand: string;
  reviewUrl: string;
}) {
  return [
    `${BRAND.name} ${input.label}: ${input.leadName}`,
    `Approve: \`${input.approveCommand}\``,
    `Reject: \`${input.rejectCommand}\``,
    `Review Queue: ${input.reviewUrl}`,
  ].join('\n');
}
