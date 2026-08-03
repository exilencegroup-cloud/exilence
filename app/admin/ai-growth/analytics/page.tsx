'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, ExternalLink, LineChart, Link2Off, RefreshCw } from 'lucide-react';

interface AnalyticsData {
  stats: {
    search_console_connected: boolean;
    pages_tracked: number;
    open_issues: number;
    critical_issues: number;
  };
  pages: Array<{
    url: string;
    title: string;
    kind: string;
    impressions: number;
    clicks: number;
    ctr: number;
    position: number | null;
    needs_refresh: boolean;
  }>;
  issues: Array<{
    id: string;
    title: string;
    url: string;
    severity: 'critical' | 'high' | 'medium' | 'low';
    category: string;
    details: string;
  }>;
  recommendations: Array<{
    id: string;
    title: string;
    priority: 'critical' | 'high' | 'medium' | 'low';
    category: string;
    action: string;
    expected_impact: string;
    target_url?: string;
  }>;
}

export default function SeoAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai-growth/analytics', { cache: 'no-store' });
      const payload = await response.json();
      if (payload.success) setData(payload.data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="h-8 w-48 rounded bg-white/10 animate-pulse" />
        <div className="mt-8 grid gap-4">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="h-24 rounded-lg border border-white/10 bg-white/5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-gray-400">SEO analytics could not be loaded.</div>;
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#40e0d0]">Monitoring</p>
        <h1 className="mt-2 text-3xl font-bold text-white">SEO Analytics & Issues</h1>
        <p className="mt-2 max-w-3xl text-sm text-gray-400">
          Search Console learning, broken-link detection, refresh signals, and technical SEO actions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Stat icon={LineChart} label="Search Console" value={data.stats.search_console_connected ? 'Connected' : 'Not connected'} />
        <Stat icon={RefreshCw} label="Pages Tracked" value={data.stats.pages_tracked} />
        <Stat icon={Link2Off} label="Open Issues" value={data.stats.open_issues} />
        <Stat icon={AlertTriangle} label="Critical" value={data.stats.critical_issues} />
      </div>

      <section className="mt-8 rounded-lg border border-white/10 bg-[#111]">
        <div className="border-b border-white/10 p-5">
          <h2 className="text-lg font-semibold text-white">Tracked Pages</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3">Page</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Impressions</th>
                <th className="px-5 py-3">Clicks</th>
                <th className="px-5 py-3">CTR</th>
                <th className="px-5 py-3">Position</th>
                <th className="px-5 py-3">Signal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {data.pages.slice(0, 60).map((page) => (
                <tr key={page.url}>
                  <td className="px-5 py-4">
                    <a href={page.url} target="_blank" className="inline-flex max-w-md items-center gap-2 text-white hover:text-[#40e0d0]">
                      <span className="truncate">{page.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </td>
                  <td className="px-5 py-4 text-gray-400">{page.kind}</td>
                  <td className="px-5 py-4 text-gray-300">{page.impressions}</td>
                  <td className="px-5 py-4 text-gray-300">{page.clicks}</td>
                  <td className="px-5 py-4 text-gray-300">{formatPercent(page.ctr)}</td>
                  <td className="px-5 py-4 text-gray-300">{page.position ?? '-'}</td>
                  <td className="px-5 py-4">
                    <span className={`rounded-full px-2 py-1 text-xs ${page.needs_refresh ? 'bg-yellow-500/10 text-yellow-300' : 'bg-green-500/10 text-green-300'}`}>
                      {page.needs_refresh ? 'refresh' : 'ok'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-white/10 bg-[#111]">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-lg font-semibold text-white">Open Issues</h2>
          </div>
          <div className="space-y-3 p-5">
            {data.issues.length === 0 ? (
              <p className="text-sm text-gray-500">No open issues found.</p>
            ) : data.issues.map((issue) => (
              <div key={issue.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{issue.title}</p>
                    <p className="mt-1 text-sm text-gray-400">{issue.details}</p>
                    <a href={issue.url} target="_blank" className="mt-2 inline-flex items-center gap-1 text-xs text-[#40e0d0]">
                      Open page <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <Badge value={issue.severity} />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-white/10 bg-[#111]">
          <div className="border-b border-white/10 p-5">
            <h2 className="text-lg font-semibold text-white">Learning Recommendations</h2>
          </div>
          <div className="space-y-3 p-5">
            {data.recommendations.length === 0 ? (
              <p className="text-sm text-gray-500">No recommendations yet.</p>
            ) : data.recommendations.map((item) => (
              <div key={item.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium text-white">{item.title}</p>
                  <Badge value={item.priority} />
                </div>
                <p className="mt-2 text-sm text-gray-400">{item.action}</p>
                <p className="mt-2 text-xs text-gray-500">{item.expected_impact}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof LineChart; label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-[#111] p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <Icon className="h-4 w-4 text-[#40e0d0]" />
      </div>
      <p className="mt-4 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function Badge({ value }: { value: 'critical' | 'high' | 'medium' | 'low' }) {
  const colors = {
    critical: 'bg-red-500/10 text-red-300',
    high: 'bg-yellow-500/10 text-yellow-300',
    medium: 'bg-[#40e0d0]/10 text-[#40e0d0]',
    low: 'bg-white/10 text-gray-300',
  };
  return <span className={`rounded-full px-2 py-1 text-xs ${colors[value]}`}>{value}</span>;
}

function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}
