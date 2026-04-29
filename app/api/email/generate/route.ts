import { NextRequest, NextResponse } from 'next/server';
import { generateEmailTemplate } from '../../../lib/emailTemplate';

export async function POST(request: NextRequest) {
  try {
    const { type, leadData, context } = await request.json();

    let prompt = '';

    if (type === 'cold') {
      prompt = `You are an expert B2B sales copywriter for Exilence, a premium AI systems agency.

Write a compelling cold email body (no greeting, no sign-off) for a ${leadData.industry || 'business'} founder/owner.

Lead details:
- Name: ${leadData.name}
- Company: ${leadData.company}
- Industry: ${leadData.industry}
- Revenue: ${leadData.revenue}

Context: ${context || 'They visited our website and showed interest in AI solutions'}

About Exilence:
- We build AI-powered systems for ambitious brands
- Results: 30-50% revenue increase, 60-80% manual work reduction, 2-3x faster execution
- Industries: Ecommerce, SaaS, Startups, Agencies, Enterprises
- Services: AI agents, revenue systems, intelligence systems, growth systems

Write the email body (max 200 words) that:
1. Opens with a personalized hook about their company/industry
2. Identifies a specific pain point they likely face
3. Presents a relevant solution with social proof
4. Creates urgency or curiosity
5. Ends with a question to spark engagement

Tone: Professional, confident, value-focused. NOT salesy or desperate.

Focus on: Specific results, relevant use cases, clear value proposition.`;
    } else if (type === 'followup') {
      prompt = `You are an expert B2B sales copywriter for Exilence.

Write a follow-up email body (no greeting, no sign-off) for ${leadData.name} from ${leadData.company}.

Previous context: ${context || 'We sent them a cold email about AI solutions'}

About Exilence: AI-powered systems that deliver measurable business results.

Write the email body (max 150 words) that:
1. Briefly references previous touchpoint
2. Shares a valuable insight, case study, or relevant statistic
3. Asks a thoughtful question about their current challenges
4. Proposes a specific next step (15-min call, case study, etc.)

Tone: Helpful, persistent but respectful, value-focused.

Focus on: Adding value, not just following up. Share something useful.`;
    } else if (type === 'reply') {
      prompt = `You are an expert B2B sales copywriter for Exilence.

Write a reply email body (no greeting, no sign-off) to ${leadData.name} from ${leadData.company}.

Their message: ${context || 'They expressed interest'}

About Exilence: AI-powered systems for business growth.

Write the email body (max 150 words) that:
1. Acknowledges and validates their response
2. Directly answers their question or addresses their concern
3. Provides relevant information or clarification
4. Proposes clear next steps (meeting, call, demo, etc.)

Tone: Professional, helpful, enthusiastic, responsive.

Focus on: Moving the conversation forward, building trust, clarity.`;
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          { 
            role: 'system', 
            content: 'You are an expert B2B email copywriter. Write concise, compelling emails that focus on value and results. Avoid fluff, be specific, and always include a clear next step.' 
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 600,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const emailContent = data.choices[0].message.content;

    // Generate full email with template
    const emailTemplate = generateEmailTemplate({
      recipientName: leadData.name,
      recipientCompany: leadData.company,
      recipientIndustry: leadData.industry,
      recipientEmail: leadData.email,
      content: emailContent,
      type: type as 'cold' | 'followup' | 'reply',
      customContext: context,
    });

    return NextResponse.json({ 
      email: emailTemplate.htmlContent,
      subject: emailTemplate.subject,
      textContent: emailTemplate.textContent,
    });
  } catch (error) {
    console.error('Email generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate email' },
      { status: 500 }
    );
  }
}
