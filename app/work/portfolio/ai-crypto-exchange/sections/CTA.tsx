"use client";

export default function CTA() {
  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B] relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-600 to-blue-600 rounded-full blur-3xl" />
      </div>

      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 relative z-10">
        <div className="text-center">
          <div className="text-6xl mb-8">🚀</div>
          <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            "This is not just a dashboard.
            <br />
            It's an <span className="text-purple-400">intelligence system</span>."
          </h2>
          <p className="text-gray-400 text-xl mb-12">
            Build your AI-powered financial platform with Exilence
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-white font-medium text-lg hover:opacity-90 transition-opacity shadow-lg shadow-purple-900/50">
              Build Your AI Platform with Exilence
            </button>
            <button className="px-4 py-2 md:px-6 md:py-3 border border-gray-700 rounded-full text-white font-medium text-lg hover:bg-[#111113] transition-colors">
              Start Your Project
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
