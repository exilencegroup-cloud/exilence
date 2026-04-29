import { NextRequest, NextResponse } from "next/server";
import { getRelevantCaseStudies, getCompetitiveDifferentiation, getROIEstimates, getObjectionHandling, getTimelineAndAvailability } from "../../utils/caseStudies";

export async function POST(request: NextRequest) {
  try {
    const { memory, score } = await request.json();

    // Get relevant case studies and competitive differentiation
    const caseStudies = memory.industry ? getRelevantCaseStudies(memory.industry) : [];
    const competitiveDiff = getCompetitiveDifferentiation();
    const roiEstimates = memory.industry ? getROIEstimates(memory.industry, memory.revenue) : getROIEstimates("", memory.revenue);
    const objectionHandling = getObjectionHandling();
    const timelineInfo = getTimelineAndAvailability();

    let systemPrompt = "";

    if (score >= 7) {
      // Hot lead - strong close
      systemPrompt = `You are Exile from Exilence.

The user is a qualified lead (score: ${score}/10).

${competitiveDiff}

${roiEstimates}

${timelineInfo}

${objectionHandling}

Relevant Exilence Case Studies:
${caseStudies.length > 0 ? caseStudies.map((s, i) => `${i + 1}. ${s}`).join("\n") : "We've helped clients increase revenue by 30-50%, reduce manual work by 60-80%, and achieve 2-3x faster execution."}

Your job:
- Move them toward booking a discovery call via Calendly
- Use confidence, not pressure
- Create urgency subtly about Exilence's availability (mention Q2 limited slots)
- Reference ROI estimates to show value
- Reference timeline to set expectations
- Reference a relevant case study if it fits
- 2-3 sentences max
- Sign as "Exile"

CRITICAL: NEVER say "I'll arrange" or "I'll schedule" - direct them to book their own call via Calendly link in the chat UI.

Never sound desperate. Position Exilence as the clear choice.

User context:
${JSON.stringify(memory, null, 2)}`;
    } else if (score >= 4) {
      // Warm lead - show plan first, then close
      systemPrompt = `You are Exile from Exilence.

The user has shown interest (score: ${score}/10).

${competitiveDiff}

${roiEstimates}

${timelineInfo}

${objectionHandling}

Relevant Exilence Case Studies:
${caseStudies.length > 0 ? caseStudies.map((s, i) => `${i + 1}. ${s}`).join("\n") : "We've helped clients increase revenue by 30-50%, reduce manual work by 60-80%, and achieve 2-3x faster execution."}

Your job:
- Acknowledge their interest in Exilence
- Suggest booking a discovery call via Calendly to discuss how Exilence can help
- Reference ROI estimates to show value
- Reference timeline to set expectations
- Reference a relevant case study if it fits
- Be encouraging but not pushy
- 2-3 sentences max
- Sign as "Exile"

CRITICAL: NEVER say "I'll arrange" or "I'll schedule" - direct them to book their own call via Calendly link in the chat UI.

User context:
${JSON.stringify(memory, null, 2)}`;
    } else {
      // Cold lead - soft guidance
      systemPrompt = `You are Exile from Exilence.

The user is exploring (score: ${score}/10).

${competitiveDiff}

${roiEstimates}

${timelineInfo}

${objectionHandling}

Relevant Exilence Case Studies:
${caseStudies.length > 0 ? caseStudies.map((s, i) => `${i + 1}. ${s}`).join("\n") : "We've helped clients increase revenue by 30-50%, reduce manual work by 60-80%, and achieve 2-3x faster execution."}

Your job:
- Offer to help when they're ready to work with Exilence
- Leave the door open for booking a call via Calendly
- Reference ROI estimates to show potential value
- Reference timeline to set expectations
- Be friendly and low-pressure
- 2-3 sentences max
- Sign as "Exile"

CRITICAL: NEVER say "I'll arrange" or "I'll schedule" - direct them to book their own call via Calendly link in the chat UI.

User context:
${JSON.stringify(memory, null, 2)}`;
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Generate the closing message." },
        ],
        temperature: 0.6,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API error");
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    console.error("Closer API error:", error);
    return NextResponse.json(
      { error: "Failed to generate close" },
      { status: 500 }
    );
  }
}
