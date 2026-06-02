import { notifyQuoteSent, notifyQuoteViewed } from './discordBotService';
import { db, type Lead } from './database';
import { buildDocumentLink } from './documentTemplates';

// Quote pricing configuration
const PRICING: Record<string, { basePrice: number; unit: 'fixed' | 'per_user' | 'per_month' }> = {
  'ai_consulting': { basePrice: 5000, unit: 'fixed' },
  'ai_development': { basePrice: 25000, unit: 'fixed' },
  'ai_integration': { basePrice: 15000, unit: 'fixed' },
  'ai_training': { basePrice: 3000, unit: 'per_user' },
  'ai_support': { basePrice: 2000, unit: 'per_month' },
  'ai_automation': { basePrice: 10000, unit: 'fixed' },
  'ai_analytics': { basePrice: 8000, unit: 'fixed' },
  'ai_chatbot': { basePrice: 12000, unit: 'fixed' },
  'ai_crm': { basePrice: 18000, unit: 'fixed' },
  'ai_marketing': { basePrice: 15000, unit: 'fixed' },
};

interface QuoteItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface GeneratedQuote {
  title: string;
  description: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes: string;
  validUntil: string;
  paymentTerms: string;
}

// Generate quote using AI
export async function generateQuote(leadId: string, transcript?: string): Promise<GeneratedQuote | null> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return null;

    // Check if we have strategy info
    if (!lead.strategy) {
      // Generate fallback quote
      return generateFallbackQuote(lead);
    }

    // Use AI to generate personalized quote
    const openaiKey = process.env.OPENAI_API_KEY;
    if (!openaiKey) {
      return generateFallbackQuote(lead);
    }

    // Build context - prioritize transcript if available
    let context = `Lead Information:
- Name: ${lead.name}
- Company: ${lead.company || 'Unknown'}
- Industry: ${lead.industry || 'Unknown'}
- Lead Score: ${lead.score}/10`;

    if (transcript) {
      context += `

Meeting Transcript (Primary Source):
${transcript}`;
    }

    context += `

Strategy Context:
- Business Summary: ${lead.strategy!.business_summary}
- Key Problems: ${lead.strategy!.key_problems.join(', ')}
- Recommended Systems: ${lead.strategy!.recommended_systems.join(', ')}
- Expected Outcomes: ${lead.strategy!.expected_outcomes.join(', ')}
- Implementation Phases: ${lead.strategy!.implementation_phases.join(', ')}
- Timeline: ${lead.strategy!.timeline}
- Investment Range: ${lead.strategy!.estimated_investment}`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are Exile, an AI Expert Agent at Exilence. Generate a detailed quote for a potential client.

${context}

${transcript ? 'Generate the quote primarily based on the meeting transcript, using the strategy as secondary context.' : 'Generate the quote based on the strategy context.'}

Generate a detailed quote with line items based on the requirements discussed. Use realistic pricing based on industry standards.

Return JSON with this format:
{
  "title": "AI Implementation Quote - [Company Name]",
  "description": "Comprehensive AI solution...",
  "items": [
    { "name": "Service Name", "description": "What this includes", "quantity": 1, "unit_price": 15000, "total": 15000 }
  ],
  "subtotal": 45000,
  "discount": 0,
  "tax": 0,
  "total": 45000,
  "notes": "Any special terms or conditions",
  "validUntil": "30 days from now",
  "paymentTerms": "50% upfront, 50% on completion"
}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Extract JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const quote = JSON.parse(jsonMatch[0]);
      
      // Ensure valid date
      const validUntil = new Date();
      validUntil.setDate(validUntil.getDate() + 30);
      quote.validUntil = validUntil.toISOString();
      
      return quote;
    }

    return generateFallbackQuote(lead);
  } catch (error) {
    console.error('Generate quote error:', error);
    return null;
  }
}

function generateFallbackQuote(lead: Lead): GeneratedQuote {
  const employeeCount =
    typeof lead.employees === 'number'
      ? lead.employees
      : Number.parseInt(String(lead.employees || ''), 10) || 10;

  const items: QuoteItem[] = [
    {
      id: 'ai-strategy',
      name: 'AI Strategy Consulting',
      description: 'Comprehensive AI strategy development and roadmap planning',
      quantity: 1,
      unit_price: 5000,
      total: 5000,
    },
    {
      id: 'ai-development',
      name: 'AI System Development',
      description: 'Custom AI solution development tailored to your business',
      quantity: 1,
      unit_price: 25000,
      total: 25000,
    },
    {
      id: 'ai-integration',
      name: 'AI Integration',
      description: 'Seamless integration with existing systems and workflows',
      quantity: 1,
      unit_price: 15000,
      total: 15000,
    },
    {
      id: 'ai-training',
      name: 'AI Training',
      description: 'Comprehensive staff training on AI tools and best practices',
      quantity: employeeCount,
      unit_price: 3000,
      total: employeeCount * 3000,
    },
  ];

  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const discount = lead.score >= 8 ? subtotal * 0.1 : 0; // 10% discount for high-value leads
  const tax = 0;
  const total = subtotal - discount + tax;

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 30);

  return {
    title: `AI Implementation Quote - ${lead.company || lead.name}`,
    description: `Custom AI solution designed to address ${lead.main_problem || 'your business challenges'}. This quote includes strategy consulting, development, integration, and training.`,
    items,
    subtotal,
    discount,
    tax,
    total,
    notes: 'Payment terms: 50% upfront to begin work, 50% upon project completion. Project timeline: 4-6 weeks from kickoff. Includes 90 days of post-launch support.',
    validUntil: validUntil.toISOString(),
    paymentTerms: '50% upfront, 50% on completion',
  };
}

// Create and save quote
export async function createQuote(leadId: string): Promise<any | null> {
  try {
    const generated = await generateQuote(leadId);
    if (!generated) return null;

    // Database functionality removed - return mock quote
    const quote = {
      id: 'mock-' + Date.now(),
      lead_id: leadId,
      title: generated.title,
      description: generated.description,
      items: generated.items,
      subtotal: generated.subtotal,
      discount: generated.discount,
      tax: generated.tax,
      total: generated.total,
      status: 'draft',
      created_at: new Date().toISOString(),
    };

    console.log('Quote creation disabled for lead:', leadId);

    return quote;
  } catch (error) {
    console.error('Create quote error:', error);
    return null;
  }
}

// Approve quote
export async function approveQuote(quoteId: string, approvedBy?: string): Promise<boolean> {
  try {
    // Database functionality removed - log approval
    console.log('Quote approval disabled for quote:', quoteId);

    return true;
  } catch (error) {
    console.error('Approve quote error:', error);
    return false;
  }
}

// Generate quote PDF
export type { QuoteItem };

export async function generateQuotePDF(quoteOrId: string | { id: string }, _lead?: Lead): Promise<string | null> {
  try {
    const quoteId = typeof quoteOrId === 'string' ? quoteOrId : quoteOrId.id;
    return buildDocumentLink('quotes', quoteId, 'pdf');
  } catch (error) {
    console.error('Generate quote PDF error:', error);
    return null;
  }
}

// Format quote for display
export function formatQuoteForDisplay(quote: any) {
  return {
    ...quote,
    items: quote.items ? quote.items.map((item: any) => ({
      ...item,
      total: item.quantity * item.unit_price,
    })) : [],
    formattedValidUntil: quote.valid_until ? new Date(quote.valid_until).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }) : null,
  };
}
