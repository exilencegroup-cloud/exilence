"use client";

export default function UseCases() {
  const cases = [
    {
      country: "United States",
      flag: "🇺🇸",
      users: "Traders",
      description: "Analyzing markets with real-time AI insights",
    },
    {
      country: "United Kingdom",
      flag: "🇬🇧",
      users: "Investors",
      description: "Managing portfolios with intelligent automation",
    },
    {
      country: "India",
      flag: "🇮🇳",
      users: "Crypto Users",
      description: "Tracking assets across multiple exchanges",
    },
    {
      country: "UAE",
      flag: "🇦🇪",
      users: "Professionals",
      description: "Leveraging AI for strategic financial decisions",
    },
  ];

  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Built for <span className="text-green-400">Modern Investors</span>
          </h2>
          <p className="text-gray-400 text-lg">Trusted by investors worldwide</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cases.map((item, index) => (
            <div
              key={index}
              className="bg-[#111113] rounded-2xl p-3 md:p-6 border border-[#1F1F23] hover:border-green-500/50 transition-all duration-300 hover:scale-105"
            >
              <div className="text-5xl mb-4">{item.flag}</div>
              <div className="text-lg font-bold mb-1">{item.country}</div>
              <div className="text-purple-400 text-sm mb-3">{item.users}</div>
              <div className="text-gray-400 text-sm">{item.description}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
