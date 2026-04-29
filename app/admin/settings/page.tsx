"use client";

import { useState } from "react";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<"general" | "integrations" | "notifications">("general");

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Admin Settings</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-4">
        {(["general", "integrations", "notifications"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
              activeTab === tab
                ? "bg-white text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeTab === "general" && (
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 space-y-6">
          <h2 className="text-lg font-medium text-white">General Settings</h2>
          
          <div className="space-y-4">
            <div>
              <label className="text-white/60 text-sm block mb-2">Company Name</label>
              <input
                type="text"
                defaultValue="Exilence"
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50"
              />
            </div>
            
            <div>
              <label className="text-white/60 text-sm block mb-2">Support Email</label>
              <input
                type="email"
                defaultValue="exilencegroup@gmail.com"
                className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50"
              />
            </div>
            
            <div>
              <label className="text-white/60 text-sm block mb-2">Default Currency</label>
              <select className="w-full bg-white/10 border border-white/10 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-purple-500/50">
                <option value="USD" className="bg-[#1a1a1a]">USD ($)</option>
                <option value="EUR" className="bg-[#1a1a1a]">EUR (€)</option>
                <option value="GBP" className="bg-[#1a1a1a]">GBP (£)</option>
                <option value="INR" className="bg-[#1a1a1a]">INR (₹)</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity">
              Save Changes
            </button>
          </div>
        </div>
      )}

      {/* Integrations */}
      {activeTab === "integrations" && (
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 space-y-6">
          <h2 className="text-lg font-medium text-white">Integrations</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">Supabase</p>
                <p className="text-white/60 text-sm">Database and authentication</p>
              </div>
              <span className="text-green-400 text-sm">● Connected</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">OpenAI</p>
                <p className="text-white/60 text-sm">AI consultant and strategy generation</p>
              </div>
              <span className="text-green-400 text-sm">● Connected</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">Calendly</p>
                <p className="text-white/60 text-sm">Meeting scheduling</p>
              </div>
              <span className="text-green-400 text-sm">● Connected</span>
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">Discord</p>
                <p className="text-white/60 text-sm">Notifications and alerts</p>
              </div>
              <span className="text-green-400 text-sm">● Connected</span>
            </div>
            
            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-white font-medium">Gmail</p>
                <p className="text-white/60 text-sm">Email notifications</p>
              </div>
              <span className="text-green-400 text-sm">● Connected</span>
            </div>
          </div>
        </div>
      )}

      {/* Notifications */}
      {activeTab === "notifications" && (
        <div className="bg-white/5 rounded-xl p-6 border border-white/10 space-y-6">
          <h2 className="text-lg font-medium text-white">Notification Settings</h2>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">New Lead Notifications</p>
                <p className="text-white/60 text-sm">Get notified when a new lead is captured</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
              />
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">Meeting Booked</p>
                <p className="text-white/60 text-sm">Get notified when someone books a meeting</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
              />
            </div>
            
            <div className="flex justify-between items-center py-3 border-b border-white/10">
              <div>
                <p className="text-white font-medium">Quote Viewed</p>
                <p className="text-white/60 text-sm">Get notified when a quote is viewed</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
              />
            </div>
            
            <div className="flex justify-between items-center py-3">
              <div>
                <p className="text-white font-medium">Contract Signed</p>
                <p className="text-white/60 text-sm">Get notified when a contract is signed</p>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 rounded border-white/20 bg-white/10 text-purple-600 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
