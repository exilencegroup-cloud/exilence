'use client';

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle, ExternalLink, Filter, Lightbulb, Search, XCircle } from 'lucide-react';

interface Topic {
  id: string;
  topic: string;
  keyword: string;
  intent: 'transactional' | 'informational' | 'commercial' | 'navigational';
  difficulty: 'low' | 'medium' | 'high';
  opportunity_score: number;
  business_value: number;
  status: 'pending' | 'selected' | 'rejected' | 'completed';
  source: string;
  recommended_content_type: string;
  reason: string;
  target_url?: string;
  related_pages: string[];
  created_at: string;
}

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    void fetchTopics();
  }, [statusFilter]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ status: statusFilter, limit: '200' });
      const response = await fetch(`/api/ai-growth/topics?${params}`, { cache: 'no-store' });
      const payload = await response.json();
      if (payload.success) setTopics(payload.data || []);
    } finally {
      setLoading(false);
    }
  };

  const filteredTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return topics
      .filter((topic) => {
        if (!query) return true;
        return `${topic.keyword} ${topic.reason} ${topic.source}`.toLowerCase().includes(query);
      })
      .sort((a, b) => b.opportunity_score - a.opportunity_score);
  }, [topics, searchQuery]);

  const updateStatus = async (id: string, status: Topic['status']) => {
    const response = await fetch('/api/ai-growth/topics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (response.ok) await fetchTopics();
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#40e0d0]">Manual article queue</p>
        <h1 className="mt-2 text-3xl font-bold text-white">SEO Topic Opportunities</h1>
        <p className="mt-2 max-w-3xl text-sm text-gray-400">
          These are automated recommendations. Select only the topics you want to write manually.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-lg border border-white/10 bg-[#111] p-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search topics, keywords, sources..."
            className="w-full rounded-lg border border-white/10 bg-black/30 py-2 pl-10 pr-4 text-sm text-white outline-none transition-colors placeholder:text-gray-600 focus:border-[#40e0d0]/50"
          />
        </div>
        <div className="relative">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full rounded-lg border border-white/10 bg-black/30 py-2 pl-10 pr-8 text-sm text-white outline-none transition-colors focus:border-[#40e0d0]/50 md:w-44"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="selected">Selected</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="h-32 rounded-lg border border-white/10 bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="rounded-lg border border-dashed border-white/10 p-10 text-center">
          <Lightbulb className="mx-auto h-10 w-10 text-gray-600" />
          <p className="mt-4 text-white">No SEO topics found yet.</p>
          <p className="mt-1 text-sm text-gray-500">The daily SEO intelligence cron will populate this queue.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredTopics.map((topic) => (
            <article key={topic.id} className="rounded-lg border border-white/10 bg-[#111] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#40e0d0]/10 px-2 py-1 text-xs font-medium text-[#40e0d0]">
                      {topic.opportunity_score}/100
                    </span>
                    <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-gray-300">{topic.intent}</span>
                    <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-gray-300">{topic.difficulty}</span>
                    <span className="rounded-full bg-white/10 px-2 py-1 text-xs text-gray-300">
                      {topic.recommended_content_type.replace('_', ' ')}
                    </span>
                    <StatusBadge status={topic.status} />
                  </div>

                  <h2 className="mt-3 text-xl font-semibold text-white">{topic.keyword}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-400">{topic.reason}</p>

                  {topic.related_pages?.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {topic.related_pages.slice(0, 4).map((url) => (
                        <a
                          key={url}
                          href={url}
                          target="_blank"
                          className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 text-xs text-gray-400 transition-colors hover:border-[#40e0d0]/40 hover:text-[#40e0d0]"
                        >
                          Related page <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <button
                    onClick={() => updateStatus(topic.id, 'selected')}
                    className="inline-flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-sm text-green-300 transition-colors hover:bg-green-500/15"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Select
                  </button>
                  <button
                    onClick={() => updateStatus(topic.id, 'completed')}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#40e0d0]/20 bg-[#40e0d0]/10 px-3 py-2 text-sm text-[#40e0d0] transition-colors hover:bg-[#40e0d0]/15"
                  >
                    Done
                  </button>
                  <button
                    onClick={() => updateStatus(topic.id, 'rejected')}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300 transition-colors hover:bg-red-500/15"
                  >
                    <XCircle className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: Topic['status'] }) {
  const styles = {
    pending: 'bg-yellow-500/10 text-yellow-300',
    selected: 'bg-green-500/10 text-green-300',
    rejected: 'bg-red-500/10 text-red-300',
    completed: 'bg-[#40e0d0]/10 text-[#40e0d0]',
  };

  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${styles[status]}`}>{status}</span>;
}
