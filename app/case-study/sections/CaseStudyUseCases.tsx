import { UseCasesData } from "../../types/contracts";

interface CaseStudyUseCasesProps {
  data: UseCasesData;
}

export default function CaseStudyUseCases({ data }: CaseStudyUseCasesProps) {
  return (
    <section className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-blue-400">
            Use Cases
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {data?.title}
          </h2>
          <p className="mt-4 text-xl text-white/80 max-w-3xl mx-auto">
            {data?.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(data?.cases || []).map((useCase: any, index: number) => (
            <div key={index} className="bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:border-blue-500/30 hover:bg-white/[0.05] transition-all duration-500">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-14 h-14 flex items-center justify-center bg-blue-500/10 rounded-xl">
                  <div className="w-7 h-7 text-blue-400">
                    {useCase?.icon === 'brain' ? '🧠' : 
                     useCase?.icon === 'zap' ? '⚡' : 
                     useCase?.icon === 'shield' ? '🛡️' : 
                     useCase?.icon === 'users' ? '👥' : '⚙️'}
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    {useCase?.title || `Use Case ${index + 1}`}
                  </h3>
                  <p className="text-[#D4D4D8] mb-4">
                    {useCase?.description || "AI-powered solution implementation"}
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 rounded-lg">
                    <span className="text-sm text-blue-400 font-medium">
                      {useCase?.impact || "High Impact"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
