"use client";

export default function Impact() {
  const impacts = [
    { value: "2x", label: "Faster Decision-Making", color: "text-purple-400" },
    { value: "Real-time", label: "Market Intelligence", color: "text-blue-400" },
    { value: "60%", label: "Reduced Analysis Time", color: "text-green-400" },
    { value: "AI-Powered", label: "Risk Assessment", color: "text-yellow-400" },
  ];

  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            What This <span className="text-purple-400">Enables</span>
          </h2>
          <p className="text-gray-400 text-lg">Measurable impact on investment performance</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {impacts.map((item, index) => (
            <div
              key={index}
              className="bg-[#111113] rounded-2xl p-4 md:p-8 border border-[#1F1F23] text-center hover:border-purple-500/50 transition-all duration-300"
            >
              <div className={`text-5xl font-bold mb-4 ${item.color}`}>
                {item.value}
              </div>
              <div className="text-lg text-gray-300">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
