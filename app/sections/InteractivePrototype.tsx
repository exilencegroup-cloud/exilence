"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CheckCircle2,
  ClipboardList,
  CloudUpload,
  FileText,
  LayoutDashboard,
  Mic,
  Pill,
  Receipt,
  Search,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// "Featured Product": AI Clinical Scribe Platform, rebuilt as a live,
// clickable mock in the Exilence dark style. No screenshots: every screen is
// drawn in code so it stays crisp and light.

const VIEWS = [
  {
    title: "Live consultation",
    desc: "The AI listens to the visit and writes the transcript in real time.",
  },
  {
    title: "AI clinical summary",
    desc: "Symptoms, diagnosis, medications and plan, drafted before the patient leaves.",
  },
  {
    title: "Billing codes & EMR sync",
    desc: "ICD-10 and CPT codes suggested, then synced straight to the EMR.",
  },
  {
    title: "Patient records",
    desc: "Every visit, note and code organised by patient, with a full audit trail.",
  },
];

export const FEATURES = ["Real-time transcription", "EMR integration", "Multi-language", "Offline capable"];

export const TRANSCRIPT = [
  { who: "Doctor", text: "Good morning, how are you feeling today?", t: "10:30:15" },
  { who: "Patient", text: "I've had a headache and fever since yesterday evening.", t: "10:30:18" },
  { who: "Doctor", text: "Any cough, sore throat or body pain?", t: "10:30:24" },
  { who: "Patient", text: "Mild cough and body pain. No sore throat.", t: "10:30:31" },
  { who: "Doctor", text: "Any other conditions or allergies?", t: "10:30:36" },
  { who: "Patient", text: "No allergies. I'm generally healthy.", t: "10:30:42" },
];

const SUMMARY = [
  { icon: Stethoscope, label: "Key symptoms", value: "Fever, headache, body pain, mild cough" },
  { icon: ClipboardList, label: "Probable diagnosis", value: "Acute viral infection (ICD-10: B34.9)" },
  { icon: Pill, label: "Medications", value: "Paracetamol 500mg TID · Cetirizine 10mg OD" },
  { icon: FileText, label: "Treatment plan", value: "Rest, hydration. Review in 3 days if no improvement." },
];

const CODES = [
  { sys: "ICD-10", code: "B34.9", desc: "Viral infection, unspecified" },
  { sys: "CPT", code: "99213", desc: "Office / outpatient visit, est." },
  { sys: "ICD-10", code: "R50.9", desc: "Fever, unspecified" },
];

const PATIENTS = [
  { name: "Sarah Johnson", mrn: "12345678", date: "Today, 10:30", dur: "14:32", status: "Completed" },
  { name: "Robert Williams", mrn: "87654321", date: "Today, 09:15", dur: "22:18", status: "Completed" },
  { name: "Emily Davis", mrn: "11223344", date: "Yesterday, 16:45", dur: "18:45", status: "In progress" },
  { name: "Michael Brown", mrn: "99887766", date: "Yesterday, 11:20", dur: "12:05", status: "Draft" },
];

const SLIDE_MS = 7000;
export const BARS = 64;

export default function InteractivePrototype() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [lines, setLines] = useState(1);
  const [seconds, setSeconds] = useState(163);

  // Entrance animation, matching the other homepage sections.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headRef.current,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: headRef.current, start: "top 80%", toggleActions: "play none none reverse" },
        }
      );
    });
    return () => ctx.revert();
  }, []);

  // Only animate while the section is on screen.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => {
      io.disconnect();
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const running = inView && !paused && !reduced;

  // Autoplay through the four views.
  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % VIEWS.length), SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [running, active]);

  // Live consultation: transcript lines arrive one by one, timer ticks.
  useEffect(() => {
    if (active !== 0) return;
    if (reduced) {
      setLines(TRANSCRIPT.length);
      return;
    }
    setLines(1);
    if (!inView) return;
    const id = window.setInterval(() => setLines((n) => Math.min(TRANSCRIPT.length, n + 1)), 1000);
    return () => window.clearInterval(id);
  }, [active, inView, reduced]);

  useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [inView, reduced]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <section
      ref={sectionRef}
      id="prototype"
      aria-labelledby="prototype-heading"
      className="relative overflow-hidden bg-[#0A0A0A] px-6 py-20 sm:px-10 lg:px-20 lg:py-32"
    >
      <style>{SCRIBE_CSS}</style>

      {/* Soft backdrop glow */}
      <div aria-hidden className="pointer-events-none absolute right-[-10%] top-1/3 h-[520px] w-[720px] rounded-full bg-[#00F0FF]/[0.05] blur-[120px]" />

      <div className="relative mx-auto min-w-0 max-w-[1280px]">
        <div ref={headRef} className="mb-12 lg:mb-16">
          <span className="text-sm uppercase tracking-widest text-[#00F0FF]">Featured Product</span>
          <h2
            id="prototype-heading"
            className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight text-white"
          >
            AI Clinical Scribe Platform
          </h2>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[#D4D4D8]">
            An AI medical scribe that listens to doctor–patient consultations and writes the clinical
            note, summary and billing codes automatically. Less admin, more accurate records.
          </p>
        </div>

        <div
          className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* Left: numbered views */}
          <div className="min-w-0 lg:col-span-5">
            <div className="mb-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 text-xs font-medium text-[#00F0FF]">
                Healthcare · AI Product
              </span>
            </div>

            <div role="tablist" aria-label="Prototype screens" className="space-y-2">
              {VIEWS.map((v, i) => {
                const on = i === active;
                return (
                  <button
                    key={v.title}
                    role="tab"
                    id={`proto-tab-${i}`}
                    aria-selected={on}
                    aria-controls="proto-panel"
                    onClick={() => setActive(i)}
                    className={`group relative w-full overflow-hidden rounded-xl border px-5 py-4 text-left transition-colors duration-300 ${
                      on
                        ? "border-white/15 bg-white/[0.06]"
                        : "border-transparent hover:border-white/10 hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={`font-mono text-sm tabular-nums transition-colors ${
                          on ? "text-[#00F0FF]" : "text-white/30"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className={`font-semibold transition-colors ${on ? "text-white" : "text-white/60"}`}>
                          {v.title}
                        </p>
                        <p
                          className={`grid text-sm text-[#A1A1AA] transition-all duration-300 ${
                            on ? "mt-1 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <span className="overflow-hidden">{v.desc}</span>
                        </p>
                      </div>
                    </div>
                    {on && (
                      <span
                        aria-hidden
                        key={`bar-${active}`}
                        className="xp-progress absolute bottom-0 left-0 h-[2px] bg-[#00F0FF]"
                        style={{
                          animationDuration: `${SLIDE_MS}ms`,
                          animationPlayState: running ? "running" : "paused",
                          width: reduced ? "100%" : undefined,
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Key features">
              {FEATURES.map((f) => (
                <li
                  key={f}
                  className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-[#D4D4D8]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden />
                  {f}
                </li>
              ))}
            </ul>

            <p className="mt-10 text-sm text-[#A1A1AA]">Built for hospitals, clinics and individual practitioners</p>
          </div>

          {/* Right: the app mock */}
          <div className="min-w-0 lg:col-span-7">
            <div
              className="relative rounded-2xl border border-white/10 bg-[#111113]"
              style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 40px 120px -30px rgba(0,240,255,0.18)" }}
            >
              {/* Window chrome */}
              <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
                <div className="flex gap-1.5" aria-hidden>
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </div>
                <div className="flex items-center gap-2 text-xs font-medium text-white/70">
                  <Sparkles className="h-3.5 w-3.5 text-[#00F0FF]" aria-hidden />
                  AI Clinical Scribe
                </div>
                <div className="ml-auto hidden items-center gap-2 sm:flex">
                  <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-white/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> EMR connected
                  </span>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-white/60">English (US)</span>
                </div>
              </div>

              <div className="flex min-h-[440px] sm:min-h-[460px]">
                {/* Sidebar */}
                <nav aria-hidden className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-white/[0.07] py-4 sm:flex">
                  {[LayoutDashboard, Mic, Sparkles, Receipt, Users].map((Icon, i) => (
                    <span
                      key={i}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                        i - 1 === active ? "bg-[#00F0FF]/10 text-[#00F0FF]" : "text-white/35"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  ))}
                </nav>

                {/* Screen */}
                <div
                  id="proto-panel"
                  role="tabpanel"
                  aria-labelledby={`proto-tab-${active}`}
                  className="min-w-0 flex-1 p-4 sm:p-6"
                >
                  {/* All four screens share one grid cell, so the frame is always
                      as tall as the tallest screen and never jumps when it switches. */}
                  <div className="grid">
                    {[0, 1, 2, 3].map((i) => {
                      const on = i === active;
                      return (
                        <div
                          key={on ? `on-${i}` : `off-${i}`}
                          aria-hidden={!on}
                          className={`min-w-0 [grid-area:1/1] ${on ? "xp-fade" : "invisible"}`}
                        >
                          {i === 0 && (
                            <LiveView lines={lines} time={`${mm}:${ss}`} animate={on && inView && !reduced} />
                          )}
                          {i === 1 && <SummaryView />}
                          {i === 2 && <BillingView />}
                          {i === 3 && <PatientsView />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-white/35">
              Product preview · sample data only, no real patient information
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ScreenTitle({ title, sub, right }: { title: string; sub: string; right?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-base font-semibold text-white sm:text-lg">{title}</p>
        <p className="mt-0.5 text-xs text-white/45">{sub}</p>
      </div>
      {right}
    </div>
  );
}

export function LiveView({ lines, time, animate }: { lines: number; time: string; animate: boolean }) {
  return (
    <div>
      <ScreenTitle
        title="Consultation in progress"
        sub="Recording and transcribing in real time"
        right={
          <span className="flex items-center gap-2 rounded-full border border-red-400/30 bg-red-400/10 px-3 py-1 text-[11px] font-medium text-red-300">
            <span className={`h-1.5 w-1.5 rounded-full bg-red-400 ${animate ? "xp-blink" : ""}`} />
            LIVE · <span className="tabular-nums">{time}</span>
          </span>
        }
      />

      <div className="flex items-center gap-5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          {animate && <span className="xp-ring absolute inset-0 rounded-full bg-[#00F0FF]/25" />}
          <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#00F0FF] text-[#0B0B0C]">
            <Mic className="h-5 w-5" />
          </span>
        </div>
        <div className="flex h-12 min-w-0 flex-1 items-center justify-between gap-[3px] overflow-hidden" aria-hidden>
          {Array.from({ length: BARS }).map((_, i) => (
            <span
              key={i}
              className={`w-[3px] shrink-0 rounded-full bg-gradient-to-t from-[#00F0FF] to-white/80 ${animate ? "xp-bar" : ""}`}
              style={{
                height: `${18 + ((i * 37) % 70)}%`,
                animationDelay: `${(i % 11) * -0.13}s`,
                animationDuration: `${0.9 + (i % 5) * 0.15}s`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-white">Live transcription</p>
          <span className="rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">Real-time</span>
        </div>
        <ul className="space-y-2.5" aria-live="off">
          {/* Every line is laid out from the start (not-yet-spoken ones are
              invisible), so the box keeps its height as the transcript fills in. */}
          {TRANSCRIPT.map((l, i) => (
            <li
              key={i}
              aria-hidden={i >= lines}
              className={`flex gap-3 text-[13px] leading-snug ${i < lines ? "xp-line" : "invisible"}`}
            >
              <span className={`w-14 shrink-0 font-medium ${l.who === "Doctor" ? "text-[#00F0FF]" : "text-white/55"}`}>
                {l.who}
              </span>
              <span className="flex-1 text-white/85">{l.text}</span>
              <span className="hidden shrink-0 text-[11px] tabular-nums text-white/30 sm:inline">{l.t}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-center gap-2 text-[11px] text-white/40">
          <Sparkles className="h-3 w-3 text-[#00F0FF]" aria-hidden /> AI is listening and transcribing…
        </p>
      </div>
    </div>
  );
}

export function SummaryView() {
  return (
    <div>
      <ScreenTitle
        title="AI summary"
        sub="Drafted from the consultation. Edit anything before it's saved."
        right={
          <span className="flex items-center gap-1.5 rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 text-[11px] font-medium text-[#00F0FF]">
            <Sparkles className="h-3 w-3" aria-hidden /> Generated in 4s
          </span>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {SUMMARY.map(({ icon: Icon, label, value }, i) => (
          <div
            key={label}
            className="xp-line flex gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 sm:block"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[#00F0FF] sm:mb-3">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-medium text-white">{label}</p>
              <p className="mt-1 text-[13px] leading-snug text-white/60">{value}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-white/55">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden /> Saved automatically
        </p>
        <span className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0B0B0C]">Finish &amp; generate note</span>
      </div>
    </div>
  );
}

export function BillingView() {
  return (
    <div>
      <ScreenTitle title="Billing codes" sub="Live suggestions from the consultation" />
      <div className="overflow-hidden rounded-xl border border-white/[0.07]">
        {CODES.map((c, i) => (
          <div
            key={c.code}
            className="xp-line flex items-center gap-4 border-b border-white/[0.06] bg-white/[0.02] px-4 py-3.5 last:border-b-0"
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <span className="w-14 shrink-0 text-xs font-medium text-white/50">{c.sys}</span>
            <span className="rounded-md bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-xs font-semibold text-[#00F0FF]">{c.code}</span>
            <span className="truncate text-[13px] text-white/70">{c.desc}</span>
            <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="flex items-center gap-3">
            <CloudUpload className="h-5 w-5 text-[#00F0FF]" aria-hidden />
            <div>
              <p className="text-sm font-medium text-white">EMR integration</p>
              <p className="text-xs text-white/50">Connected to practice EMR</p>
            </div>
            <span className="ml-auto rounded-full bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">Synced</span>
          </div>
          <p className="mt-3 text-[11px] text-white/35">Last sync: today, 10:29</p>
        </div>
        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
          <p className="text-sm font-medium text-white">This week</p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {[
              ["48", "visits"],
              ["92%", "auto-coded"],
              ["6.5h", "saved"],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="text-lg font-semibold text-white">{v}</p>
                <p className="text-[10px] text-white/45">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PatientsView() {
  return (
    <div>
      <ScreenTitle
        title="Patients"
        sub="Every visit, note and code in one record"
        right={
          <span className="hidden items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/40 sm:flex">
            <Search className="h-3.5 w-3.5" aria-hidden /> Search patients
          </span>
        }
      />
      <div className="overflow-hidden rounded-xl border border-white/[0.07]">
        <div className="grid grid-cols-[1.6fr_1fr_auto] gap-3 border-b border-white/[0.07] bg-white/[0.03] px-4 py-2.5 text-[11px] uppercase tracking-wider text-white/40 sm:grid-cols-[1.6fr_1.2fr_0.6fr_auto]">
          <span>Patient</span>
          <span>Last visit</span>
          <span className="hidden sm:block">Duration</span>
          <span>Status</span>
        </div>
        {PATIENTS.map((p, i) => (
          <div
            key={p.mrn}
            className="xp-line grid grid-cols-[1.6fr_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-3 last:border-b-0 sm:grid-cols-[1.6fr_1.2fr_0.6fr_auto]"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[11px] font-semibold text-white/80">
                {p.name.split(" ").map((n) => n[0]).join("")}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white">{p.name}</p>
                <p className="text-[11px] text-white/40">MRN {p.mrn}</p>
              </div>
            </div>
            <span className="text-[12px] text-white/60">{p.date}</span>
            <span className="hidden text-[12px] tabular-nums text-white/60 sm:block">{p.dur}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                p.status === "Completed"
                  ? "bg-emerald-400/10 text-emerald-300"
                  : p.status === "In progress"
                  ? "bg-[#00F0FF]/10 text-[#00F0FF]"
                  : "bg-white/[0.06] text-white/50"
              }`}
            >
              {p.status}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-[11px] text-white/40">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden /> Two-way EMR sync · full audit trail for every generated note
      </p>
    </div>
  );
}

export const SCRIBE_CSS = `
@keyframes xpProgress { from { width: 0 } to { width: 100% } }
.xp-progress { animation-name: xpProgress; animation-timing-function: linear; animation-fill-mode: forwards; }
@keyframes xpFade { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
.xp-fade { animation: xpFade .45s cubic-bezier(.2,.7,.2,1) both; }
.xp-line { animation: xpFade .45s cubic-bezier(.2,.7,.2,1) both; }
@keyframes xpBar { 0%,100% { transform: scaleY(.35) } 50% { transform: scaleY(1) } }
.xp-bar { animation: xpBar 1s ease-in-out infinite; transform-origin: center; }
@keyframes xpRing { 0% { transform: scale(1); opacity: .6 } 100% { transform: scale(1.7); opacity: 0 } }
.xp-ring { animation: xpRing 1.6s ease-out infinite; }
@keyframes xpBlink { 50% { opacity: .2 } }
.xp-blink { animation: xpBlink 1.2s steps(2) infinite; }
@media (prefers-reduced-motion: reduce) {
  .xp-fade, .xp-line, .xp-bar, .xp-ring, .xp-blink, .xp-progress { animation: none !important; }
}
`;

// Compact, static still of the app (window chrome + AI summary screen) for
// use as a card visual elsewhere, e.g. the Work page's featured grid. Sized
// for small containers: fixed two-column grid and no viewport breakpoints.
const PREVIEW_W = 380;

export function ScribeAppPreview({ className = "" }: { className?: string }) {
  // Laid out at a fixed desktop width, then scaled to whatever width the
  // container has, so it reads the same in a narrow card as in a wide one.
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / PREVIEW_W));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={boxRef} aria-hidden className={`w-full ${className}`}>
    <div
      className="origin-top-left rounded-xl border border-white/10 bg-[#111113]"
      style={{
        width: PREVIEW_W,
        transform: `scale(${scale})`,
        boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 30px 80px -30px rgba(0,240,255,0.25)",
      }}
    >
      <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-3 py-2">
        <div className="flex gap-1">
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/70">
          <Sparkles className="h-3 w-3 text-[#00F0FF]" />
          AI Clinical Scribe
        </div>
        <span className="ml-auto flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[9px] text-white/60">
          <span className="h-1 w-1 rounded-full bg-emerald-400" /> EMR connected
        </span>
      </div>
      <div className="flex">
        <div className="flex w-9 shrink-0 flex-col items-center gap-1.5 border-r border-white/[0.07] py-3">
          {[LayoutDashboard, Mic, Sparkles, Receipt, Users].map((Icon, i) => (
            <span
              key={i}
              className={`flex h-6 w-6 items-center justify-center rounded-md ${
                i === 2 ? "bg-[#00F0FF]/10 text-[#00F0FF]" : "text-white/35"
              }`}
            >
              <Icon className="h-3 w-3" />
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-3">
          <div className="mb-2.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-white">AI summary</p>
              <p className="truncate text-[9px] text-white/45">Drafted from the consultation</p>
            </div>
            <span className="flex shrink-0 items-center gap-1 rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-2 py-0.5 text-[9px] font-medium text-[#00F0FF]">
              <Sparkles className="h-2.5 w-2.5" /> Generated in 4s
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SUMMARY.map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2">
                <span className="mb-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-white/[0.06] text-[#00F0FF]">
                  <Icon className="h-2.5 w-2.5" />
                </span>
                <p className="text-[10px] font-medium text-white">{label}</p>
                <p className="mt-0.5 line-clamp-2 text-[9px] leading-snug text-white/60">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
