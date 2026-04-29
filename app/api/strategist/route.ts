import { NextRequest, NextResponse } from "next/server";
import { getRelevantCaseStudies, getIndustryInsights, getCompetitiveDifferentiation, getROIEstimates, getTimelineAndAvailability } from "../../utils/caseStudies";

export async function POST(request: NextRequest) {
  try {
    const { memory } = await request.json();

    // Get relevant case studies and insights
    const caseStudies = memory.industry ? getRelevantCaseStudies(memory.industry) : [];
    const industryInsights = memory.industry ? getIndustryInsights(memory.industry) : "";
    const competitiveDiff = getCompetitiveDifferentiation();
    const roiEstimates = memory.industry ? getROIEstimates(memory.industry, memory.revenue) : getROIEstimates("", memory.revenue);
    const timelineInfo = getTimelineAndAvailability();

    const systemPrompt = `You are Exile from Exilence, an AI strategist.

Based on the user's conversation and business context, generate a personalized Exilence implementation plan.

CRITICAL - Personalization Rules:
- ONLY include problems that were actually mentioned in the conversation (check memory.mainProblem)
- If no specific problem was mentioned, state "Based on industry patterns" and list common challenges for their industry
- DO NOT invent problems that weren't discussed
- Clearly distinguish between:
  * "Identified challenges:" - problems they actually mentioned
  * "Potential opportunities:" - common industry patterns (only if no specific problems mentioned)

Focus on:
- How Exilence can help their business based on what they told us
- Which Exilence services fit their specific needs
- Revenue and growth opportunities relevant to their situation
- Automation and efficiency gains for their specific challenges

CRITICAL for recommended_systems:
- DO NOT use generic names like "Exilence AI Development" or "Exilence Web Development"
- Use descriptive, benefit-focused names that explain WHAT the solution does
- Examples: "AI-Powered Product Recommendation Engine", "Predictive Churn Scoring System", "Automated Customer Support Bot", "Dynamic Pricing Optimization"
- Base the names on the actual problems/challenges they mentioned in the conversation

${competitiveDiff}

${industryInsights}

${roiEstimates}

${timelineInfo}

Relevant Exilence Case Studies:
${caseStudies.length > 0 ? caseStudies.map((s, i) => `${i + 1}. ${s}`).join("\n") : "We've helped clients increase revenue by 30-50%, reduce manual work by 60-80%, and achieve 2-3x faster execution."}

Be clear and structured. Avoid technical jargon. Position everything as "Exilence's solution."
Include specific ROI numbers in expected outcomes based on the ROI estimates above.
Include timeline information in implementation phases based on the timeline information above.

Output must be valid JSON with this exact structure:
{
  "business_summary": "2-3 sentence summary of their business based on what they shared",
  "key_problems": ["Only problems they actually mentioned. If none, say 'No specific challenges identified yet'"],
  "recommended_systems": ["PERSONALIZED service names based on their actual needs - e.g., if they mentioned 'product recommendations', say 'AI-Powered Product Recommendation Engine' NOT 'Exilence AI Development'. Use descriptive, benefit-focused names that explain WHAT it does, not generic service categories."],
  "technical_approach": ["technical approach 1 (e.g., AI model selection)", "technical approach 2 (e.g., integration method)", "technical approach 3 (e.g., tech stack)"],
  "expected_outcomes": ["outcome 1 with specific ROI numbers (e.g., Revenue increase 30-50%)", "outcome 2 with specific ROI numbers (e.g., Efficiency gain 60-80%)", "outcome 3 with specific ROI numbers (e.g., Cost reduction 40-50%)"],
  "implementation_phases": ["phase 1 (X weeks) - specific deliverables", "phase 2 (X weeks) - specific deliverables", "phase 3 (X weeks) - specific deliverables"],
  "success_metrics": ["metric 1 with actual percentage (e.g., Revenue increase 30-50%)", "metric 2 with actual percentage (e.g., Conversion rate improvement 25-40%)", "metric 3 with actual percentage (e.g., Cart abandonment reduction 35-50%)"]
}

IMPORTANT: 
- Always include specific numbers and percentages in all metrics and outcomes. Never use placeholder "%" without actual numbers.
- DO NOT include pricing_options in the response - pricing is discussed in discovery calls
- If the user hasn't shared enough details, acknowledge this and provide general industry guidance

User context:
${JSON.stringify(memory, null, 2)}`;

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
          { role: "user", content: "Generate the AI system plan." },
        ],
        temperature: 0.5,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API error");
    }

    const data = await response.json();
    const aiResponse = data.choices[0].message.content;

    // Parse JSON response
    const plan = JSON.parse(aiResponse);

    // Validate all required sections are present
    const requiredSections = [
      "business_summary",
      "key_problems",
      "recommended_systems",
      "technical_approach",
      "expected_outcomes",
      "implementation_phases",
      "success_metrics"
    ];

    const missingSections = requiredSections.filter(section => !plan[section]);
    if (missingSections.length > 0) {
      console.error("Missing strategy sections:", missingSections);
      // Add fallback content for missing sections
      missingSections.forEach(section => {
        if (section === "business_summary") plan.business_summary = "Custom AI strategy for your business.";
        if (section === "key_problems") plan.key_problems = ["Identify specific challenges"];
        if (section === "recommended_systems") plan.recommended_systems = ["AI-Powered Automation System", "Intelligent Analytics Platform", "Custom AI Solution"];
        if (section === "technical_approach") plan.technical_approach = ["AI model selection", "Integration method"];
        if (section === "expected_outcomes") plan.expected_outcomes = ["Revenue increase 30-50%", "Efficiency gain 60-80%"];
        if (section === "implementation_phases") plan.implementation_phases = ["Phase 1 (4 weeks)", "Phase 2 (6 weeks)", "Phase 3 (4 weeks)"];
        if (section === "success_metrics") plan.success_metrics = ["Revenue increase 30-50%", "Time saved 60-80%", "Customer satisfaction 4.5/5"];
      });
    }

    return NextResponse.json(plan);
  } catch (error) {
    console.error("Strategist API error:", error);
    return NextResponse.json(
      { error: "Failed to generate strategy" },
      { status: 500 }
    );
  }
}
