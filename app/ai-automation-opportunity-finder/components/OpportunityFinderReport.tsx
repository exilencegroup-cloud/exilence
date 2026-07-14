type OpportunityReport = {
  automationReadinessScore: {
    score: number;
    label: string;
    reason: string;
  };
  businessSummary: string;
  customerJourney: string;
  frictionPoints: string[];
  opportunities: Array<{
    name: string;
    useCase: string;
    impact: "Low" | "Medium" | "High";
    difficulty: "Low" | "Medium" | "High";
    journeyStage: string;
    businessValue: string;
    reason: string;
    evidence: string[];
  }>;
  recommendedFirstAutomation: {
    name: string;
    reason: string;
    evidence: string[];
  };
  roiLogic: {
    summary: string;
    confidence: "Low" | "Medium" | "High";
  };
  confidenceNotes: string[];
};

type OpportunityFinderReportProps = {
  url: string;
  report: OpportunityReport;
};

const impactStyles: Record<OpportunityReport["opportunities"][number]["impact"], string> = {
  High: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  Medium: "border-amber-300/20 bg-amber-300/10 text-amber-100",
  Low: "border-white/10 bg-white/5 text-zinc-200",
};

const difficultyStyles: Record<OpportunityReport["opportunities"][number]["difficulty"], string> = {
  Low: "border-cyan-300/20 bg-cyan-300/10 text-cyan-100",
  Medium: "border-violet-300/20 bg-violet-300/10 text-violet-100",
  High: "border-rose-300/20 bg-rose-300/10 text-rose-100",
};

const confidenceStyles: Record<OpportunityReport["roiLogic"]["confidence"], string> = {
  High: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  Medium: "border-amber-300/20 bg-amber-300/10 text-amber-100",
  Low: "border-rose-300/20 bg-rose-300/10 text-rose-100",
};

export default function OpportunityFinderReport({
  url,
  report,
}: OpportunityFinderReportProps) {
  const readinessScore = Math.max(0, Math.min(100, Math.round(report.automationReadinessScore.score)));

  return (
    <section className="px-6 py-12 sm:px-10 lg:px-20">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.18em] text-zinc-400">Analysis complete</p>
            <h2 className="mt-3 text-3xl font-semibold text-white">Automation opportunity report</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-300 sm:text-base">
              Based on public signals from {url}, here is the first-pass view of where automation can
              sharpen the customer journey and reduce manual work.
            </p>
          </div>

          <aside className="rounded-[24px] border border-cyan-300/20 bg-[linear-gradient(180deg,rgba(34,211,238,0.12),rgba(255,255,255,0.03))] p-6 sm:p-8">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.18em] text-cyan-200/80">
                  Automation readiness
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-white">
                  {report.automationReadinessScore.label}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-5xl font-semibold text-white">{readinessScore}</span>
                <span className="text-sm text-zinc-400">/100</span>
              </div>
            </div>
            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-cyan-300"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <p className="mt-4 text-sm leading-6 text-zinc-300">
              {report.automationReadinessScore.reason}
            </p>
          </aside>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
          <div className="space-y-6">
            <article className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-white">Business summary</h3>
              <p className="mt-4 text-sm leading-7 text-zinc-300 sm:text-base">
                {report.businessSummary}
              </p>
            </article>

            <article className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-white">Current customer journey</h3>
              <p className="mt-4 text-sm leading-7 text-zinc-300 sm:text-base">
                {report.customerJourney}
              </p>
            </article>

            <article className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-white">Visible friction points</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {report.frictionPoints.map((point, index) => (
                  <div
                    key={`${point}-${index}`}
                    className="rounded-2xl border border-white/8 bg-black/20 px-4 py-3 text-sm leading-6 text-zinc-300"
                  >
                    {point}
                  </div>
                ))}
              </div>
            </article>

            <article className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-white">Opportunity snapshot</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Ranked automation ideas based on visible buying flow, service complexity, and the
                friction signals surfaced across {url}.
              </p>
              <div className="mt-5 space-y-4">
                {report.opportunities.map((opportunity, index) => (
                  <div
                    key={`${opportunity.name}-${index}`}
                    className="rounded-2xl border border-white/8 bg-black/20 p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="max-w-2xl">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-sm font-semibold text-zinc-200">
                            {index + 1}
                          </span>
                          <h4 className="text-base font-semibold text-white">{opportunity.name}</h4>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                          <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2.5 py-1 text-cyan-100">
                            {opportunity.journeyStage}
                          </span>
                          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-200">
                            {opportunity.businessValue}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-zinc-200">{opportunity.useCase}</p>
                        <p className="mt-3 text-sm leading-6 text-zinc-400">{opportunity.reason}</p>
                        <div className="mt-4 space-y-2">
                          {opportunity.evidence.map((item, evidenceIndex) => (
                            <p
                              key={`${opportunity.name}-evidence-${evidenceIndex}`}
                              className="rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 text-xs leading-5 text-zinc-400"
                            >
                              Evidence: {item}
                            </p>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-medium">
                        <span
                          className={`rounded-full border px-2.5 py-1 ${impactStyles[opportunity.impact]}`}
                        >
                          Impact: {opportunity.impact}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-1 ${difficultyStyles[opportunity.difficulty]}`}
                        >
                          Difficulty: {opportunity.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="overflow-hidden rounded-[24px] border border-white/10 bg-white/[0.03]">
              <div className="border-b border-white/10 px-6 py-5 sm:px-8">
                <h3 className="text-xl font-semibold text-white">Prioritized automation table</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Quick comparison for effort, value, and where each idea fits in the customer
                  journey.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-white/10">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-[0.18em] text-zinc-500">
                      <th className="px-6 py-4 font-medium sm:px-8">Opportunity</th>
                      <th className="px-6 py-4 font-medium">Stage</th>
                      <th className="px-6 py-4 font-medium">Business value</th>
                      <th className="px-6 py-4 font-medium">Impact</th>
                      <th className="px-6 py-4 font-medium sm:pr-8">Difficulty</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm text-zinc-300">
                    {report.opportunities.map((opportunity, index) => (
                      <tr key={`${opportunity.name}-row-${index}`} className="align-top">
                        <td className="px-6 py-4 sm:px-8">
                          <div className="font-medium text-white">{opportunity.name}</div>
                          <div className="mt-2 max-w-xs text-xs leading-5 text-zinc-500">
                            {opportunity.useCase}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-zinc-400">{opportunity.journeyStage}</td>
                        <td className="px-6 py-4 text-zinc-400">{opportunity.businessValue}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${impactStyles[opportunity.impact]}`}
                          >
                            {opportunity.impact}
                          </span>
                        </td>
                        <td className="px-6 py-4 sm:pr-8">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${difficultyStyles[opportunity.difficulty]}`}
                          >
                            {opportunity.difficulty}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>

          <div className="space-y-6">
            <aside className="overflow-hidden rounded-[24px] border border-cyan-300/25 bg-[linear-gradient(180deg,rgba(34,211,238,0.12),rgba(11,11,12,0.96))]">
              <div className="border-b border-cyan-300/15 px-6 py-5 sm:px-8">
                <p className="text-xs uppercase tracking-[0.18em] text-cyan-200/80">
                  Recommended first automation
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-white">
                  {report.recommendedFirstAutomation.name}
                </h3>
                <p className="mt-3 text-sm leading-6 text-zinc-200">
                  {report.recommendedFirstAutomation.reason}
                </p>
              </div>
              <div className="space-y-5 px-6 py-6 sm:px-8">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-sm font-medium text-white">Why this rises to the top</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-300">
                    This is the clearest path to near-term ROI because it aligns visible site demand
                    with a realistic first implementation scope.
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Visible evidence on the site</p>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-300">
                    {report.recommendedFirstAutomation.evidence.map((item, index) => (
                      <li
                        key={`${item}-${index}`}
                        className="rounded-2xl border border-white/10 bg-black/20 px-3 py-2"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>

            <aside className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-white">ROI logic</h3>
                  <p className="mt-4 text-sm leading-7 text-zinc-300 sm:text-base">
                    {report.roiLogic.summary}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4 sm:min-w-[180px]">
                  <p className="text-xs uppercase tracking-[0.16em] text-zinc-500">Confidence</p>
                  <span
                    className={`mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-medium ${confidenceStyles[report.roiLogic.confidence]}`}
                  >
                    {report.roiLogic.confidence}
                  </span>
                  <p className="mt-3 text-xs leading-5 text-zinc-500">
                    Assumptions stay range-based because internal volume and team capacity are not
                    visible from public pages alone.
                  </p>
                </div>
              </div>
            </aside>

            <aside className="rounded-[24px] border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-white">Confidence notes</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-zinc-300">
                {report.confidenceNotes.map((note, index) => (
                  <li
                    key={`${note}-${index}`}
                    className="rounded-2xl border border-white/8 bg-black/20 px-3 py-2"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
