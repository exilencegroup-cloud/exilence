import { OverviewData } from "../../types/contracts";

interface CaseStudyOverviewProps {
  data: OverviewData;
}

export default function CaseStudyOverview({ data }: CaseStudyOverviewProps) {
  return (
    <section className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-[#D4D4D8]">
            Project Overview
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            Project Overview
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Client Profile */}
          <div className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">Client Profile</h3>
            <div className="space-y-4">
              <div>
                <span className="text-sm text-white/50">Type</span>
                <p className="text-white">{data?.clientInfo?.type}</p>
              </div>
              <div>
                <span className="text-sm text-white/50">Industry</span>
                <p className="text-white">{data?.clientInfo?.industry}</p>
              </div>
              <div>
                <span className="text-sm text-white/50">Location</span>
                <p className="text-white">{data?.clientInfo?.location}</p>
              </div>
            </div>
          </div>

          {/* Results Cards */}
          {(data?.results || []).slice(0, 2).map((result: any, index: number) => (
            <div key={index} className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8">
              <h3 className="text-xl font-bold text-white mb-4">Results</h3>
              <div className="text-5xl font-bold text-white mb-2">{result?.value}</div>
              <p className="text-[#D4D4D8]">{result?.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
