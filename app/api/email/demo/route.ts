import { NextRequest, NextResponse } from 'next/server';
import { generateEmailTemplate } from '../../../lib/emailTemplate';

export async function POST(request: NextRequest) {
  try {
    const { type } = await request.json();

    const demoLeads = {
      cold: {
        recipientName: 'Sarah Johnson',
        recipientCompany: 'TechStart Inc',
        recipientIndustry: 'SaaS',
        recipientEmail: 'sarah@techstart.com',
        content: `I noticed TechStart Inc has been growing rapidly in the SaaS space. Many founders we work with face the challenge of scaling customer support while maintaining quality.

Our AI-powered customer service system has helped similar SaaS companies reduce support costs by 60% while improving response times by 3x. One client increased their NPS from 45 to 72 within 3 months.

Would you be open to a 15-minute call to discuss how this could work for TechStart Inc?`,
        type: 'cold' as const,
      },
      followup: {
        recipientName: 'Sarah Johnson',
        recipientCompany: 'TechStart Inc',
        recipientIndustry: 'SaaS',
        recipientEmail: 'sarah@techstart.com',
        content: `Following up on our previous conversation about AI systems for TechStart Inc.

I wanted to share a quick insight: Companies that implement AI automation see an average 40% increase in operational efficiency within the first 90 days. The key is starting with high-impact, low-risk processes.

Would you be interested in seeing a case study from a similar SaaS company that achieved these results?`,
        type: 'followup' as const,
      },
      reply: {
        recipientName: 'Sarah Johnson',
        recipientCompany: 'TechStart Inc',
        recipientIndustry: 'SaaS',
        recipientEmail: 'sarah@techstart.com',
        content: `Great question about implementation timeline!

For a SaaS company like TechStart Inc, we typically deploy AI systems in phases:
- Week 1-2: Assessment and strategy
- Week 3-4: MVP deployment
- Week 5-6: Testing and optimization
- Week 7-8: Full rollout

This phased approach ensures minimal disruption while delivering quick wins.

Shall we schedule a call to discuss your specific requirements?`,
        type: 'reply' as const,
      },
    };

    const demoData = demoLeads[type as keyof typeof demoLeads];

    if (!demoData) {
      return NextResponse.json(
        { error: 'Invalid type. Use: cold, followup, or reply' },
        { status: 400 }
      );
    }

    const emailTemplate = generateEmailTemplate(demoData);

    return NextResponse.json({
      type,
      subject: emailTemplate.subject,
      html: emailTemplate.htmlContent,
      text: emailTemplate.textContent,
    });
  } catch (error) {
    console.error('Email demo error:', error);
    return NextResponse.json(
      { error: 'Failed to generate demo email' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'POST with { "type": "cold" | "followup" | "reply" } to see demo emails',
    examples: {
      cold: 'Initial outreach email',
      followup: 'Follow-up email after no response',
      reply: 'Response to lead inquiry',
    },
  });
}
