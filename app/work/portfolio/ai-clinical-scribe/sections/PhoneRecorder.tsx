"use client";

import { ChevronLeft, CloudOff, Mic, Pause, PenLine, Sparkles } from "lucide-react";
import { TRANSCRIPT } from "../../../../sections/InteractivePrototype";
import { useInView, useLiveConsultation, useReducedMotion } from "./shared";

const PHONE_BARS = 34;

// A dark phone running the mobile recording screen, drawn in code in the same
// style as the desktop app.
export default function PhoneRecorder() {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const animate = inView && !reduced;
  const { lines, time } = useLiveConsultation(inView, reduced);
  // Show the two most recent lines of the conversation.
  const recent = TRANSCRIPT.slice(Math.max(0, lines - 2), lines);

  return (
    <div ref={ref} className="relative flex justify-center py-4">
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00F0FF]/[0.07] blur-[100px]" />

      <div
        role="img"
        aria-label="AI Clinical Scribe mobile app recording a consultation, with a live waveform, timer and doctor and patient speaker labels"
        className="relative w-[290px] max-w-full rounded-[2.75rem] border border-white/15 bg-[#050506] p-2.5"
        style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 40px 120px -30px rgba(0,240,255,0.25)" }}
      >
        <div className="relative overflow-hidden rounded-[2.25rem] bg-[#111113]">
          {/* Status bar + dynamic island */}
          <div className="relative flex items-center justify-between px-6 pb-2 pt-3 text-[10px] font-medium text-white/70">
            <span className="tabular-nums">10:32</span>
            <span className="absolute left-1/2 top-2.5 h-5 w-20 -translate-x-1/2 rounded-full bg-black" />
            <span className="flex items-center gap-1">
              <span className="h-2 w-3 rounded-[2px] border border-white/50" />
            </span>
          </div>

          {/* App header */}
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 pb-3 pt-1">
            <ChevronLeft className="h-4 w-4 text-white/40" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-white">Sarah Johnson</p>
              <p className="text-[10px] text-white/40">MRN 12345678</p>
            </div>
            <span className="ml-auto flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-[9px] font-medium text-amber-200">
              <CloudOff className="h-2.5 w-2.5" aria-hidden /> Offline capture
            </span>
          </div>

          <div className="px-4 pb-5 pt-5">
            {/* Recording state + timer */}
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-400/30 bg-red-400/10 px-2.5 py-0.5 text-[10px] font-medium text-red-300">
                <span className={`h-1.5 w-1.5 rounded-full bg-red-400 ${animate ? "xp-blink" : ""}`} /> Recording
              </span>
              <p className="mt-3 text-4xl font-semibold tabular-nums tracking-tight text-white">{time}</p>
            </div>

            {/* Live waveform */}
            <div className="mt-5 flex h-14 items-center justify-between gap-[3px]" aria-hidden>
              {Array.from({ length: PHONE_BARS }).map((_, i) => (
                <span
                  key={i}
                  className={`w-[3px] shrink-0 rounded-full bg-gradient-to-t from-[#00F0FF] to-white/80 ${animate ? "xp-bar" : ""}`}
                  style={{
                    height: `${16 + ((i * 41) % 76)}%`,
                    animationDelay: `${(i % 9) * -0.14}s`,
                    animationDuration: `${0.85 + (i % 4) * 0.15}s`,
                  }}
                />
              ))}
            </div>

            {/* Speaker-labelled transcript */}
            <div className="mt-5 flex h-[156px] flex-col justify-end gap-2 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
              {recent.map((l) => (
                <div key={l.t} className="xp-line">
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${
                      l.who === "Doctor" ? "bg-[#00F0FF]/10 text-[#00F0FF]" : "bg-white/[0.07] text-white/60"
                    }`}
                  >
                    {l.who}
                  </span>
                  <p className="mt-1 text-[12px] leading-snug text-white/85">{l.text}</p>
                </div>
              ))}
              <p className="flex items-center gap-1.5 pt-1 text-[10px] text-white/40">
                <Sparkles className="h-3 w-3 text-[#00F0FF]" aria-hidden /> Speakers detected automatically
              </p>
            </div>

            {/* Controls */}
            <div className="mt-6 flex items-center justify-center gap-7">
              <span className="flex flex-col items-center gap-1 text-[9px] text-white/45">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80">
                  <Pause className="h-4 w-4" aria-hidden />
                </span>
                Pause
              </span>
              <span className="relative flex h-16 w-16 items-center justify-center">
                {animate && <span className="xp-ring absolute inset-0 rounded-full bg-[#00F0FF]/25" />}
                <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-[#00F0FF] text-[#0B0B0C]">
                  <Mic className="h-6 w-6" aria-hidden />
                </span>
              </span>
              <span className="flex flex-col items-center gap-1 text-[9px] text-white/45">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/80">
                  <PenLine className="h-4 w-4" aria-hidden />
                </span>
                Add note
              </span>
            </div>

            <div className="mt-6 rounded-xl bg-white py-2.5 text-center text-[12px] font-semibold text-[#0B0B0C]">
              Finish visit
            </div>
          </div>

          {/* Home indicator */}
          <div className="pb-2 pt-1">
            <span className="mx-auto block h-1 w-24 rounded-full bg-white/25" />
          </div>
        </div>
      </div>
    </div>
  );
}
