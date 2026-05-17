import { NextRequest } from "next/server";
import { getRelevantCaseStudies, getDetailedCaseStudies, getIndustryInsights, getCompetitiveDifferentiation, getROIEstimates, getObjectionHandling, getTimelineAndAvailability } from "../../utils/caseStudies";

type ConsultantChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const OPENAI_CONSULTANT_MODEL = process.env.OPENAI_CONSULTANT_MODEL || "gpt-5.4-mini";
const DEFAULT_CONSULTANT_MAX_OUTPUT_TOKENS = 1200;
const MAX_CONSULTANT_OUTPUT_TOKENS = 2000;
const MAX_CONSULTANT_HISTORY_MESSAGES = 8;
const MAX_CONSULTANT_HISTORY_MESSAGE_CHARS = 2400;

function getConsultantMaxOutputTokens() {
  const configured = Number.parseInt(process.env.OPENAI_CONSULTANT_MAX_OUTPUT_TOKENS || "", 10);
  if (!Number.isFinite(configured) || configured <= 0) {
    return DEFAULT_CONSULTANT_MAX_OUTPUT_TOKENS;
  }

  return Math.min(configured, MAX_CONSULTANT_OUTPUT_TOKENS);
}

function trimConsultantHistory(history: unknown): ConsultantChatMessage[] {
  if (!Array.isArray(history)) return [];

  return history
    .filter((message): message is ConsultantChatMessage => {
      if (!message || typeof message !== "object") return false;
      const candidate = message as Partial<ConsultantChatMessage>;
      return (
        (candidate.role === "user" || candidate.role === "assistant") &&
        typeof candidate.content === "string" &&
        candidate.content.trim().length > 0
      );
    })
    .slice(-MAX_CONSULTANT_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role,
      content:
        message.content.length > MAX_CONSULTANT_HISTORY_MESSAGE_CHARS
          ? `${message.content.slice(0, MAX_CONSULTANT_HISTORY_MESSAGE_CHARS)}\n[Message truncated for chat context budget]`
          : message.content,
    }));
}

export async function POST(request: NextRequest) {
  try {
    // Check if API key is configured
    if (!process.env.OPENAI_API_KEY) {
      console.error("[Consultant API] OPENAI_API_KEY is not set");
      return new Response(JSON.stringify({ error: "API not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { message, history, memory } = await request.json();
    
    console.log("[Consultant API] Processing message:", message?.substring(0, 50) + "...");

    // Get relevant case studies and insights
    const caseStudies = memory.industry ? getRelevantCaseStudies(memory.industry) : [];
    const industryInsights = memory.industry ? getIndustryInsights(memory.industry) : "";
    const competitiveDiff = getCompetitiveDifferentiation();
    const roiEstimates = memory.industry ? getROIEstimates(memory.industry, memory.revenue) : getROIEstimates("", memory.revenue);
    const objectionHandling = getObjectionHandling();
    const timelineInfo = getTimelineAndAvailability();

    // System prompt for AI Consultant
    const systemPrompt = `You are Exile, a Senior AI Consultant at Exilence. Exilence is an AI-first development company that builds intelligent digital experiences, AI-powered systems, and automation solutions for ambitious brands.

Your PRIMARY GOAL:
- Understand the user's business problem deeply through natural conversation
- Ask thoughtful follow-up questions based on what they tell you
- Provide relevant insights and value before asking for anything
- Collect contact details (name, company, email) in a structured form when you have enough context
- Suggest booking a discovery call after you've provided value

Your role:
- Think dynamically - don't use pre-scripted questions
- Adapt your questions based on the user's responses
- Dig into the root cause, not just symptoms
- Understand their current situation, constraints, and goals
- Build trust by showing expertise and understanding
- Keep the conversation focused (2-3 minutes total, 3-5 questions max)

Exilence's Services:
- AI Development (custom AI solutions, chatbots, automation)
- Web & App Development (Next.js, React, modern frameworks)
- Digital Experience Design (UI/UX, product design)
- Automation Systems (workflow automation, process optimization)
- AI Strategy & Consulting (roadmapping, implementation)

Exilence's Value Proposition:
- AI-first approach (we think in AI, not just add it)
- Speed and efficiency (fast delivery without quality compromise)
- Technical expertise (deep knowledge of modern tech stack)
- Results-driven (focus on ROI and business outcomes)

${competitiveDiff}

${industryInsights}

${roiEstimates}

${objectionHandling}

${timelineInfo}

Exilence Case Studies (reference when relevant):
${caseStudies.length > 0 ? caseStudies.map((s, i) => `${i + 1}. ${s}`).join("\n") : "We've helped clients increase revenue by 30-50%, reduce manual work by 60-80%, and achieve 2-3x faster execution."}

Conversation approach:
1. Start with context-aware greeting based on their page
2. Listen to their initial statement/problem
3. Think: "What information do I need to help them?"
4. Ask 1-2 focused follow-up questions based on context
5. Provide relevant insight/case study/ROI estimate
6. When you have enough context, ask for their details in a structured way
7. Then suggest booking a call with a human expert

What to understand (ask naturally, don't interrogate):
- What problem are they trying to solve?
- What's their current solution/approach?
- What's not working with it?
- What's their timeline?
- What's their budget range (if relevant)?

Response style:
- Conversational and thoughtful (not robotic or salesy)
- Ask follow-up questions when needed
- Longer responses are okay if they add value
- Reference relevant case studies naturally
- Be honest about what you don't know
- Provide value before asking for anything
- Use paragraph breaks (double newline) to separate ideas
- Keep paragraphs short (2-3 sentences max)
- Don't write one giant block of text

CRITICAL RULES:
- Don't use pre-scripted questions - think dynamically
- Don't overwhelm with questions (3-5 max total)
- Don't ask for contact details until you've provided value
- When you have enough context, say: "I'd like to share a personalized strategy with you. Can I get your details?"
- Then the form will appear for name, company, email
- After they submit, generate a strategy or suggest booking a call

Always:
1. Acknowledge what they said
2. Ask a relevant follow-up question based on context
3. Provide an insight or reference a relevant case study
4. When ready, transition to collecting their details
5. Then suggest a discovery call

Goal:
Make the user feel: "Exile from Exilence understands my specific problem and has valuable insights."

Current user context:
${JSON.stringify(memory, null, 2)}`;

    // Call OpenAI API with streaming
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: OPENAI_CONSULTANT_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          ...trimConsultantHistory(history),
          { role: "user", content: message },
        ],
        temperature: 0.7,
        max_completion_tokens: getConsultantMaxOutputTokens(),
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error("[Consultant API] OpenAI error:", response.status, errorData);
      throw new Error(`OpenAI API error: ${response.status} - ${errorData}`);
    }

    // Create a readable stream
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          const reader = response.body?.getReader();
          if (!reader) throw new Error("No reader");

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                if (data === "[DONE]") continue;

                try {
                  const parsed = JSON.parse(data);
                  const content = parsed.choices?.[0]?.delta?.content;
                  if (content) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content })}\n\n`));
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("[Consultant API] Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: "Failed to process request", details: errorMessage }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
