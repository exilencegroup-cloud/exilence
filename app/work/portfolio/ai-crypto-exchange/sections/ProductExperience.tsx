"use client";

import { useEffect, useState, useRef } from "react";

export default function ProductExperience() {
  const [activeSection, setActiveSection] = useState(0);
  const sectionRefs = useRef<(HTMLDivElement | null)[]>([]);

  const sections = [
    {
      title: "Unified Investment Dashboard",
      description: "Multi-asset tracking (crypto, stocks, commodities) with portfolio overview and real-time price updates.",
      features: ["Portfolio Overview", "Asset Allocation", "Real-time Updates"],
    },
    {
      title: "Live Market Data, Instantly",
      description: "WebSocket live updates with price changes and indicators for real-time market intelligence.",
      features: ["WebSocket Updates", "Price Ticker", "Live Indicators"],
    },
    {
      title: "Deep Market Analysis",
      description: "Candlestick charts with technical indicators and pattern recognition for advanced analysis.",
      features: ["Candlestick Charts", "Technical Indicators", "Pattern Recognition"],
    },
    {
      title: "Your AI Trading Companion",
      description: "Conversational interface with market insights and portfolio advice powered by AI.",
      features: ["Chat Interface", "Market Insights", "Portfolio Advice"],
    },
    {
      title: "Portfolio Analytics",
      description: "Performance tracking, risk analysis, and Q & QP scores for comprehensive portfolio understanding.",
      features: ["Performance Tracking", "Risk Analysis", "Q & QP Scores"],
    },
  ];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = sectionRefs.current.indexOf(entry.target as HTMLDivElement);
            if (index !== -1) {
              setActiveSection(index);
            }
          }
        });
      },
      { threshold: 0.3, rootMargin: "-100px 0px -100px 0px" }
    );

    sectionRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id="product-experience" className="scroll-mt-20 py-12 md:py-20 lg:py-24 xl:py-32 pt-20 md:pt-32 lg:pt-40 bg-[#0A0A0B]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Core Product <span className="text-purple-400">Experience</span>
          </h2>
          <p className="text-gray-400 text-lg">Scroll to explore the platform</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: Text Content */}
          <div className="space-y-24 md:space-y-48 pt-8 order-2 lg:order-1">
            {sections.map((section, index) => (
              <div
                key={index}
                ref={(el) => {
                  sectionRefs.current[index] = el;
                }}
                className={`min-h-[40vh] md:min-h-[60vh] transition-all duration-500 ${
                  activeSection === index ? "opacity-100 translate-x-0" : "opacity-50 -translate-x-4"
                }`}
              >
                <h3 className="text-3xl font-bold mb-4">{section.title}</h3>
                <p className="text-gray-400 mb-6">{section.description}</p>
                <div className="flex flex-wrap gap-2">
                  {section.features.map((feature, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-[#111113] rounded-full text-sm text-gray-300 border border-[#1F1F23]"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Sticky Dashboard */}
          <div className="relative pt-8 order-1 lg:order-2 mb-8 lg:mb-0">
            <div className="sticky top-8 lg:top-28">
              <div className="bg-[#111113] rounded-2xl p-4 md:p-6 border border-[#1F1F23] shadow-2xl">
                {/* Dashboard Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1F1F23]">
                  <div className="text-sm text-gray-500">Q Platform</div>
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500 animate-pulse" />
                    <div className="text-xs text-green-400">Live</div>
                  </div>
                </div>

                {/* Dynamic Content based on active section */}
                <div className="min-h-[400px] transition-all duration-500">
                  {activeSection === 0 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                      <div className="bg-[#16161A] rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-2">Total Portfolio</div>
                        <div className="text-3xl font-bold text-white">$1,247,832</div>
                        <div className="text-green-400 text-sm mt-1">+12.4% this month</div>
                      </div>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { label: "Crypto", value: "45%", color: "bg-purple-500" },
                          { label: "Stocks", value: "35%", color: "bg-blue-500" },
                          { label: "Commodities", value: "20%", color: "bg-green-500" },
                        ].map((item, i) => (
                          <div key={i} className="bg-[#16161A] rounded-xl p-3">
                            <div className="text-xs text-gray-500 mb-2">{item.label}</div>
                            <div className="text-lg font-bold">{item.value}</div>
                            <div className="h-1 bg-[#0A0A0B] rounded-full mt-2">
                              <div className={`h-full ${item.color} rounded-full`} style={{ width: item.value }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeSection === 1 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                      <div className="bg-[#16161A] rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-4">Live Prices</div>
                        <div className="space-y-3">
                          {[
                            { name: "BTC", price: "$67,432", change: "+2.4%" },
                            { name: "ETH", price: "$3,521", change: "+1.8%" },
                            { name: "AAPL", price: "$182", change: "-0.5%" },
                          ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-[#0A0A0B] rounded-lg">
                              <span className="font-medium">{item.name}</span>
                              <div className="text-right">
                                <div className="font-medium">{item.price}</div>
                                <div className={`text-xs ${item.change.startsWith("+") ? "text-green-400" : "text-red-400"}`}>
                                  {item.change}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeSection === 2 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                      <div className="bg-[#16161A] rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-4">BTC/USD Chart</div>
                        <div className="h-48 flex items-end gap-1">
                          {[50, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95, 70, 80, 65, 90].map((height, i) => (
                            <div
                              key={i}
                              className={`flex-1 rounded-sm transition-all duration-300 ${
                                height > 70 ? "bg-green-500" : height < 50 ? "bg-red-500" : "bg-purple-500"
                              }`}
                              style={{ height: `${height}%` }}
                            />
                          ))}
                        </div>
                        <div className="flex justify-between mt-2 text-xs text-gray-500">
                          <span>RSI: 65</span>
                          <span>MACD: Bullish</span>
                          <span>Vol: High</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeSection === 3 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                      <div className="bg-[#16161A] rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-4">AI Assistant</div>
                        <div className="space-y-3">
                          <div className="p-3 bg-[#0A0A0B] rounded-lg">
                            <div className="text-xs text-purple-400 mb-1">You</div>
                            <div className="text-sm">What's the market outlook for crypto?</div>
                          </div>
                          <div className="p-3 bg-gradient-to-r from-purple-900/20 to-blue-900/20 rounded-lg border border-purple-500/20">
                            <div className="text-xs text-blue-400 mb-1">Q AI</div>
                            <div className="text-sm text-gray-300">
                              Based on current indicators, crypto shows bullish momentum with increasing volume. Consider gradual position entry.
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeSection === 4 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right duration-500">
                      <div className="bg-[#16161A] rounded-xl p-4">
                        <div className="text-sm text-gray-400 mb-4">Portfolio Analytics</div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-[#0A0A0B] rounded-lg p-3 text-center">
                            <div className="text-2xl font-bold text-green-400">A</div>
                            <div className="text-xs text-gray-500">Q Score</div>
                          </div>
                          <div className="bg-[#0A0A0B] rounded-lg p-3 text-center">
                            <div className="text-2xl font-bold text-blue-400">B+</div>
                            <div className="text-xs text-gray-500">QP Score</div>
                          </div>
                          <div className="bg-[#0A0A0B] rounded-lg p-3 text-center">
                            <div className="text-2xl font-bold text-purple-400">Low</div>
                            <div className="text-xs text-gray-500">Risk Level</div>
                          </div>
                          <div className="bg-[#0A0A0B] rounded-lg p-3 text-center">
                            <div className="text-2xl font-bold text-yellow-400">High</div>
                            <div className="text-xs text-gray-500">Growth Potential</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
