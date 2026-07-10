type OpportunityFinderAnalysisStripProps = {
  pinToBottom?: boolean;
};

const ANALYSIS_AREAS = [
  "Positioning and offer clarity",
  "Lead capture and handoff friction",
  "Customer journey signals",
  "High-leverage automation candidates",
];

export default function OpportunityFinderAnalysisStrip({
  pinToBottom = false,
}: OpportunityFinderAnalysisStripProps) {
  return (
    <section
      className={[
        "border-y border-white/8 bg-white/[0.02] px-6 py-5 sm:px-10 lg:px-20",
        pinToBottom ? "mt-auto" : "",
      ].join(" ")}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-zinc-400">
          What we analyze
        </p>
        <div className="flex flex-wrap gap-2.5">
          {ANALYSIS_AREAS.map((item) => (
            <span
              key={item}
              className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-sm text-zinc-200"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
