import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/app/lib/database";
import { sendEmail } from "@/app/lib/brevoService";
import { addSecurityHeaders, checkRateLimit, createErrorResponse } from "@/app/lib/security";
import { appBaseUrl, BRAND, buildBrandedEmail, escapeHtml } from "@/app/lib/brandSystem";
import { PILOT_OFFER } from "@/app/data/offer";

export const runtime = "nodejs";

const INQUIRY_NOTIFICATION_RECIPIENT = "exilencegroup@gmail.com";

const opportunitySchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Valid email is required").max(255),
  phone_number: z.string().max(30).optional(),
  company: z.string().max(200).optional(),
  website: z.string().url("Valid website URL is required").max(500),
  timeline: z.string().max(100).optional(),
  report: z.object({
    automationReadinessScore: z.object({
      score: z.number(),
      label: z.string().max(100),
      reason: z.string().max(1000),
    }),
    businessSummary: z.string().max(3000),
    customerJourney: z.string().max(3000),
    frictionPoints: z.array(z.string().max(500)).max(12),
    opportunities: z.array(z.object({
      name: z.string().max(200),
      useCase: z.string().max(800),
      impact: z.string().max(50),
      difficulty: z.string().max(50),
      journeyStage: z.string().max(120),
      businessValue: z.string().max(800),
      reason: z.string().max(800),
      evidence: z.array(z.string().max(500)).max(8),
    })).max(10),
    recommendedFirstAutomation: z.object({
      name: z.string().max(200),
      reason: z.string().max(1200),
      evidence: z.array(z.string().max(500)).max(8),
    }),
    roiLogic: z.object({
      summary: z.string().max(1200),
      confidence: z.string().max(50),
    }),
    confidenceNotes: z.array(z.string().max(500)).max(8),
  }),
});

function getClientIp(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
}

function scoreFromReadiness(score: number) {
  if (!Number.isFinite(score)) return 5;
  return Math.max(1, Math.min(10, Math.round(score / 10)));
}

function reportToStrategy(input: z.infer<typeof opportunitySchema>["report"]) {
  return {
    business_summary: input.businessSummary,
    key_problems: input.frictionPoints,
    recommended_systems: [
      input.recommendedFirstAutomation.name,
      ...input.opportunities.slice(0, 4).map((item) => item.name),
    ],
    technical_approach: input.opportunities.slice(0, 5).map((item) => item.useCase),
    expected_outcomes: input.opportunities.slice(0, 5).map((item) => item.businessValue),
    implementation_phases: [
      "Review scanned customer journey and friction points",
      "Validate the first automation with the business team",
      "Connect required systems and data sources",
      "Launch with monitoring, human review, and optimization",
    ],
    success_metrics: [
      "Manual work reduced",
      "Lead or support response time improved",
      "Workflow handoff quality improved",
      "Automation adoption by the team",
    ],
    timeline: "Scope after strategy call",
    estimated_investment: "To be confirmed after workflow review",
    automation_readiness: input.automationReadinessScore,
    customer_journey: input.customerJourney,
    roi_logic: input.roiLogic,
    confidence_notes: input.confidenceNotes,
  };
}

function renderList(items: string[]) {
  if (!items.length) return "<p>None captured.</p>";
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

async function sendOpportunityLeadEmail(input: z.infer<typeof opportunitySchema>, leadId: string) {
  const adminUrl = `${appBaseUrl().replace(/\/$/, "")}/admin/leads/${encodeURIComponent(leadId)}`;
  const topOpportunities = input.report.opportunities.slice(0, 5);
  const email = buildBrandedEmail({
    subject: `Opportunity Finder lead - ${input.name} (${input.company || input.website})`,
    title: "AI Opportunity Finder Lead",
    preheader: `${input.name} requested the implementation plan for ${input.website}.`,
    eyebrow: "Inbound tool lead",
    bodyHtml: `
      <p>A visitor used the AI Automation Opportunity Finder and requested the implementation plan.</p>
      <div class="panel">
        <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
        <p><strong>Phone / WhatsApp:</strong> ${escapeHtml(input.phone_number || "Not provided")}</p>
        <p><strong>Company:</strong> ${escapeHtml(input.company || "Not provided")}</p>
        <p><strong>Website scanned:</strong> ${escapeHtml(input.website)}</p>
        <p><strong>Timeline:</strong> ${escapeHtml(input.timeline || "Not provided")}</p>
        <p><strong>Readiness score:</strong> ${escapeHtml(String(input.report.automationReadinessScore.score))}/100 - ${escapeHtml(input.report.automationReadinessScore.label)}</p>
      </div>
      <div class="panel">
        <p><strong>Business summary:</strong></p>
        <p>${escapeHtml(input.report.businessSummary)}</p>
        <p><strong>Current customer journey:</strong></p>
        <p>${escapeHtml(input.report.customerJourney)}</p>
      </div>
      <div class="panel">
        <p><strong>Recommended first automation:</strong> ${escapeHtml(input.report.recommendedFirstAutomation.name)}</p>
        <p>${escapeHtml(input.report.recommendedFirstAutomation.reason)}</p>
      </div>
      <div class="panel">
        <p><strong>Top automation opportunities:</strong></p>
        ${renderList(topOpportunities.map((item) => `${item.name} - ${item.impact} impact / ${item.difficulty} difficulty`))}
      </div>
      <div class="panel">
        <p><strong>Friction points:</strong></p>
        ${renderList(input.report.frictionPoints)}
      </div>
      <div class="panel">
        <p><strong>ROI logic:</strong></p>
        <p>${escapeHtml(input.report.roiLogic.summary)}</p>
      </div>
    `,
    cta: {
      label: "View Lead In Admin",
      url: adminUrl,
    },
    footerNote: "Internal Exilence notification from the AI Automation Opportunity Finder.",
  });

  return sendEmail({
    to: INQUIRY_NOTIFICATION_RECIPIENT,
    from: "exilencegroup@gmail.com",
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: input.email,
  });
}

// The visitor's own copy of the report, sent the moment they ask for it.
async function sendReportToVisitor(input: z.infer<typeof opportunitySchema>) {
  const base = appBaseUrl().replace(/\/$/, "");
  const pilotUrl = `${base}/pilot?${new URLSearchParams({
    website: input.website,
    automation: input.report.recommendedFirstAutomation.name,
  }).toString()}`;
  const topOpportunities = input.report.opportunities.slice(0, 3);
  const email = buildBrandedEmail({
    subject: `Your AI automation report for ${input.company || input.website}`,
    title: "Your AI automation report",
    preheader: `Start with: ${input.report.recommendedFirstAutomation.name}`,
    eyebrow: "AI Automation Opportunity Finder",
    recipientName: input.name.split(" ")[0],
    bodyHtml: `
      <p>Here is the report for <strong>${escapeHtml(input.website)}</strong>.</p>
      <div class="panel">
        <p><strong>Automation readiness:</strong> ${escapeHtml(String(input.report.automationReadinessScore.score))}/100 (${escapeHtml(input.report.automationReadinessScore.label)})</p>
        <p>${escapeHtml(input.report.automationReadinessScore.reason)}</p>
      </div>
      <div class="panel">
        <p><strong>Recommended first automation: ${escapeHtml(input.report.recommendedFirstAutomation.name)}</strong></p>
        <p>${escapeHtml(input.report.recommendedFirstAutomation.reason)}</p>
      </div>
      <div class="panel">
        <p><strong>Your top opportunities</strong></p>
        ${renderList(topOpportunities.map((item) => `${item.name}: ${item.businessValue}`))}
      </div>
      <div class="panel">
        <p><strong>Why it pays back</strong></p>
        <p>${escapeHtml(input.report.roiLogic.summary)}</p>
      </div>
      <p><strong>Get it live in ${PILOT_OFFER.days} days.</strong> ${escapeHtml(PILOT_OFFER.summary)} Fixed price ${escapeHtml(PILOT_OFFER.priceLabel)}. ${escapeHtml(PILOT_OFFER.guarantee)}</p>
      <p>Questions? Just reply to this email.</p>
    `,
    cta: { label: `Start the ${PILOT_OFFER.priceLabel} pilot`, url: pilotUrl },
    secondaryCta: { label: "Or book a free 30-minute call", url: BRAND.calendlyUrl },
    footerNote: "You are receiving this because you requested an AI automation report on exilence.tech.",
  });

  return sendEmail({
    to: input.email,
    from: INQUIRY_NOTIFICATION_RECIPIENT,
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: INQUIRY_NOTIFICATION_RECIPIENT,
  });
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateLimitResult = await checkRateLimit(`opportunity_finder_lead:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(NextResponse.json(
        { error: "Rate limit exceeded. Please try again later." },
        { status: 429 }
      ));
    }

    const body = await request.json().catch(() => null);
    const parsed = opportunitySchema.safeParse(body);
    if (!parsed.success) {
      return addSecurityHeaders(createErrorResponse(parsed.error.issues[0]?.message || "Invalid request", 400));
    }

    const input = parsed.data;
    const score = scoreFromReadiness(input.report.automationReadinessScore.score);
    const strategy = reportToStrategy(input.report);
    const conversation = [
      {
        role: "user",
        content: `AI Automation Opportunity Finder scan for ${input.website}`,
        timestamp: new Date().toISOString(),
      },
      {
        role: "assistant",
        content: `Recommended first automation: ${input.report.recommendedFirstAutomation.name}. ${input.report.recommendedFirstAutomation.reason}`,
        timestamp: new Date().toISOString(),
      },
    ];

    const existingLead = await db.leads.getByEmail(input.email);
    const leadData = {
      name: input.name,
      email: input.email,
      phone_number: input.phone_number,
      company: input.company,
      website: input.website,
      timeline: input.timeline,
      score,
      status: "new" as const,
      source: "ai_automation_opportunity_finder",
      product_type: "AI automation implementation",
      product_name: input.report.recommendedFirstAutomation.name,
      main_problem: input.report.frictionPoints[0] || input.report.recommendedFirstAutomation.reason,
      strategy,
      conversation,
      current_email_step: 0,
    };

    const lead = existingLead
      ? await db.leads.update(existingLead.id, {
          ...leadData,
          status: existingLead.status === "new" ? "nurturing" : existingLead.status,
        })
      : await db.leads.create(leadData);

    if (!lead) {
      return addSecurityHeaders(createErrorResponse("Failed to save lead", 500));
    }

    await db.activityLog.logLeadEvent(lead.id, "opportunity_finder_report_requested", {
      website: input.website,
      recommended_first_automation: input.report.recommendedFirstAutomation.name,
      readiness_score: input.report.automationReadinessScore.score,
    }).catch((error) => {
      console.error("Failed to log Opportunity Finder lead activity:", error);
    });

    const reportEmailResult = await sendReportToVisitor(input).catch((error) => {
      console.error("Opportunity Finder report email failed:", error);
      return { success: false as const, error: String(error) };
    });
    if (!reportEmailResult.success) {
      console.error("Opportunity Finder report email failed:", reportEmailResult.error || "Unknown email error");
    } else {
      await db.activityLog.logLeadEvent(lead.id, "opportunity_finder_report_emailed", {
        website: input.website,
      }).catch(() => {});
    }

    const emailResult = await sendOpportunityLeadEmail(input, lead.id);
    if (!emailResult.success) {
      console.error("Opportunity Finder notification email failed:", emailResult.error || "Unknown email error");
    }

    return addSecurityHeaders(NextResponse.json({
      success: true,
      leadId: lead.id,
      emailSent: emailResult.success,
      reportEmailSent: reportEmailResult.success,
    }));
  } catch (error) {
    console.error("Opportunity Finder lead capture error:", error);
    return addSecurityHeaders(createErrorResponse("Failed to save opportunity details", 500, error));
  }
}
