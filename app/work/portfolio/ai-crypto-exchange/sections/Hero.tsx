"use client";

import { useEffect, useRef, useState } from "react";

export default function Hero() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#0A0A0B] pt-20 md:pt-32">
      {/* Background gradient glow */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, rgba(124, 58, 237, 0.15) 0%, transparent 50%)`,
        }}
      />
      
      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '60px 60px'
      }} />

      {/* Dashboard Preview */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6 lg:px-8 xl:px-20">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl lg:text-7xl font-bold mb-4 md:mb-6 bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
            Q - AI-Powered Financial Intelligence Platform
          </h1>
          <p className="text-base md:text-xl text-gray-400 max-w-3xl mx-auto">
            Real-time insights, advanced analytics, and AI-driven decision support for modern investors.
          </p>
        </div>

        {/* Interactive Dashboard Preview */}
        <div className="relative bg-[#111113] rounded-2xl p-4 md:p-6 lg:p-8 xl:p-12 border border-[#1F1F23] shadow-2xl shadow-purple-900/20">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#1F1F23]">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <div className="w-3 h-3 rounded-full bg-green-500" />
            </div>
            <div className="text-sm text-gray-500">Q Dashboard</div>
          </div>

          {/* Dashboard Content */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Portfolio Overview */}
            <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-[#16161A] rounded-xl p-3 md:p-4">
              <div className="text-sm text-gray-400 mb-2">Portfolio Overview</div>
              <div className="text-2xl md:text-3xl font-bold text-white mb-4">$1,247,832</div>
              
              {/* Chart Area */}
              <div className="h-24 md:h-32 bg-[#0A0A0B] rounded-lg flex items-end gap-1 md:gap-2 p-2 md:p-4">
                {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((height, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-purple-600 to-blue-500 rounded-sm transition-all duration-500"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>

            {/* Asset Allocation */}
            <div className="bg-[#111113] rounded-xl p-3 md:p-4">
              <div className="text-sm text-gray-400 mb-4">Allocation</div>
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-500 mb-1">Crypto</div>
                  <div className="h-2 bg-[#0A0A0B] rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 w-[45%]" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Stocks</div>
                  <div className="h-2 bg-[#0A0A0B] rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 w-[35%]" />
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-500 mb-1">Commodities</div>
                  <div className="h-2 bg-[#0A0A0B] rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 w-[20%]" />
                  </div>
                </div>
              </div>
            </div>

            {/* Live Prices */}
            <div className="col-span-1 md:col-span-2 bg-[#16161A] rounded-xl p-3 md:p-4">
              <div className="text-sm text-gray-400 mb-3">Live Prices</div>
              <div className="space-y-2">
                {[
                  { name: "BTC", price: "$67,432", change: "+2.4%", up: true },
                  { name: "ETH", price: "$3,521", change: "+1.8%", up: true },
                  { name: "AAPL", price: "$182", change: "-0.5%", up: false },
                ].map((asset, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-[#0A0A0B] rounded-lg">
                    <span className="text-sm">{asset.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{asset.price}</span>
                      <span className={`text-xs ${asset.up ? "text-green-400" : "text-red-400"}`}>
                        {asset.change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Insights */}
            <div className="col-span-1 md:col-span-2 bg-gradient-to-br from-purple-900/20 to-blue-900/20 rounded-xl p-3 md:p-4 border border-purple-500/20">
              <div className="text-sm text-purple-300 mb-2">AI Insight</div>
              <p className="text-xs text-gray-300">
                Market volatility increasing. Consider rebalancing crypto allocation to reduce risk exposure.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 md:mt-12">
          <button className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full text-white font-medium hover:opacity-90 transition-opacity">
            Explore Product
          </button>
          <button className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 border border-gray-700 rounded-full text-white font-medium hover:bg-[#111113] transition-colors">
            Build Your AI Platform
          </button>
        </div>
      </div>
    </section>
  );
}
