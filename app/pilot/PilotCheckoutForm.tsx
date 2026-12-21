"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";

import { PILOT_OFFER } from "../data/offer";
import { trackButtonClick, trackEvent } from "../lib/analytics";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:border-white/30 focus:outline-none";

export default function PilotCheckoutForm() {
  const params = useSearchParams();
  const suggested = params.get("automation") || "";
  const [form, setForm] = useState({
    name: "",
    email: "",
    website: params.get("website") || "",
    workflow: "",
    details: suggested ? `From my AI automation report: ${suggested}` : "",
    acceptTerms: false,
    website_url: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelled = params.get("cancelled") === "1";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (form.website_url) return;
    if (!form.workflow) {
      setError("Please choose the workflow to automate.");
      return;
    }
    if (!form.acceptTerms) {
      setError("Please accept the pilot terms.");
      return;
    }
    setSubmitting(true);
    trackButtonClick("Continue to secure payment", "pilot_checkout").catch(() => {});
    try {
      const response = await fetch("/api/pilot/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload?.url) {
        setError(payload?.error || "Could not start checkout. Please try again.");
        trackEvent("form_submit", { form: "pilot_checkout", success: false }).catch(() => {});
        return;
      }
      trackEvent("form_submit", { form: "pilot_checkout", success: true, mode: payload.mode }).catch(() => {});
      window.location.href = payload.url;
    } catch {
      setError("Could not start checkout. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 sm:p-7">
      <p className="text-sm text-white/55">Fixed price</p>
      <p className="mt-1 text-4xl font-semibold">{PILOT_OFFER.priceLabel}</p>
      <p className="mt-1 text-sm text-white/55">One-time payment, refundable if the target is missed</p>

      {cancelled ? (
        <p className="mt-4 rounded-lg border border-white/15 p-3 text-sm text-[#D4D4D8]">
          Payment was cancelled. Your details are still here if you want to try again.
        </p>
      ) : null}

      <input
        type="text"
        name="website_url"
        value={form.website_url}
        onChange={(e) => setForm({ ...form, website_url: e.target.value })}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="mt-6 grid gap-4">
        <label className="block">
          <span className="mb-2 block text-sm text-white/70">Your name</span>
          <input className={inputClass} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/70">Work email</span>
          <input className={inputClass} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/70">Company website</span>
          <input className={inputClass} required value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="yourcompany.com" />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/70">Workflow to automate</span>
          <select
            className={`${inputClass} cursor-pointer`}
            required
            value={form.workflow}
            onChange={(e) => setForm({ ...form, workflow: e.target.value })}
          >
            <option value="" className="bg-[#1a1a1a]">Choose one</option>
            {PILOT_OFFER.workflows.map((w) => (
              <option key={w.value} value={w.value} className="bg-[#1a1a1a]">
                {w.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm text-white/70">Anything we should know? (optional)</span>
          <textarea
            className={`${inputClass} resize-none`}
            rows={3}
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
            placeholder="The tools you use, how the work is done today..."
          />
        </label>
        <label className="flex items-start gap-3 text-sm text-[#D4D4D8]">
          <input
            type="checkbox"
            className="mt-1"
            checked={form.acceptTerms}
            onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })}
          />
          <span>
            I accept the{" "}
            <a href="#pilot-terms" className="underline hover:text-white">
              pilot terms
            </a>
            .
          </span>
        </label>
      </div>

      {error ? (
        <p className="mt-4 text-sm text-rose-300" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={submitting}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-6 py-4 font-semibold text-[#0B0B0C] transition-colors hover:bg-[#D4D4D8] disabled:opacity-70"
      >
        <Lock className="h-4 w-4" />
        {submitting ? "Starting secure checkout..." : "Continue to secure payment"}
      </button>
      <p className="mt-3 text-center text-xs text-white/45">Card payment by Stripe. You book your kickoff right after paying.</p>
    </form>
  );
}
