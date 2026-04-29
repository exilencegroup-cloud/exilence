"use client";

export default function TechStack() {
  const tech = [
    { name: "React.js", icon: "⚛️", category: "Frontend" },
    { name: "Node.js", icon: "🟢", category: "Backend" },
    { name: "MongoDB", icon: "🍃", category: "Database" },
    { name: "WebSockets", icon: "🔌", category: "Real-time" },
    { name: "AI Models", icon: "🤖", category: "AI" },
    { name: "Stripe", icon: "💳", category: "Payments" },
    { name: "Alchemy SDK", icon: "⛓️", category: "Blockchain" },
    { name: "JWT + OAuth", icon: "🔐", category: "Auth" },
  ];

  return (
    <section className="py-12 md:py-20 lg:py-24 xl:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Built with <span className="text-blue-400">Modern Tech</span>
          </h2>
          <p className="text-gray-400 text-lg">Enterprise-grade technology stack for reliability and scale</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {tech.map((item, index) => (
            <div
              key={index}
              className="bg-[#111113] rounded-2xl p-3 md:p-6 border border-[#1F1F23] hover:border-purple-500/50 transition-all duration-300 hover:scale-105 group"
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <div className="text-lg font-bold mb-2">{item.name}</div>
              <div className="text-sm text-gray-500">{item.category}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
