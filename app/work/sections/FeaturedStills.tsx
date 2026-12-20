"use client";

import { useEffect, useRef, useState } from "react";
import { ScribeAppPreview } from "../../sections/InteractivePrototype";
import { RapidRoutePhone } from "../portfolio/ai-quick-commerce/sections/PortfolioPoster";
import { BrandentifyPhone } from "../portfolio/brandentify/sections/PortfolioPoster";
import { SkillShotPhone } from "../portfolio/skillshot/sections/PortfolioPoster";
import { QDashboard } from "../portfolio/ai-crypto-exchange/sections/Hero";

// Code-drawn stills for the Featured work cards: each project's own hero
// mockup (phone or app window), scaled into the card's image area. Static:
// nothing in them animates.

// Lays its child out at a fixed width, then scales it to the container width.
function FitToWidth({ width, children }: { width: number; children: React.ReactNode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(1, el.clientWidth / width));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={boxRef} className="w-full">
      <div className="origin-top-left" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

// The hero phone at its desktop size (288 x 580), shown at 62%.
function PhoneStill({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-center">
      <div className="relative h-[360px] w-[179px]">
        <div className="absolute left-0 top-0 origin-top-left scale-[0.62]">{children}</div>
      </div>
    </div>
  );
}

const GLOW: Record<string, string> = {
  scribe: "rgba(0,240,255,0.10)",
  rapidroute: "rgba(96,165,250,0.14)",
  brandentify: "rgba(192,132,252,0.16)",
  q: "rgba(139,92,246,0.14)",
  skillshot: "rgba(95,211,166,0.14)",
};

const LABEL: Record<string, string> = {
  scribe: "AI summary screen of the app",
  rapidroute: "the RapidRoute shopping app on a phone",
  brandentify: "the Brandentify profile screen on a phone",
  q: "the Q investment dashboard",
  skillshot: "the SkillShot digital card screen on a phone",
};

export const FEATURED_STILLS = Object.keys(LABEL);

export default function FeaturedStill({ visual, title }: { visual: string; title: string }) {
  const lift = "transition-transform duration-700 group-hover:-translate-y-2";
  let still: React.ReactNode = null;
  if (visual === "scribe") still = <ScribeAppPreview className={lift} />;
  if (visual === "q")
    still = (
      <div className={lift}>
        <FitToWidth width={460}>
          <QDashboard fixed />
        </FitToWidth>
      </div>
    );
  const phone =
    visual === "rapidroute" ? <RapidRoutePhone className="w-72 h-[580px]" /> :
    visual === "brandentify" ? <BrandentifyPhone className="w-72 h-[580px]" /> :
    visual === "skillshot" ? <SkillShotPhone className="w-72 h-[580px]" /> : null;
  if (phone) still = <div className={lift}><PhoneStill>{phone}</PhoneStill></div>;

  return (
    <div
      role="img"
      aria-label={`${title}: ${LABEL[visual] ?? "product preview"}`}
      className={`absolute inset-0 overflow-hidden px-4 ${phone ? "pt-10" : "pt-14"}`}
      style={{ background: `radial-gradient(ellipse at top, ${GLOW[visual] ?? GLOW.scribe}, transparent 70%)` }}
    >
      <div aria-hidden className="pointer-events-none">{still}</div>
    </div>
  );
}
