"use client";

export default function Problem() {
  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Modern Investing is <span className="text-purple-400">Overwhelming</span>
            </h2>
            <div className="space-y-4 text-lg text-gray-400">
              <p>• Too much data, no clarity</p>
              <p>• Market moves faster than human analysis</p>
              <p>• Tools are fragmented</p>
              <p>• No unified intelligence layer</p>
            </div>
            <div className="mt-8 p-6 bg-[#111113] rounded-xl border-l-4 border-purple-500">
              <p className="text-xl text-white font-medium italic">
                "Investors don't lack data. They lack understanding."
              </p>
            </div>
          </div>

          {/* Right: Messy Dashboard UI */}
          <div className="relative">
            <div className="bg-[#111113] rounded-2xl p-4 md:p-6 border border-red-500/30 relative overflow-hidden">
              {/* Cluttered elements */}
              <div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-red-500 animate-pulse" />
              
              <div className="grid grid-cols-3 gap-3 opacity-50">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="h-16 bg-[#1F1F23] rounded-lg animate-pulse" />
                ))}
              </div>
              
              <div className="mt-4 space-y-2">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="flex gap-2">
                    <div className="w-1/3 h-8 bg-[#1F1F23] rounded animate-pulse" />
                    <div className="w-1/3 h-8 bg-[#1F1F23] rounded animate-pulse" />
                    <div className="w-1/3 h-8 bg-[#1F1F23] rounded animate-pulse" />
                  </div>
                ))}
              </div>

              {/* Warning overlay */}
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-center">
                  <div className="text-red-400 text-6xl mb-2">⚠</div>
                  <div className="text-white font-medium">Data Overload</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
