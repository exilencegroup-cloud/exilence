"use client";

import { Building2, Stethoscope, UserRound } from "lucide-react";
import { Eyebrow, Reveal } from "./shared";

const AUDIENCES = [
  {
    icon: Building2,
    title: "Hospitals",
    body: "Many departments and many clinicians, one consistent way of documenting, connected to the hospital EMR.",
  },
  {
    icon: Stethoscope,
    title: "Clinics",
    body: "Busy outpatient lists where every minute spent typing notes is a minute taken from the next patient.",
  },
  {
    icon: UserRound,
    title: "Individual practitioners",
    body: "A scribe for the solo doctor: record on a phone or laptop and leave each visit with the note done.",
  },
];

export default function BuiltFor() {
  return (
    <section className="relative bg-[#0A0A0B] py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 xl:px-20">
        <Reveal className="mb-12 text-center">
          <Eyebrow>Built for</Eyebrow>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight text-white">
            Wherever care is documented
          </h2>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {AUDIENCES.map(({ icon: Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 100}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-white/20 md:p-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#00F0FF]/10 text-[#00F0FF]">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-xl font-bold text-white">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#D4D4D8] md:text-base">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
