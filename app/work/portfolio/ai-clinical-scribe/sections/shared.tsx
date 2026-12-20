"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, Mic, Receipt, Sparkles, Users } from "lucide-react";
import { TRANSCRIPT } from "../../../../sections/InteractivePrototype";

export const ACCENT = "#00F0FF";

// Light, CSS-only motion for this page. The app-screen keyframes (xp-*) come
// from SCRIBE_CSS in the homepage prototype section.
export const PAGE_CSS = `
.cs-reveal { opacity: 0; transform: translateY(24px); transition: opacity .7s cubic-bezier(.22,1,.36,1), transform .7s cubic-bezier(.22,1,.36,1); }
.cs-reveal.cs-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .cs-reveal { opacity: 1 !important; transform: none !important; transition: none !important; }
}
`;

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

export function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, inView };
}

// Fades a block in once, the first time it scrolls into view.
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={`cs-reveal ${shown ? "cs-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// Simulated live consultation: transcript lines arrive one by one and the
// timer ticks, only while on screen and never with reduced motion.
export function useLiveConsultation(active: boolean, reduced: boolean) {
  const [lines, setLines] = useState(1);
  const [seconds, setSeconds] = useState(163);

  useEffect(() => {
    if (reduced) {
      setLines(TRANSCRIPT.length);
      return;
    }
    if (!active) return;
    setLines(1);
    const id = window.setInterval(
      () => setLines((n) => (n >= TRANSCRIPT.length ? 1 : n + 1)),
      1400
    );
    return () => window.clearInterval(id);
  }, [active, reduced]);

  useEffect(() => {
    if (!active || reduced) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [active, reduced]);

  const time = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return { lines, time };
}

const NAV = [LayoutDashboard, Mic, Sparkles, Receipt, Users];

// The dark desktop app window, same chrome as the homepage prototype.
// `nav` is the highlighted sidebar icon: 1 live, 2 summary, 3 billing, 4 patients.
export function ScribeWindow({
  nav,
  children,
  className = "",
  minHeight = false,
}: {
  nav: number;
  children: React.ReactNode;
  className?: string;
  minHeight?: boolean;
}) {
  return (
    <div
      className={`relative rounded-2xl border border-white/10 bg-[#111113] ${className}`}
      style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 40px 120px -30px rgba(0,240,255,0.18)" }}
    >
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
      <div className={`flex ${minHeight ? "min-h-[420px]" : ""}`}>
        <nav aria-hidden className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-white/[0.07] py-4 sm:flex">
          {NAV.map((Icon, i) => (
            <span
              key={i}
              className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                i === nav ? "bg-[#00F0FF]/10 text-[#00F0FF]" : "text-white/35"
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
          ))}
        </nav>
        <div className="min-w-0 flex-1 p-4 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="text-sm uppercase tracking-widest text-[#00F0FF]">{children}</span>;
}

export function SampleNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-center text-xs text-white/35 ${className}`}>
      Product preview · sample data only, no real patient information
    </p>
  );
}
