"use client";

export default function Architecture() {
  const layers = [
    {
      name: "Data Layer",
      icon: "📡",
      items: ["WebSockets", "APIs", "Real-time Feeds"],
      color: "from-purple-600 to-purple-800",
    },
    {
      name: "Intelligence Layer",
      icon: "🧠",
      items: ["AI Models", "Analysis Engine", "Pattern Recognition"],
      color: "from-blue-600 to-blue-800",
    },
    {
      name: "Visualization Layer",
      icon: "📊",
      items: ["Dashboard UI", "Charts", "Real-time Updates"],
      color: "from-green-600 to-green-800",
    },
    {
      name: "Interaction Layer",
      icon: "💬",
      items: ["AI Assistant", "Chat Interface", "Natural Language"],
      color: "from-yellow-600 to-yellow-800",
    },
  ];

  return (
    <section className="py-16 md:py-24 lg:py-32 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold mb-4">
            AI System Behind <span className="text-purple-400">Q</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg">Four-layer architecture powering intelligent financial decisions</p>
        </div>

        {/* Layered Diagram */}
        <div className="relative max-w-4xl mx-auto">
          {layers.map((layer, index) => (
            <div
              key={index}
              className={`relative bg-gradient-to-r ${layer.color} rounded-2xl p-4 md:p-6 mb-3 md:mb-4 transform transition-all duration-300 hover:scale-105`}
              style={{
                marginLeft: index === 0 ? '0' : `${index * 0.5}rem`,
                marginRight: index === 0 ? '0' : `${index * 0.5}rem`,
                zIndex: layers.length - index,
              }}
            >
              <div className="flex items-center gap-3 md:gap-4">
                <div className="text-3xl md:text-4xl">{layer.icon}</div>
                <div className="flex-1">
                  <h3 className="text-lg md:text-xl font-bold mb-2">{layer.name}</h3>
                  <div className="flex flex-wrap gap-2">
                    {layer.items.map((item, i) => (
                      <span
                        key={i}
                        className="px-2 md:px-3 py-1 bg-black/30 rounded-full text-xs md:text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Connection line */}
              {index < layers.length - 1 && (
                <div className="absolute -bottom-3 md:-bottom-4 left-1/2 transform -translate-x-1/2">
                  <div className="w-0.5 h-3 md:h-4 bg-white/30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
