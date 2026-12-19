"use client";

import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";

import Footer from "@/app/sections/Footer";
import { trackButtonClick, trackEvent } from "@/app/lib/analytics";

import OpportunityFinderAnalysisStrip from "./OpportunityFinderAnalysisStrip";
import OpportunityFinderHero from "./OpportunityFinderHero";
import OpportunityFinderReport from "./OpportunityFinderReport";
import OpportunityFinderScanState from "./OpportunityFinderScanState";

type OpportunityFinderResponse = {
  url: string;
  normalizedUrl: string;
  report: {
    automationReadinessScore: {
      score: number;
      label: string;
      reason: string;
    };
    businessSummary: string;
    customerJourney: string;
    frictionPoints: string[];
    opportunities: Array<{
      name: string;
      useCase: string;
      impact: "Low" | "Medium" | "High";
      difficulty: "Low" | "Medium" | "High";
      journeyStage: string;
      businessValue: string;
      reason: string;
      evidence: string[];
    }>;
    recommendedFirstAutomation: {
      name: string;
      reason: string;
      evidence: string[];
    };
    roiLogic: {
      summary: string;
      confidence: "Low" | "Medium" | "High";
    };
    confidenceNotes: string[];
  };
};

type LeadCaptureForm = {
  name: string;
  email: string;
  phone_number: string;
  company: string;
  timeline: string;
};

const initialLeadCaptureForm: LeadCaptureForm = {
  name: "",
  email: "",
  phone_number: "",
  company: "",
  timeline: "",
};

export default function OpportunityFinderPageClient() {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<OpportunityFinderResponse | null>(null);
  const [leadForm, setLeadForm] = useState<LeadCaptureForm>(initialLeadCaptureForm);
  const [isSavingLead, setIsSavingLead] = useState(false);
  const [leadCaptureMessage, setLeadCaptureMessage] = useState<string | null>(null);
  const [leadCaptureError, setLeadCaptureError] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const scanStateRef = useRef<HTMLDivElement | null>(null);
  const reportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    trackEvent("page_view", {
      page: "/ai-automation-opportunity-finder",
      feature: "automation_opportunity_finder",
    });
  }, []);

  const normalizedDisplayUrl = useMemo(() => {
    if (!report) {
      return "";
    }

    try {
      return new URL(report.normalizedUrl).hostname;
    } catch {
      return report.normalizedUrl;
    }
  }, [report]);

  const showViewportIntro = !report;

  useEffect(() => {
    if (typeof window === "undefined" || !isLoading) {
      return;
    }

    const target = scanStateRef.current;
    if (!target) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isLoading]);

  useEffect(() => {
    if (typeof window === "undefined" || !report) {
      return;
    }

    const target = reportRef.current;
    if (!target) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [report]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUrl = url.trim();
    setError(null);
    setReport(null);
    setShareFeedback(null);
    setLeadCaptureMessage(null);
    setLeadCaptureError(null);

    if (!trimmedUrl) {
      setError("Please enter a website URL to scan.");
      return;
    }

    setIsLoading(true);
    await trackButtonClick("Find AI Opportunities", "opportunity_finder_hero");

    try {
      const response = await fetch("/api/ai-automation-opportunity-finder", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: trimmedUrl }),
      });

      let payload: OpportunityFinderResponse | { error?: string } = {};
      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        payload = (await response.json()) as OpportunityFinderResponse | { error?: string };
      }

      if (!response.ok) {
        const message =
          "error" in payload && payload.error
            ? payload.error
            : "Failed to scan automation opportunities.";
        setError(message);
        await trackEvent("form_submit", {
          form: "automation_opportunity_finder",
          success: false,
          reason: message,
        });
        return;
      }

      setReport(payload as OpportunityFinderResponse);
      await trackEvent("form_submit", {
        form: "automation_opportunity_finder",
        success: true,
        page: "/ai-automation-opportunity-finder",
      });
    } catch {
      const message = "Unable to complete the scan right now. Please try again.";
      setError(message);
      await trackEvent("form_submit", {
        form: "automation_opportunity_finder",
        success: false,
        reason: "network_error",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleLeadCaptureSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!report) {
      return;
    }

    setLeadCaptureMessage(null);
    setLeadCaptureError(null);

    const trimmedForm = {
      name: leadForm.name.trim(),
      email: leadForm.email.trim(),
      phone_number: leadForm.phone_number.trim(),
      company: leadForm.company.trim(),
      timeline: leadForm.timeline.trim(),
    };

    if (!trimmedForm.name || !trimmedForm.email) {
      setLeadCaptureError("Please enter your name and email so we can send the plan.");
      return;
    }

    setIsSavingLead(true);
    await trackButtonClick("Send my implementation plan", "opportunity_finder_report_lead_capture");

    try {
      const response = await fetch("/api/ai-automation-opportunity-finder/lead", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...trimmedForm,
          website: report.normalizedUrl,
          report: report.report,
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        setLeadCaptureError(payload?.error || "Could not save the details right now.");
        await trackEvent("form_submit", {
          form: "opportunity_finder_lead_capture",
          success: false,
          reason: payload?.error || "save_failed",
        });
        return;
      }

      setLeadCaptureMessage("Saved. The Exilence team received your scan details.");
      await trackEvent("form_submit", {
        form: "opportunity_finder_lead_capture",
        success: true,
        page: "/ai-automation-opportunity-finder",
      });
    } catch {
      setLeadCaptureError("Could not save the details right now. Please try again.");
      await trackEvent("form_submit", {
        form: "opportunity_finder_lead_capture",
        success: false,
        reason: "network_error",
      });
    } finally {
      setIsSavingLead(false);
    }
  }

  function updateLeadForm(field: keyof LeadCaptureForm, value: string) {
    setLeadForm((current) => ({ ...current, [field]: value }));
  }

  async function handleCopyPageLink() {
    setShareFeedback(null);
    await trackButtonClick("Copy page link", "opportunity_finder_report_cta");

    if (typeof window === "undefined" || !window.navigator?.clipboard?.writeText) {
      setShareFeedback("Clipboard access is unavailable on this device.");
      return;
    }

    try {
      await window.navigator.clipboard.writeText(window.location.href);
      setShareFeedback("Page link copied to clipboard.");
    } catch {
      setShareFeedback("Could not copy the page link. You can still share this page manually.");
    }
  }

  return (
    <main className="bg-[#0B0B0C]">
      <div className={showViewportIntro ? "flex min-h-screen flex-col" : undefined}>
        <OpportunityFinderHero
          url={url}
          error={error}
          isLoading={isLoading}
          fillViewport={showViewportIntro}
          onUrlChange={setUrl}
          onSubmit={handleSubmit}
        />
        <OpportunityFinderAnalysisStrip pinToBottom={showViewportIntro} />
      </div>
      {isLoading ? (
        <div ref={scanStateRef} tabIndex={-1} className="outline-none">
          <OpportunityFinderScanState />
        </div>
      ) : null}
      {report ? (
        <div ref={reportRef} tabIndex={-1} className="outline-none">
          <OpportunityFinderReport
            url={normalizedDisplayUrl || report.normalizedUrl}
            report={report.report}
          />
          <section className="px-6 pb-12 sm:px-10 lg:px-20 lg:pb-20">
            <div className="mx-auto max-w-6xl rounded-[24px] border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="text-sm uppercase tracking-[0.18em] text-zinc-400">
                    Next step with Exilence
                  </p>
                  <h2 className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
                    Turn the top recommendation into a production automation
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-zinc-300 sm:text-base">
                    Exilence can scope, design, and build{" "}
                    <span className="font-medium text-white">
                      {report.report.recommendedFirstAutomation.name}
                    </span>{" "}
                    around your real workflow, handoff points, and internal constraints.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="https://calendly.com/exilence/30min"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      trackButtonClick(
                        "Book an AI Strategy Call",
                        "opportunity_finder_report_cta",
                      ).catch(() => {});
                    }}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-colors hover:bg-zinc-200"
                  >
                    Book an AI Strategy Call
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      handleCopyPageLink().catch(() => {});
                    }}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-lg border border-white/15 bg-transparent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Copy Page Link
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-zinc-400">
                We use this report as the starting point for architecture, implementation priorities,
                and the fastest path to shipping the highest-leverage automation first.
              </p>
              <form
                onSubmit={handleLeadCaptureSubmit}
                className="mt-8 grid gap-4 border-t border-white/10 pt-6 lg:grid-cols-2"
              >
                <div className="lg:col-span-2">
                  <h3 className="text-xl font-semibold text-white">
                    Send the full scan details to Exilence
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-400">
                    Add your contact details and we will save this report as a lead with the scanned website,
                    recommendation, score, and opportunity notes.
                  </p>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">Name</span>
                  <input
                    type="text"
                    value={leadForm.name}
                    onChange={(event) => updateLeadForm("name", event.target.value)}
                    disabled={isSavingLead}
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-cyan-300/70"
                    placeholder="Your name"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">Email</span>
                  <input
                    type="email"
                    value={leadForm.email}
                    onChange={(event) => updateLeadForm("email", event.target.value)}
                    disabled={isSavingLead}
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-cyan-300/70"
                    placeholder="you@company.com"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">
                    Phone / WhatsApp
                  </span>
                  <input
                    type="tel"
                    value={leadForm.phone_number}
                    onChange={(event) => updateLeadForm("phone_number", event.target.value)}
                    disabled={isSavingLead}
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-cyan-300/70"
                    placeholder="+1 555 000 0000"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">Company</span>
                  <input
                    type="text"
                    value={leadForm.company}
                    onChange={(event) => updateLeadForm("company", event.target.value)}
                    disabled={isSavingLead}
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-cyan-300/70"
                    placeholder="Company name"
                  />
                </label>
                <label className="block lg:col-span-2">
                  <span className="mb-2 block text-sm font-medium text-zinc-200">
                    Timeline
                  </span>
                  <select
                    value={leadForm.timeline}
                    onChange={(event) => updateLeadForm("timeline", event.target.value)}
                    disabled={isSavingLead}
                    className="min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none transition focus:border-cyan-300/70"
                  >
                    <option value="" className="bg-[#111111]">Select timeline</option>
                    <option value="Immediately" className="bg-[#111111]">Immediately</option>
                    <option value="This month" className="bg-[#111111]">This month</option>
                    <option value="1-3 months" className="bg-[#111111]">1-3 months</option>
                    <option value="Researching options" className="bg-[#111111]">Researching options</option>
                  </select>
                </label>
                <div className="flex flex-col gap-3 lg:col-span-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={isSavingLead}
                    className="inline-flex min-h-[52px] items-center justify-center rounded-lg bg-cyan-300 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isSavingLead ? "Sending..." : "Send My Implementation Plan"}
                  </button>
                  {leadCaptureMessage ? (
                    <p className="text-sm text-cyan-200" role="status" aria-live="polite">
                      {leadCaptureMessage}
                    </p>
                  ) : null}
                  {leadCaptureError ? (
                    <p className="text-sm text-rose-300" role="alert">
                      {leadCaptureError}
                    </p>
                  ) : null}
                </div>
              </form>
              {shareFeedback ? (
                <p className="mt-4 text-sm text-zinc-300" role="status" aria-live="polite">
                  {shareFeedback}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}
      <Footer />
    </main>
  );
}
