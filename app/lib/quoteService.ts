import { db, Lead, Quote, QuoteItem } from './database';
import { notifyQuoteSent, notifyQuoteViewed } from './discordBotService';
import jsPDF from 'jspdf';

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
  const items: QuoteItem[] = [
    {
      name: 'AI Strategy Consulting',
      description: 'Comprehensive AI strategy development and roadmap planning',
      quantity: 1,
      unit_price: 5000,
      total: 5000,
    },
    {
      name: 'AI System Development',
      description: 'Custom AI solution development tailored to your business',
      quantity: 1,
      unit_price: 25000,
      total: 25000,
    },
    {
      name: 'Integration & Deployment',
      description: 'Integration with existing systems and deployment',
      quantity: 1,
      unit_price: 8000,
      total: 8000,
    },
    {
      name: 'Training & Knowledge Transfer',
      description: 'Team training and documentation',
      quantity: 5,
      unit_price: 1000,
      total: 5000,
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
export async function createQuote(leadId: string): Promise<Quote | null> {
  try {
    const generated = await generateQuote(leadId);
    if (!generated) return null;

    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 30);

    const quote = await db.quotes.create({
      lead_id: leadId,
      title: generated.title,
      description: generated.description,
      items: generated.items,
      subtotal: generated.subtotal,
      discount: generated.discount,
      tax: generated.tax,
      total: generated.total,
      status: 'draft',
      approval_status: 'pending',
      valid_until: validUntil.toISOString(),
      notes: generated.notes,
    });

    // Update lead status
    await db.leads.updateStatus(leadId, 'quote_sent');

    // Log activity
    await db.activityLog.logLeadEvent(leadId, 'quote_generated', {
      quote_id: quote.id,
      total: generated.total,
    });

    return quote;
  } catch (error) {
    console.error('Create quote error:', error);
    return null;
  }
}

// Approve quote
export async function approveQuote(quoteId: string, approvedBy?: string): Promise<boolean> {
  try {
    await db.quotes.updateStatus(quoteId, 'approved');
    
    const quote = await db.quotes.getByLead?.(quoteId); // Need to get lead_id
    // This needs getById method on quotes
    
    await db.activityLog.logLeadEvent(quoteId, 'quote_approved', {
      approved_by: approvedBy || 'customer',
    });

    return true;
  } catch (error) {
    console.error('Approve quote error:', error);
    return false;
  }
}

// Format quote for display
export function formatQuoteForDisplay(quote: Quote) {
  return {
    ...quote,
    formattedTotal: new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(quote.total),
    formattedSubtotal: new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(quote.subtotal),
    formattedDiscount: quote.discount > 0
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(quote.discount)
      : null,
    formattedValidUntil: new Date(quote.valid_until).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  };
}

// Generate PDF for quote
export async function generateQuotePDF(quote: Quote, lead: Lead): Promise<string | null> {
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let yPosition = 20;

    // Header
    doc.setFontSize(24);
    doc.setTextColor(0, 0, 0);
    doc.text('EXILENCE', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text('AI-First Development Company', 20, yPosition);
    yPosition += 5;
    doc.text('exilencegroup@gmail.com', 20, yPosition);
    yPosition += 5;
    doc.text('https://exilence.tech', 20, yPosition);
    yPosition += 20;

    // Quote Title
    doc.setFontSize(18);
    doc.setTextColor(0, 0, 0);
    doc.text(quote.title, 20, yPosition);
    yPosition += 10;

    // Quote Info
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Quote ID: ${quote.id}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Valid Until: ${new Date(quote.valid_until).toLocaleDateString()}`, 20, yPosition);
    yPosition += 6;
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, yPosition);
    yPosition += 15;

    // Client Info
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text('Bill To:', 20, yPosition);
    yPosition += 6;
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(lead.name, 20, yPosition);
    yPosition += 6;
    if (lead.company) {
      doc.text(lead.company, 20, yPosition);
      yPosition += 6;
    }
    doc.text(lead.email, 20, yPosition);
    yPosition += 15;

    // Description
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    const descriptionLines = doc.splitTextToSize(quote.description || '', pageWidth - 40);
    doc.text(descriptionLines, 20, yPosition);
    yPosition += descriptionLines.length * 5 + 10;

    // Table Header
    doc.setFillColor(240, 240, 240);
    doc.rect(20, yPosition, pageWidth - 40, 8, 'F');
    yPosition += 6;
    doc.setFontSize(9);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text('Item', 25, yPosition);
    doc.text('Qty', 120, yPosition);
    doc.text('Price', 140, yPosition);
    doc.text('Total', 170, yPosition);
    yPosition += 8;
    doc.setFont('helvetica', 'normal');

    // Table Rows
    quote.items.forEach((item) => {
      if (yPosition > pageHeight - 30) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(item.name, 25, yPosition);
      doc.text(String(item.quantity), 120, yPosition);
      doc.text(`$${item.unit_price.toLocaleString()}`, 140, yPosition);
      doc.text(`$${item.total.toLocaleString()}`, 170, yPosition);
      yPosition += 6;
      
      if (item.description) {
        const descLines = doc.splitTextToSize(item.description, pageWidth - 150);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        descLines.forEach((line: string) => {
          if (yPosition > pageHeight - 30) {
            doc.addPage();
            yPosition = 20;
          }
          doc.text(line, 30, yPosition);
          yPosition += 4;
        });
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        yPosition += 2;
      }
    });

    yPosition += 10;

    // Totals
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Subtotal:`, 140, yPosition);
    doc.text(`$${quote.subtotal.toLocaleString()}`, 170, yPosition);
    yPosition += 6;

    if (quote.discount > 0) {
      doc.setTextColor(0, 150, 0);
      doc.text(`Discount:`, 140, yPosition);
      doc.text(`-$${quote.discount.toLocaleString()}`, 170, yPosition);
      yPosition += 6;
    }

    doc.setTextColor(0, 0, 0);
    doc.text(`Tax:`, 140, yPosition);
    doc.text(`$${quote.tax.toLocaleString()}`, 170, yPosition);
    yPosition += 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(`Total:`, 140, yPosition);
    doc.text(`$${quote.total.toLocaleString()}`, 170, yPosition);
    yPosition += 15;

    // Notes
    if (quote.notes) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      const noteLines = doc.splitTextToSize(`Notes: ${quote.notes}`, pageWidth - 40);
      doc.text(noteLines, 20, yPosition);
    }

    // Generate PDF as base64
    const pdfBase64 = doc.output('datauristring');
    return pdfBase64;
  } catch (error) {
    console.error('Generate PDF error:', error);
    return null;
  }
}
