"use client";

import { useEffect, useState } from "react";

interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  nurturing: number;
  engaged: number;
  meetingsBooked: number;
  quotesSent: number;
  contractsSent: number;
  customers: number;
  lost: number;
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  openRate: number;
  clickRate: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      // Fetch status summary
      const statusRes = await fetch("/api/status?action=summary");
      const statusData = await statusRes.json();

      if (statusData.summary) {
        const s = statusData.summary as Record<string, number>;
        setStats({
          totalLeads: Object.values(s).reduce((a, b) => a + b, 0),
          newLeads: s.new || 0,
          nurturing: s.nurturing || 0,
          engaged: s.engaged || 0,
          meetingsBooked: s.meeting_booked || 0,
          quotesSent: s.quote_sent || 0,
          contractsSent: s.contract_sent || 0,
          customers: (s.signed || 0) + (s.customer || 0),
          lost: s.lost || 0,
          emailsSent: 0,
          emailsOpened: 0,
          emailsClicked: 0,
          openRate: 0,
          clickRate: 0,
        });
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  }

  async function processEmails() {
    try {
      const res = await fetch("/api/email/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ processAll: true }),
      });
      const data = await res.json();
      alert(`Processed ${data.processed} leads, sent ${data.sent} emails`);
      fetchStats();
    } catch (error) {
      console.error("Failed to process emails:", error);
      alert("Failed to process emails");
    }
  }

  async function processStatuses() {
    try {
      const res = await fetch("/api/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ processAll: true }),
      });
      const data = await res.json();
      alert(`Processed ${data.processed} leads, updated ${data.updated} statuses`);
      fetchStats();
    } catch (error) {
      console.error("Failed to process statuses:", error);
      alert("Failed to process statuses");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Dashboard</h1>
          <p className="text-white/60 text-sm mt-1">
            Monitor your automated sales system
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={processEmails}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors"
          >
            Send Emails
          </button>
          <button
            onClick={processStatuses}
            className="px-4 py-2 bg-white text-black text-sm rounded-lg hover:bg-white/90 transition-colors"
          >
            Update Statuses
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <StatCard title="Total Leads" value={stats.totalLeads} />
          <StatCard title="Nurturing" value={stats.nurturing} color="blue" />
          <StatCard title="Engaged" value={stats.engaged} color="green" />
          <StatCard title="Meetings" value={stats.meetingsBooked} color="purple" />
          <StatCard title="Quotes Sent" value={stats.quotesSent} color="orange" />
          <StatCard title="Contracts" value={stats.contractsSent} color="pink" />
          <StatCard title="Customers" value={stats.customers} color="emerald" />
          <StatCard title="Lost" value={stats.lost} color="red" />
        </div>
      )}

      {/* Pipeline */}
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <h2 className="text-lg font-medium text-white mb-4">Sales Pipeline</h2>
        <div className="space-y-3">
          {stats && (
            <>
              <PipelineBar label="New" value={stats.newLeads} total={stats.totalLeads} color="gray" />
              <PipelineBar label="Nurturing" value={stats.nurturing} total={stats.totalLeads} color="blue" />
              <PipelineBar label="Engaged" value={stats.engaged} total={stats.totalLeads} color="green" />
              <PipelineBar label="Meetings" value={stats.meetingsBooked} total={stats.totalLeads} color="purple" />
              <PipelineBar label="Quotes" value={stats.quotesSent} total={stats.totalLeads} color="orange" />
              <PipelineBar label="Contracts" value={stats.contractsSent} total={stats.totalLeads} color="pink" />
              <PipelineBar label="Customers" value={stats.customers} total={stats.totalLeads} color="emerald" />
            </>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        <a
          href="/admin/leads"
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">Manage Leads</h3>
          <p className="text-white/60 text-sm">View and manage all captured leads</p>
        </a>
        <a
          href="/admin/linkedin-intent-posts"
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">LinkedIn Intent Posts</h3>
          <p className="text-white/60 text-sm">Review public buying-intent posts found daily</p>
        </a>
        <a
          href="/admin/quotes/pending"
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">Pending Proposals</h3>
          <p className="text-white/60 text-sm">Review AI-generated proposals</p>
        </a>
        <a
          href="/admin/sequences"
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">Email Sequences</h3>
          <p className="text-white/60 text-sm">Edit email templates and timing</p>
        </a>
        <a
          href="/admin/analytics"
          className="bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">Analytics</h3>
          <p className="text-white/60 text-sm">View detailed performance metrics</p>
        </a>
        <a
          href="/admin/ai-growth"
          className="bg-[#40e0d0]/10 hover:bg-[#40e0d0]/20 border border-[#40e0d0]/30 rounded-xl p-6 transition-colors"
        >
          <h3 className="text-white font-medium mb-2">AI Growth Engine</h3>
          <p className="text-white/60 text-sm">Autonomous content generation & SEO</p>
        </a>
      </div>
    </div>
  );
}

function StatCard({ title, value, color = "white" }: { title: string; value: number; color?: string }) {
  const colorClasses: Record<string, string> = {
    white: "bg-white/10",
    blue: "bg-blue-500/20",
    green: "bg-green-500/20",
    purple: "bg-purple-500/20",
    orange: "bg-orange-500/20",
    pink: "bg-pink-500/20",
    emerald: "bg-emerald-500/20",
    red: "bg-red-500/20",
    gray: "bg-gray-500/20",
  };

  return (
    <div className={`${colorClasses[color]} rounded-xl p-4 border border-white/5`}>
      <p className="text-white/60 text-sm">{title}</p>
      <p className="text-2xl font-semibold text-white mt-1">{value}</p>
    </div>
  );
}

function PipelineBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  
  const colorClasses: Record<string, string> = {
    gray: "bg-gray-500",
    blue: "bg-blue-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
    pink: "bg-pink-500",
    emerald: "bg-emerald-500",
  };

  return (
    <div className="flex items-center gap-4">
      <div className="w-24 text-white/60 text-sm">{label}</div>
      <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClasses[color]} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="w-12 text-right text-white text-sm">{value}</div>
    </div>
  );
}
