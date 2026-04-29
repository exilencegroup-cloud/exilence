import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { emailContent, senderInfo } = await request.json();

    const prompt = `Classify this email reply from ${senderInfo.name || 'a lead'}:

Email content:
"${emailContent}"

Classify into one of these categories:
1. "interested" - They want to meet, learn more, or move forward
2. "not_now" - They're interested but busy, ask to follow up later
3. "not_interested" - They explicitly say no, not interested, or unsubscribe
4. "question" - They have a question or need more information
5. "other" - Doesn't fit any category

Return only the category name (e.g., "interested")`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          { role: 'system', content: 'You are an expert at classifying sales email responses. Return only the category name.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.3,
        max_tokens: 50,
      }),
    });

    if (!response.ok) {
      throw new Error('OpenAI API error');
    }

    const data = await response.json();
    const classification = data.choices[0].message.content.trim().toLowerCase();

    return NextResponse.json({ classification });
  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { error: 'Failed to classify email' },
      { status: 500 }
    );
  }
}
