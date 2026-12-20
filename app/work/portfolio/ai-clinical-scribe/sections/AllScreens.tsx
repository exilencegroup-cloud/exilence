"use client";

import {
  BillingView,
  LiveView,
  PatientsView,
  SummaryView,
  TRANSCRIPT,
} from "../../../../sections/InteractivePrototype";
import { Eyebrow, Reveal, SampleNote, ScribeWindow } from "./shared";

const SCREENS = [
  {
    title: "Live consultation",
    desc: "Recording, waveform and a running transcript, split by speaker.",
    nav: 1,
    view: () => <LiveView lines={TRANSCRIPT.length} time="02:43" animate={false} />,
  },
  {
    title: "AI clinical summary",
    desc: "Symptoms, diagnosis, medications and plan, ready to review and edit.",
    nav: 2,
    view: () => <SummaryView />,
  },
  {
    title: "Billing codes, EMR sync & analytics",
    desc: "ICD-10 and CPT suggestions, sync status and the week at a glance.",
    nav: 3,
    view: () => <BillingView />,
  },
  {
    title: "Patient records",
    desc: "Every visit, note and code filed by patient, with an audit trail.",
    nav: 4,
    view: () => <PatientsView />,
  },
];

export default function AllScreens() {
  return (
    <section id="screens" className="relative scroll-mt-24 bg-[#0A0A0B] py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-8 xl:px-20">
        <Reveal className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <Eyebrow>The product</Eyebrow>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold leading-tight text-white">
            One platform, every screen
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#D4D4D8] md:text-lg">
            From the moment recording starts to the coded, synced record and the numbers behind it,
            the whole visit lives in one place.
          </p>
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
          {SCREENS.map((s, i) => {
            const View = s.view;
            return (
              <Reveal key={s.title} delay={(i % 2) * 120} className="flex min-w-0 flex-col">
                <div className="mb-4 flex items-baseline gap-3">
                  <span className="font-mono text-sm tabular-nums text-[#00F0FF]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{s.title}</h3>
                    <p className="mt-1 text-sm text-[#A1A1AA]">{s.desc}</p>
                  </div>
                </div>
                <ScribeWindow nav={s.nav} minHeight={false} className="flex-1">
                  <View />
                </ScribeWindow>
              </Reveal>
            );
          })}
        </div>
        <SampleNote className="mt-8" />
      </div>
    </section>
  );
}
