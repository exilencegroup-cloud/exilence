import { NextRequest, NextResponse } from "next/server";

import { db } from "@/app/lib/database";
import { sendEmail } from "@/app/lib/brevoService";
import { BRAND, buildBrandedEmail, escapeHtml } from "@/app/lib/brandSystem";
import { verifyStripeSignature } from "@/app/lib/stripeCheckout";
import { PILOT_OFFER } from "@/app/data/offer";

export const runtime = "nodejs";

const NOTIFY = "exilencegroup@gmail.com";

// Stripe calls this after a pilot is paid: mark the lead as a customer, send the buyer their kickoff link,
// and tell the team. Configure the endpoint in Stripe for the checkout.session.completed event.
export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const rawBody = await request.text();
  if (!verifyStripeSignature(rawBody, request.headers.get("stripe-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event?.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }

  const session = event.data?.object || {};
  if (session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const meta = (session.metadata || {}) as Record<string, string>;
  const buyerEmail: string = session.customer_details?.email || session.customer_email || "";
  const buyerName: string = meta.name || session.customer_details?.name || "";
  const amount = typeof session.amount_total === "number" ? (session.amount_total / 100).toFixed(2) : "";

  if (meta.lead_id) {
    await db.leads.update(meta.lead_id, { status: "customer" }).catch((e) => console.error("Lead update failed:", e));
    await db.activityLog
      .logLeadEvent(meta.lead_id, "pilot_paid", { session_id: session.id, amount, workflow: meta.workflow })
      .catch(() => {});
  }

  if (buyerEmail) {
    const welcome = buildBrandedEmail({
      subject: "Your AI automation pilot is confirmed: book your kickoff",
      title: "Your pilot is confirmed",
      eyebrow: PILOT_OFFER.name,
      recipientName: buyerName.split(" ")[0] || undefined,
      bodyHtml: `
        <p>Thank you. Your payment is confirmed and your ${PILOT_OFFER.days}-day pilot is reserved.</p>
        <div class="panel">
          <p><strong>Workflow:</strong> ${escapeHtml(meta.workflow || "To confirm at kickoff")}</p>
          <p><strong>Website:</strong> ${escapeHtml(meta.website || "")}</p>
        </div>
        <p><strong>Next step:</strong> book a 30-minute kickoff. We will agree the measurable target, list the tools to connect, and the ${PILOT_OFFER.days}-day clock starts once we have access.</p>
        <p>${escapeHtml(PILOT_OFFER.guarantee)}</p>
        <p>Your receipt and invoice come separately from Stripe. Reply to this email with any questions.</p>
      `,
      cta: { label: "Book your kickoff call", url: BRAND.calendlyUrl },
      footerNote: "You are receiving this because you purchased an Exilence pilot.",
    });
    await sendEmail({ to: buyerEmail, from: NOTIFY, subject: welcome.subject, html: welcome.html, text: welcome.text, replyTo: NOTIFY }).catch(
      (e) => console.error("Pilot welcome email failed:", e),
    );
  }

  const internal = buildBrandedEmail({
    subject: `PAID pilot - ${buyerName || buyerEmail} ($${amount})`,
    title: "Pilot paid",
    eyebrow: "Stripe",
    bodyHtml: `
      <div class="panel">
        <p><strong>Name:</strong> ${escapeHtml(buyerName)}</p>
        <p><strong>Email:</strong> ${escapeHtml(buyerEmail)}</p>
        <p><strong>Website:</strong> ${escapeHtml(meta.website || "")}</p>
        <p><strong>Workflow:</strong> ${escapeHtml(meta.workflow || "")}</p>
        <p><strong>Details:</strong> ${escapeHtml(meta.details || "Not provided")}</p>
        <p><strong>Amount:</strong> $${escapeHtml(amount)}</p>
      </div>
      <p>The buyer has been sent the kickoff booking link.</p>
    `,
    footerNote: "Internal Exilence notification from the pilot checkout.",
  });
  await sendEmail({ to: NOTIFY, from: NOTIFY, subject: internal.subject, html: internal.html, text: internal.text, replyTo: buyerEmail || NOTIFY }).catch(
    (e) => console.error("Pilot internal email failed:", e),
  );

  return NextResponse.json({ received: true });
}
