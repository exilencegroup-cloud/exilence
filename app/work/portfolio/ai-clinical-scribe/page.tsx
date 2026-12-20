"use client";

import Hero from "./sections/Hero";
import Features from "./sections/Features";
import AllScreens from "./sections/AllScreens";
import BuiltFor from "./sections/BuiltFor";
import CTA from "./sections/CTA";
import { SCRIBE_CSS } from "../../../sections/InteractivePrototype";
import { PAGE_CSS } from "./sections/shared";

export default function ClinicalScribePortfolio() {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#0A0A0B] text-white">
      <style>{SCRIBE_CSS + PAGE_CSS}</style>
      <Hero />
      <Features />
      <AllScreens />
      <BuiltFor />
      <CTA />
    </main>
  );
}
