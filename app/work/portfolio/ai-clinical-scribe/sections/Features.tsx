"use client";

import { CheckCircle2 } from "lucide-react";
import { LiveView, PatientsView } from "../../../../sections/InteractivePrototype";
import PhoneRecorder from "./PhoneRecorder";
import {
  Eyebrow,
  Reveal,
  ScribeWindow,
  useInView,
  useLiveConsultation,
  useReducedMotion,
} from "./shared";

const FEATURES = [
  {
    eyebrow: "In the consultation",
    title: "Transcribes the room, drafts the note",
    body:
      "The transcript builds live while the AI pulls the parts that matter into a summary: key symptoms, probable diagnosis, medications and the treatment plan. By the time the patient stands up, most of the note is already written.",
    bullets: [
      "Real-time transcription and summarisation as the visit happens",
      "Suggested ICD-10 and CPT billing codes drawn from the conversation",
      "The clinician reviews and edits the AI summary before it reaches the chart",
    ],
  },
  {
    eyebrow: "On mobile",
    title: "Documentation that follows the clinician",
    body:
      "The same recording, transcription and AI summary run on a phone. Start the visit, pause it, add a quick note and finish it from the ward, a home visit or a consultation room without a desk.",
    bullets: [
      "One-tap start and stop, with a live waveform so you know it's listening",
      "Automatic speaker detection keeps doctor and patient apart",
      "Keeps capturing on a weak connection and syncs when it's back",
    ],
  },
  {
    eyebrow: "Across the practice",
    title: "Every patient, one connected record",
    body:
      "Consultations, notes and codes are filed by patient and kept in step with the practice EMR, so nothing gets typed twice and the history is there before the next visit starts.",
    bullets: [
      "Searchable patient list with the full visit history",
      "Two-way sync with your practice's EMR",
      "A complete audit trail behind every generated note",
    ],
  },
];

function LiveVisual() {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const { lines, time } = useLiveConsultation(inView, reduced);
  return (
    <div ref={ref}>
      <ScribeWindow nav={1}>
        <LiveView lines={lines} time={time} animate={inView && !reduced} />
      </ScribeWindow>
    </div>
  );
}

function PatientsVisual() {
  return (
    <ScribeWindow nav={4} minHeight={false}>
      <PatientsView />
    </ScribeWindow>
  );
}

const VISUALS = [LiveVisual, PhoneRecorder, PatientsVisual];

export default function Features() {
  return (
    <section className="relative bg-[#0A0A0B] py-16 md:py-24" aria-label="Features">
      <div className="mx-auto w-full max-w-7xl space-y-24 px-4 md:space-y-32 md:px-6 lg:px-8 xl:px-20">
        {FEATURES.map((f, i) => {
          const Visual = VISUALS[i];
          const flip = i % 2 === 1;
          return (
            <div key={f.title} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <Reveal className={`min-w-0 lg:col-span-5 ${flip ? "lg:order-2" : ""}`}>
                <div className="flex items-baseline gap-4">
                  <span className="font-mono text-sm tabular-nums text-[#00F0FF]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Eyebrow>{f.eyebrow}</Eyebrow>
                </div>
                <h2 className="mt-4 text-[clamp(1.75rem,3.5vw,2.75rem)] font-bold leading-tight text-white">
                  {f.title}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#D4D4D8] md:text-lg">{f.body}</p>
                <ul className="mt-8 space-y-3">
                  {f.bullets.map((b) => (
                    <li key={b} className="flex gap-3 text-sm leading-relaxed text-[#D4D4D8] md:text-base">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00F0FF]" aria-hidden />
                      {b}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={120} className={`min-w-0 lg:col-span-7 ${flip ? "lg:order-1" : ""}`}>
                <Visual />
              </Reveal>
            </div>
          );
        })}
      </div>
    </section>
  );
}
