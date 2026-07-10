import { FAQData } from "../../types/contracts";

interface CaseStudyFAQProps {
  data: FAQData;
}

export default function CaseStudyFAQ({ data }: CaseStudyFAQProps) {
  return (
    <section className="relative bg-[#0B0B0C] py-20 lg:py-24">
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-20">
        <div className="mb-12 text-center lg:mb-14">
          <span className="text-sm tracking-widest uppercase text-purple-400">
            FAQ
          </span>
          <h2 className="mt-4 text-[clamp(2rem,4vw,3rem)] font-bold text-white">
            {data?.title}
          </h2>
          <p className="mt-4 text-xl text-white/80 max-w-3xl mx-auto">
            {data?.description}
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="space-y-4">
            {(data?.faqs || []).map((faq: any, index: number) => (
              <div key={index} className="bg-white/[0.03] border border-white/10 rounded-xl overflow-hidden hover:border-white/15 transition-colors">
                <button className="w-full px-8 py-6 text-left flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <span className="text-lg font-medium text-white">
                    {faq?.question}
                  </span>
                  <div className="w-5 h-5 text-white/60">▼</div>
                </button>
                <div className="px-8 pb-6">
                  <p className="text-[#D4D4D8]">
                    {faq?.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
