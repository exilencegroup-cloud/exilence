import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { db } from "@/app/lib/database";
import { sendEmail } from "@/app/lib/brevoService";
import { addSecurityHeaders, checkRateLimit, createErrorResponse } from "@/app/lib/security";
import { appBaseUrl, BRAND, buildBrandedEmail, escapeHtml } from "@/app/lib/brandSystem";
import { createCheckoutSession, isStripeConfigured } from "@/app/lib/stripeCheckout";
import { PILOT_OFFER } from "@/app/data/offer";

export const runtime = "nodejs";

const NOTIFY = "exilencegroup@gmail.com";
const workflowValues = PILOT_OFFER.workflows.map((w) => w.value) as [string, ...string[]];

const PilotSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  website: z.string().trim().min(3, "Please enter your website").max(300),
  workflow: z.enum(workflowValues),
  details: z.string().trim().max(2000).optional().default(""),
  acceptTerms: z.literal(true, { message: "Please accept the pilot terms" }),
  website_url: z.string().max(0).optional(), // honeypot
});

function companyFromWebsite(website: string) {
  try {
    return new URL(website.startsWith("http") ? website : `https://${website}`).hostname.replace(/^www\./, "");
  } catch {
    return website;
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
    const rate = await checkRateLimit(`pilot_checkout:${ip}`);
    if (!rate.success) {
      return addSecurityHeaders(NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 }));
    }

    const parsed = PilotSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return addSecurityHeaders(createErrorResponse(parsed.error.issues[0]?.message || "Invalid request", 400));
    }
    const input = parsed.data;
    const workflowLabel = PILOT_OFFER.workflows.find((w) => w.value === input.workflow)?.label || input.workflow;
    const company = companyFromWebsite(input.website);

    const leadData = {
      name: input.name,
      email: input.email,
      company,
      website: input.website,
      score: 9,
      source: "pilot_checkout",
      product_type: "AI automation pilot",
      product_name: workflowLabel,
      main_problem: input.details || workflowLabel,
    };
    const existing = await db.leads.getByEmail(input.email).catch(() => null);
    const lead = existing
      ? await db.leads.update(existing.id, { ...leadData, status: existing.status === "customer" ? "customer" : "hot" })
      : await db.leads.create({ ...leadData, status: "hot" });

    if (lead) {
      await db.activityLog.logLeadEvent(lead.id, "pilot_checkout_started", {
        workflow: input.workflow,
        details: input.details,
      }).catch(() => {});
    }

    const base = appBaseUrl().replace(/\/$/, "");

    if (!isStripeConfigured()) {
      // Payments not switched on yet: keep the lead, alert the team, and send the buyer to book a call.
      await notifyTeam(input, workflowLabel, company, "Stripe is not configured, so the buyer was sent to book a call.");
      return addSecurityHeaders(NextResponse.json({ success: true, url: BRAND.calendlyUrl, mode: "call" }));
    }

    const session = await createCheckoutSession({
      amountCents: PILOT_OFFER.priceUsd * 100,
      currency: "usd",
      productName: `${PILOT_OFFER.name}: ${workflowLabel}`,
      productDescription: `${PILOT_OFFER.summary} ${PILOT_OFFER.guarantee}`,
      customerEmail: input.email,
      successUrl: `${base}/pilot/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${base}/pilot?cancelled=1`,
      metadata: {
        lead_id: lead?.id || "",
        name: input.name,
        website: input.website,
        workflow: workflowLabel,
        details: input.details.slice(0, 450),
      },
    });

    return addSecurityHeaders(NextResponse.json({ success: true, url: session.url, mode: "checkout" }));
  } catch (error) {
    console.error("Pilot checkout error:", error);
    return addSecurityHeaders(createErrorResponse("Could not start checkout. Please try again.", 500, error));
  }
}

async function notifyTeam(
  input: z.infer<typeof PilotSchema>,
  workflowLabel: string,
  company: string,
  note: string,
) {
  const email = buildBrandedEmail({
    subject: `Pilot request - ${input.name} (${company})`,
    title: "New pilot request",
    eyebrow: "Pilot checkout",
    bodyHtml: `
      <p>${escapeHtml(note)}</p>
      <div class="panel">
        <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
        <p><strong>Website:</strong> ${escapeHtml(input.website)}</p>
        <p><strong>Workflow:</strong> ${escapeHtml(workflowLabel)}</p>
        <p><strong>Details:</strong> ${escapeHtml(input.details || "Not provided")}</p>
      </div>
    `,
    footerNote: "Internal Exilence notification from the pilot checkout.",
  });
  await sendEmail({ to: NOTIFY, from: NOTIFY, subject: email.subject, html: email.html, text: email.text, replyTo: input.email }).catch(
    (error) => console.error("Pilot notification failed:", error),
  );
}
