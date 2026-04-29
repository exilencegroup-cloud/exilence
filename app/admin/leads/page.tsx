"use client";

import { useEffect, useState } from "react";
import { db } from "../../lib/database";
import type { Lead } from "../../lib/database";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchLeads();
  }, [filter]);

  async function fetchLeads() {
    try {
      setLoading(true);
      const response = await fetch(`/api/leads?status=${filter === "all" ? "" : filter}&limit=100`);
      const data = await response.json();
      setLeads(data.leads || []);
    } catch (error) {
      console.error("Failed to fetch leads:", error);
    } finally {
      setLoading(false);
    }
  }

  async function processLeadEmail(leadId: string) {
    try {
      const res = await fetch("/api/email/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leadId }),
      });
      const data = await res.json();
      alert(data.message || "Email processed");
      fetchLeads();
    } catch (error) {
      console.error("Failed to process email:", error);
    }
  }

  async function updateLeadStatus(leadId: string, status: string) {
    try {
      const res = await fetch("/api/leads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leadId, status }),
      });
      if (res.ok) {
        fetchLeads();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  }

  const statusColors: Record<string, string> = {
    new: "bg-gray-500/20 text-gray-400",
    nurturing: "bg-blue-500/20 text-blue-400",
    engaged: "bg-green-500/20 text-green-400",
    meeting_booked: "bg-purple-500/20 text-purple-400",
    meeting_complete: "bg-indigo-500/20 text-indigo-400",
    quote_sent: "bg-orange-500/20 text-orange-400",
    quote_reviewed: "bg-yellow-500/20 text-yellow-400",
    contract_sent: "bg-pink-500/20 text-pink-400",
    signed: "bg-emerald-500/20 text-emerald-400",
    customer: "bg-emerald-500/20 text-emerald-400",
    lost: "bg-red-500/20 text-red-400",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Leads</h1>
          <p className="text-white/60 text-sm mt-1">
            Manage and track all captured leads
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-white/20"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="nurturing">Nurturing</option>
            <option value="engaged">Engaged</option>
            <option value="meeting_booked">Meeting Booked</option>
            <option value="meeting_complete">Meeting Complete</option>
            <option value="quote_sent">Quote Sent</option>
            <option value="contract_sent">Contract Sent</option>
            <option value="signed">Signed</option>
            <option value="lost">Lost</option>
          </select>
          <button
            onClick={fetchLeads}
            className="px-4 py-2 bg-white text-black text-sm rounded-lg hover:bg-white/90 transition-colors"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Leads Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-16 text-white/60">
          No leads found
        </div>
      ) : (
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Lead
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Score
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {leads.map((lead) => (
                <tr key={lead.id} className="hover:bg-white/5">
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-white font-medium">{lead.name}</p>
                      <p className="text-white/60 text-sm">{lead.email}</p>
                      {lead.company && (
                        <p className="text-white/40 text-xs">{lead.company}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <select
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border-0 ${statusColors[lead.status] || "bg-gray-500/20 text-gray-400"}`}
                    >
                      <option value="new">New</option>
                      <option value="nurturing">Nurturing</option>
                      <option value="engaged">Engaged</option>
                      <option value="meeting_booked">Meeting Booked</option>
                      <option value="meeting_complete">Meeting Complete</option>
                      <option value="quote_sent">Quote Sent</option>
                      <option value="quote_reviewed">Quote Reviewed</option>
                      <option value="contract_sent">Contract Sent</option>
                      <option value="signed">Signed</option>
                      <option value="customer">Customer</option>
                      <option value="lost">Lost</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${
                      lead.score >= 8 ? "text-green-400" :
                      lead.score >= 5 ? "text-yellow-400" :
                      "text-gray-400"
                    }`}>
                      {lead.score}/10
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white/60 text-sm">
                    {new Date(lead.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => processLeadEmail(lead.id)}
                        className="px-3 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded transition-colors"
                      >
                        Send Email
                      </button>
                      <a
                        href={`/admin/leads/${lead.id}`}
                        className="px-3 py-1 text-xs bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded transition-colors"
                      >
                        View
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
