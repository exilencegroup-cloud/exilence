"use client";

export default function PortfolioCTA() {
  return (
    <div className="relative w-full py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0B0B0C]">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0B0B0C] via-[#0A0A0B] to-[#111111]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#5FD3A6]/10 via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20 text-center">
        <div className="text-[#5FD3A6] text-sm font-semibold mb-4 uppercase tracking-wider">
          Build Your AI Product
        </div>
        
        <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4 md:mb-6 leading-tight">
          If this can transform skilled workers…
          <br />
          <span className="text-gray-400">what can we build for your business?</span>
        </h2>

        <p className="text-gray-400 text-base md:text-lg mb-8 md:mb-10 max-w-2xl mx-auto">
          We build AI-powered digital products that transform industries. Let's create something extraordinary together.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.dispatchEvent(new CustomEvent("openAIChat"));
              }
            }}
            className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-[#5FD3A6] to-[#2FBF8F] text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            Build Your AI Product with Exilence
          </button>
          <button
            onClick={() => {
              if (typeof window !== "undefined") {
                window.location.href = "/contact";
              }
            }}
            className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-white/10 text-white rounded-xl font-semibold border border-white/20 hover:bg-white/20 transition-colors"
          >
            Start Your Project
          </button>
        </div>
      </div>
    </div>
  );
}
