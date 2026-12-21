import { ResultsData } from "../../types/contracts";

interface CaseStudyResultsProps {
  data: ResultsData;
}

export default function CaseStudyResults({ data }: CaseStudyResultsProps) {
  return (
    <section className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-green-400">
            Results
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {data?.title}
          </h2>
          <p className="mt-4 text-xl text-white/80 max-w-3xl mx-auto">
            {data?.description}
          </p>
        </div>

        <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-3 lg:mb-14">
          {(data?.metrics || []).map((metric: any, index: number) => (
            <div key={index} className="text-center">
              <div className="text-5xl font-bold text-white mb-2">
                {metric?.value}
              </div>
              <p className="text-[#D4D4D8]">
                {metric?.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-center">
          <p className="text-sm leading-7 text-[#D4D4D8]">
            These figures show the typical range for this kind of system, based on how it is designed and
            published industry benchmarks. Your results depend on your data, volumes and tools. We agree a
            measurable target with you before every pilot.
          </p>
        </div>
      </div>
    </section>
  );
}
