import type { Contract, Lead, Quote } from './database';
import {
  BRAND,
  appBaseUrl as resolveAppBaseUrl,
  brandDocumentTheme,
  escapeHtml,
  formatCurrencyUsd,
  logoUrl,
} from './brandSystem';

export interface BrandedDocumentSection {
  heading: string;
  body: string[];
}

export interface BrandedDocumentSpec {
  type: 'quote' | 'contract';
  title: string;
  subtitle: string;
  eyebrow: string;
  recipientName: string;
  recipientCompany?: string;
  footerNote: string;
  sections: BrandedDocumentSection[];
}

export function appBaseUrl() {
  return resolveAppBaseUrl();
}

export const documentBrand = {
  company: BRAND.displayName,
  tagline: BRAND.tagline,
  email: BRAND.contactEmail,
  phone: BRAND.phone,
  website: BRAND.website,
  logoUrl: logoUrl(),
  colors: {
    bg: brandDocumentTheme.bg,
    panel: brandDocumentTheme.panel,
    border: brandDocumentTheme.border,
    text: brandDocumentTheme.text,
    muted: brandDocumentTheme.muted,
    primary: brandDocumentTheme.accent,
    secondary: brandDocumentTheme.muted,
    accent: brandDocumentTheme.accent,
  },
} as const;

function formatCurrency(amount: number) {
  return formatCurrencyUsd(amount);
}

function formatDate(value?: string) {
  if (!value) return 'TBD';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function buildQuoteSummaryLines(quote: Quote) {
  const summary = [
    `Proposal total: ${formatCurrency(quote.total || quote.amount || 0)}`,
    `Valid until: ${formatDate(quote.valid_until)}`,
  ];

  if (quote.notes) {
    summary.push(`Commercial notes: ${quote.notes}`);
  }

  return summary;
}

function buildQuoteItemsLines(quote: Quote) {
  const items = Array.isArray(quote.items) ? quote.items : [];
  if (items.length === 0) {
    return ['Line items will be confirmed in the final scope review.'];
  }

  return items.map((item: any) => {
    const quantity = Number(item.quantity || 1);
    const unitPrice = Number(item.unit_price || 0);
    const total = Number(item.total || quantity * unitPrice);
    const description = item.description ? ` - ${item.description}` : '';
    return `${item.name || 'Service'}${description} | Qty ${quantity} | ${formatCurrency(unitPrice)} each | ${formatCurrency(total)}`;
  });
}

export function buildQuoteDocumentSpec(input: { quote: Quote; lead: Lead }): BrandedDocumentSpec {
  const { quote, lead } = input;
  const title = quote.title || `Exilence Proposal`;

  return {
    type: 'quote',
    eyebrow: 'Proposal',
    title,
    subtitle: quote.description || 'Custom AI implementation proposal prepared for review.',
    recipientName: lead.name,
    recipientCompany: lead.company,
    footerNote: 'Prepared for commercial review. Scope, timing, and next steps can be refined before kickoff.',
    sections: [
      {
        heading: 'Commercial Summary',
        body: buildQuoteSummaryLines(quote),
      },
      {
        heading: 'Scope Breakdown',
        body: buildQuoteItemsLines(quote),
      },
      {
        heading: 'Commercial Structure',
        body: [
          `Subtotal: ${formatCurrency(quote.subtotal || 0)}`,
          `Discount: ${formatCurrency(quote.discount || 0)}`,
          `Tax: ${formatCurrency(quote.tax || 0)}`,
          `Final investment: ${formatCurrency(quote.total || quote.amount || 0)}`,
        ],
      },
    ],
  };
}

export function buildContractDocumentSpec(input: { contract: Contract; lead: Lead; quote?: Quote | null }): BrandedDocumentSpec {
  const { contract, lead, quote } = input;
  const quoteTitle = quote?.title || 'Exilence implementation agreement';
  const investment = quote ? formatCurrency(quote.total || quote.amount || 0) : 'As agreed in proposal';

  return {
    type: 'contract',
    eyebrow: 'Agreement Packet',
    title: `Exilence Services Agreement`,
    subtitle: `Commercial agreement for ${quoteTitle}.`,
    recipientName: lead.name,
    recipientCompany: lead.company,
    footerNote: 'This agreement packet is prepared for signature review and onboarding readiness.',
    sections: [
      {
        heading: 'Agreement Summary',
        body: [
          `Contract status: ${contract.status || 'draft'}`,
          `Proposal reference: ${quoteTitle}`,
          `Commercial value: ${investment}`,
        ],
      },
      {
        heading: 'Included Commitments',
        body: [
          'Defined implementation scope, project milestones, and delivery expectations.',
          'Mutual responsibilities covering communication, access, and approvals.',
          'Commercial terms, payment structure, and post-launch support expectations.',
        ],
      },
      {
        heading: 'Next Steps',
        body: [
          'Review the agreement packet with your internal stakeholders.',
          'Approve any wording adjustments through your Exilence point of contact before signing.',
          'After signature, Exilence will confirm the implementation owner, kickoff plan, and onboarding checklist.',
        ],
      },
    ],
  };
}

export function buildDocumentLink(
  documentType: 'quotes' | 'contracts',
  documentId: string,
  format: 'html' | 'pdf' = 'html'
) {
  return `${appBaseUrl()}/api/documents/${documentType}/${documentId}?format=${format}`;
}

export function buildBrandedDocumentHtml(spec: BrandedDocumentSpec) {
  const { colors } = documentBrand;
  const sectionsHtml = spec.sections
    .map(
      (section) => `
        <section class="section">
          <h2>${escapeHtml(section.heading)}</h2>
          <ul>
            ${section.body.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
          </ul>
        </section>
      `
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(spec.title)} | ${documentBrand.company}</title>
    <style>
      :root {
        color-scheme: dark;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Arial, Helvetica, sans-serif;
        background: ${colors.bg};
        color: ${colors.text};
        padding: 48px;
      }
      .page {
        max-width: 920px;
        margin: 0 auto;
        background: linear-gradient(180deg, rgba(18,22,32,0.98), rgba(11,13,18,1));
        border: 1px solid ${colors.border};
        border-radius: 24px;
        overflow: hidden;
      }
      .hero {
        padding: 40px 48px 32px;
        border-bottom: 1px solid ${colors.border};
        background: ${colors.panel};
      }
      .brand {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        margin-bottom: 28px;
      }
      .brand img {
        width: 140px;
        height: auto;
      }
      .eyebrow {
        color: ${colors.muted};
        text-transform: uppercase;
        letter-spacing: 0.08em;
        font-size: 12px;
        margin-bottom: 10px;
      }
      h1 {
        font-size: 38px;
        line-height: 1.1;
        margin: 0 0 12px;
      }
      .subtitle {
        font-size: 16px;
        line-height: 1.7;
        color: ${colors.muted};
        max-width: 720px;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        margin-top: 28px;
      }
      .meta-card {
        border: 1px solid ${colors.border};
        border-radius: 16px;
        padding: 16px 18px;
        background: rgba(255,255,255,0.02);
      }
      .meta-label {
        color: ${colors.muted};
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        margin-bottom: 8px;
      }
      .meta-value {
        font-size: 16px;
        font-weight: 700;
      }
      .content {
        padding: 32px 48px 40px;
      }
      .section + .section {
        margin-top: 28px;
      }
      h2 {
        margin: 0 0 14px;
        font-size: 18px;
        color: ${colors.accent};
      }
      ul {
        margin: 0;
        padding-left: 20px;
        color: ${colors.muted};
      }
      li {
        margin: 0 0 10px;
        line-height: 1.65;
      }
      .footer {
        padding: 24px 48px 36px;
        border-top: 1px solid ${colors.border};
        color: ${colors.muted};
        font-size: 13px;
        line-height: 1.7;
      }
      .contact-line {
        margin-top: 10px;
      }
      @media print {
        body {
          background: white;
          color: black;
          padding: 0;
        }
        .page {
          border: none;
          border-radius: 0;
        }
      }
    </style>
  </head>
  <body>
    <main class="page">
      <header class="hero">
        <div class="brand">
          <img src="${documentBrand.logoUrl}" alt="${documentBrand.company}" />
          <div>
            <div class="eyebrow">${escapeHtml(spec.eyebrow)}</div>
            <div class="subtitle">${escapeHtml(documentBrand.tagline)}</div>
          </div>
        </div>
        <h1>${escapeHtml(spec.title)}</h1>
        <div class="subtitle">${escapeHtml(spec.subtitle)}</div>
        <div class="meta">
          <div class="meta-card">
            <div class="meta-label">Prepared For</div>
            <div class="meta-value">${escapeHtml(spec.recipientName)}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Company</div>
            <div class="meta-value">${escapeHtml(spec.recipientCompany || 'Private')}</div>
          </div>
          <div class="meta-card">
            <div class="meta-label">Prepared By</div>
            <div class="meta-value">${escapeHtml(documentBrand.company)}</div>
          </div>
        </div>
      </header>
      <section class="content">
        ${sectionsHtml}
      </section>
      <footer class="footer">
        <div>${escapeHtml(spec.footerNote)}</div>
        <div class="contact-line">
          ${escapeHtml(documentBrand.email)} | ${escapeHtml(documentBrand.phone)} | ${escapeHtml(documentBrand.website)}
        </div>
      </footer>
    </main>
  </body>
</html>`;
}
