'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle,
  Clock,
  ExternalLink,
  Globe2,
  Link2Off,
  Lightbulb,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react';

type Priority = 'critical' | 'high' | 'medium' | 'low';

interface SeoTopic {
  id: string;
  topic: string;
  keyword: string;
  intent: string;
  difficulty: string;
  opportunity_score: number;
  business_value: number;
  status: string;
  source: string;
  recommended_content_type: string;
  reason: string;
  target_url?: string;
  related_pages: string[];
}

interface SeoIssue {
  id: string;
  title: string;
  url: string;
  severity: Priority;
  category: string;
  details: string;
}

interface SeoRecommendation {
  id: string;
  title: string;
  priority: Priority;
  category: string;
  summary: string;
  action: string;
  target_url?: string;
  expected_impact: string;
}

interface SeoPage {
  url: string;
  title: string;
  kind: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number | null;
  needs_refresh: boolean;
}

interface SeoDirectory {
  id: string;
  name: string;
  category: string;
  submission_url: string;
  listing_url?: string;
  status: string;
  priority_score: number;
  pricing: string;
  next_action: string;
  notes: string;
}

interface DashboardData {
  score: number;
  latest_run: {
    status: string;
    created_at: string;
    completed_at?: string;
    output?: Record<string, any>;
  } | null;
  stats: {
    pending_topics: number;
    high_priority_topics: number;
    open_issues: number;
    critical_issues: number;
    pages_tracked: number;
    recommendations: number;
    search_console_connected: boolean;
    directory_prospects: number;
    directory_ready: number;
    directory_live: number;
  };
  topics: SeoTopic[];
  issues: SeoIssue[];
  recommendations: SeoRecommendation[];
  pages: SeoPage[];
  directories: SeoDirectory[];
}

export default function AIGrowthDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/ai-growth/dashboard', { cache: 'no-store' });
      const payload = await response.json();
      if (payload.success) setDashboard(payload.data);
    } finally {
      setLoading(false);
    }
  };

  const topTopics = useMemo(() => dashboard?.topics.slice(0, 5) || [], [dashboard]);
  const urgentIssues = useMemo(() => dashboard?.issues.slice(0, 5) || [], [dashboard]);
  const recommendations = useMemo(() => dashboard?.recommendations.slice(0, 5) || [], [dashboard]);
  const directories = useMemo(() => dashboard?.directories.slice(0, 5) || [], [dashboard]);

  if (loading) {
    return (
      <div className="p-8">
        <div className="h-8 w-56 rounded bg-white/10 animate-pulse" />
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-4">
          {[...Array(4)].map((_, index) => (
            <div key={index} className="h-28 rounded-lg border border-white/10 bg-white/5 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="p-8">
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-6 text-red-100">
          SEO dashboard data could not be loaded.
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#40e0d0]">Manual content mode</p>
          <h1 className="mt-2 text-3xl font-bold text-white">SEO Intelligence Dashboard</h1>
          <p className="mt-2 max-w-3xl text-sm text-gray-400">
            Automated discovery, monitoring, scoring, and recommendations. Blog and article publishing stays manual.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/admin/ai-growth/topics"
            className="inline-flex items-center gap-2 rounded-lg border border-[#40e0d0]/30 bg-[#40e0d0]/10 px-4 py-2 text-sm font-medium text-[#40e0d0] transition-colors hover:bg-[#40e0d0]/15"
          >
            <Lightbulb className="h-4 w-4" />
            Review Topics
          </Link>
          <Link
            href="/admin/ai-growth/analytics"
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard
          icon={TrendingUp}
          label="Automation Score"
          value={`${dashboard.score}/10`}
          detail={dashboard.stats.search_console_connected ? 'Search Console connected' : 'Connect Search Console to unlock full learning'}
          tone={dashboard.score >= 8 ? 'green' : dashboard.score >= 6 ? 'cyan' : 'yellow'}
        />
        <MetricCard
          icon={Search}
          label="Pending Topics"
          value={dashboard.stats.pending_topics}
          detail={`${dashboard.stats.high_priority_topics} high priority`}
          tone="cyan"
        />
        <MetricCard
          icon={Link2Off}
          label="Open SEO Issues"
          value={dashboard.stats.open_issues}
          detail={`${dashboard.stats.critical_issues} critical`}
          tone={dashboard.stats.critical_issues > 0 ? 'red' : 'green'}
        />
        <MetricCard
          icon={RefreshCw}
          label="Pages Tracked"
          value={dashboard.stats.pages_tracked}
          detail={`${dashboard.stats.recommendations} recommendations`}
          tone="gray"
        />
        <MetricCard
          icon={Globe2}
          label="Directory SEO"
          value={dashboard.stats.directory_prospects}
          detail={`${dashboard.stats.directory_ready} ready, ${dashboard.stats.directory_live} live`}
          tone={dashboard.stats.directory_live > 0 ? 'green' : 'cyan'}
        />
      </div>

      <div className="mt-6 rounded-lg border border-white/10 bg-[#111] p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Latest SEO Agent Run</h2>
            <p className="mt-1 text-sm text-gray-400">
              {dashboard.latest_run
                ? `${dashboard.latest_run.status} at ${formatDate(dashboard.latest_run.completed_at || dashboard.latest_run.created_at)}`
                : 'No SEO run has been recorded yet.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <StatusPill active={Boolean(dashboard.latest_run)} label="Daily cron wired" />
            <StatusPill active={dashboard.stats.search_console_connected} label="Search Console data" />
            <StatusPill active={dashboard.stats.directory_prospects > 0} label="Directory agent" />
            <StatusPill active={dashboard.stats.open_issues === 0} label="No open issues" />
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Top Manual Content Opportunities" href="/admin/ai-growth/topics">
          <div className="space-y-3">
            {topTopics.length === 0 ? (
              <EmptyState text="Run the SEO intelligence agent to discover topics." />
            ) : topTopics.map((topic) => (
              <div key={topic.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{topic.keyword}</p>
                    <p className="mt-1 text-xs text-gray-400">{topic.reason}</p>
                  </div>
                  <span className="rounded-full bg-[#40e0d0]/10 px-2 py-1 text-xs font-medium text-[#40e0d0]">
                    {topic.opportunity_score}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-400">
                  <span>{topic.intent}</span>
                  <span>{topic.recommended_content_type.replace('_', ' ')}</span>
                  <span>{topic.difficulty}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Issues To Fix" href="/admin/ai-growth/analytics">
          <div className="space-y-3">
            {urgentIssues.length === 0 ? (
              <EmptyState text="No open SEO issues found." />
            ) : urgentIssues.map((issue) => (
              <div key={issue.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className={`mt-0.5 h-4 w-4 ${issue.severity === 'critical' ? 'text-red-400' : 'text-yellow-400'}`} />
                  <div>
                    <p className="text-sm font-semibold text-white">{issue.title}</p>
                    <p className="mt-1 text-xs text-gray-400">{issue.details}</p>
                    <a href={issue.url} target="_blank" className="mt-2 inline-flex items-center gap-1 text-xs text-[#40e0d0]">
                      Open page <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Recommended Next Actions" href="/admin/ai-growth/analytics">
          <div className="space-y-3">
            {recommendations.length === 0 ? (
              <EmptyState text="No recommendations yet." />
            ) : recommendations.map((item) => (
              <div key={item.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <PriorityBadge priority={item.priority} />
                </div>
                <p className="mt-2 text-xs text-gray-400">{item.action}</p>
                <p className="mt-2 text-xs text-gray-500">{item.expected_impact}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-8">
        <Panel title="Off-Page Directory Queue" href="/admin/ai-growth/analytics">
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
            {directories.length === 0 ? (
              <EmptyState text="Run the SEO intelligence agent to build directory prospects." />
            ) : directories.map((directory) => (
              <div key={directory.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{directory.name}</p>
                    <p className="mt-1 text-xs text-gray-400">{directory.notes}</p>
                  </div>
                  <span className="rounded-full bg-[#40e0d0]/10 px-2 py-1 text-xs font-medium text-[#40e0d0]">
                    {directory.priority_score}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-400">
                  <span>{directory.category.replace('_', ' ')}</span>
                  <span>{directory.pricing.replace('_', ' ')}</span>
                  <span>{directory.status.replace(/_/g, ' ')}</span>
                </div>
                <p className="mt-3 text-xs text-gray-500">{directory.next_action}</p>
                <a href={directory.submission_url} target="_blank" className="mt-3 inline-flex items-center gap-1 text-xs text-[#40e0d0]">
                  Submission page <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

function MetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string | number;
  detail: string;
  tone: 'cyan' | 'green' | 'yellow' | 'red' | 'gray';
}) {
  const tones = {
    cyan: 'text-[#40e0d0] bg-[#40e0d0]/10',
    green: 'text-green-400 bg-green-500/10',
    yellow: 'text-yellow-400 bg-yellow-500/10',
    red: 'text-red-400 bg-red-500/10',
    gray: 'text-gray-300 bg-white/10',
  };

  return (
    <div className="rounded-lg border border-white/10 bg-[#111] p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-400">{label}</span>
        <div className={`rounded-lg p-2 ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-white">{value}</p>
      <p className="mt-2 text-xs text-gray-500">{detail}</p>
    </div>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-white/10 bg-[#111]">
      <div className="flex items-center justify-between border-b border-white/10 p-5">
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs text-[#40e0d0]">
          View <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-lg border border-dashed border-white/10 p-6 text-center text-sm text-gray-500">
      {text}
    </div>
  );
}

function StatusPill({ active, label }: { active: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${active ? 'bg-green-500/10 text-green-300' : 'bg-yellow-500/10 text-yellow-300'}`}>
      {active ? <CheckCircle className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
      {label}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const colors = {
    critical: 'bg-red-500/10 text-red-300',
    high: 'bg-yellow-500/10 text-yellow-300',
    medium: 'bg-[#40e0d0]/10 text-[#40e0d0]',
    low: 'bg-white/10 text-gray-300',
  };
  return <span className={`rounded-full px-2 py-1 text-xs ${colors[priority]}`}>{priority}</span>;
}

function formatDate(value?: string) {
  if (!value) return 'not completed yet';
  return new Date(value).toLocaleString();
}
