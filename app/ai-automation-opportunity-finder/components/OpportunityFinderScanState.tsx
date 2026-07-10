const STAGES = [
  "Collecting public website signals",
  "Analyzing business model",
  "Mapping current customer journey",
  "Prioritizing automation opportunities",
];

export default function OpportunityFinderScanState() {
  return (
    <section className="px-6 py-12 sm:px-10 lg:px-20">
      <div className="mx-auto max-w-6xl rounded-[24px] border border-cyan-300/20 bg-cyan-300/[0.05] p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 animate-pulse rounded-full bg-cyan-300" />
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-cyan-200">
            Scan in progress
          </p>
        </div>
        <h2 className="mt-4 text-2xl font-semibold text-white">We're building your automation brief.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-300 sm:text-base">
          This takes a moment while we review the visible offer, intent paths, and conversion flow
          signals across the site.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {STAGES.map((stage, index) => (
            <div
              key={stage}
              className="rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-sm text-zinc-100"
            >
              <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-full border border-cyan-300/40 text-xs text-cyan-200">
                {index + 1}
              </span>
              {stage}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
