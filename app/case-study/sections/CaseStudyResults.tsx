import { ResultsData } from "../../types/contracts";

interface CaseStudyResultsProps {
  data: ResultsData;
}

export default function CaseStudyResults({ data }: CaseStudyResultsProps) {
  return (
    <section className="relative py-32 bg-[#0B0B0C]">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="text-center mb-16">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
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

        <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-white/10 rounded-full">
              <div className="w-6 h-6 text-white">💬</div>
            </div>
            <div>
              <p className="text-xl text-white italic mb-6">
                &ldquo;{data?.testimonial?.quote}&rdquo;
              </p>
              <div>
                <p className="text-white font-medium">
                  {data?.testimonial?.author}
                </p>
                <p className="text-[#D4D4D8] text-sm">
                  {data?.testimonial?.company}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
