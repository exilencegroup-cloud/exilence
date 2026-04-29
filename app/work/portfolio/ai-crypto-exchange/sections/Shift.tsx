"use client";

export default function Shift() {
  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            From Data to <span className="text-blue-400">Intelligence</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="p-4 bg-[#111113] rounded-xl">
              <div className="text-purple-400 text-2xl mb-2">→</div>
              <div className="text-sm text-gray-400">Real-time data is not enough</div>
            </div>
            <div className="p-4 bg-[#111113] rounded-xl">
              <div className="text-purple-400 text-2xl mb-2">→</div>
              <div className="text-sm text-gray-400">Insights must be actionable</div>
            </div>
            <div className="p-4 bg-[#111113] rounded-xl">
              <div className="text-purple-400 text-2xl mb-2">→</div>
              <div className="text-sm text-gray-400">AI can simplify complexity</div>
            </div>
            <div className="p-4 bg-[#111113] rounded-xl">
              <div className="text-purple-400 text-2xl mb-2">→</div>
              <div className="text-sm text-gray-400">Decision-making must be faster</div>
            </div>
          </div>
        </div>

        {/* Split Animation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Before */}
          <div className="bg-[#111113] rounded-2xl p-4 md:p-6 border border-red-500/20">
            <div className="text-red-400 text-sm mb-4">BEFORE</div>
            <div className="space-y-3 opacity-50">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-8 bg-[#1F1F23] rounded" />
              ))}
            </div>
            <div className="mt-4 text-gray-500 text-sm">Raw Data</div>
          </div>

          {/* After */}
          <div className="bg-[#111113] rounded-2xl p-4 md:p-6 border border-green-500/20 relative overflow-hidden">
            <div className="text-green-400 text-sm mb-4">AFTER</div>
            <div className="space-y-3">
              <div className="h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center px-4">
                <span className="text-white text-sm">Actionable Insight</span>
              </div>
              <div className="h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center px-4">
                <span className="text-white text-sm">Clear Recommendation</span>
              </div>
              <div className="h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center px-4">
                <span className="text-white text-sm">Real-time Analysis</span>
              </div>
            </div>
            <div className="mt-4 text-gray-500 text-sm">Structured Intelligence</div>
            
            {/* Glow effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-blue-500/10 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}
