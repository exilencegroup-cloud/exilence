"use client";

import { useEffect, useMemo, useState } from "react";

interface LinkedInIntentPost {
  post_url: string;
  poster_name: string;
  poster_profile_url?: string;
  company_name?: string;
  company_url?: string;
  market: string;
  intent_phrase: string;
  post_excerpt: string;
  posted_at?: string;
  source_url: string;
  confidence_score: number;
  risk_notes?: string;
}

interface LinkedInIntentPostRow {
  id: string;
  status: string;
  created_at: string;
  confidence?: number;
  quality_flags?: string[];
  requires_human_approval?: boolean;
  post: LinkedInIntentPost;
}

interface LatestRun {
  id: string;
  status: string;
  created_at: string;
  completed_at?: string;
  error?: string | null;
  found: number;
  stored: number;
  limit: number;
  generated_at: string;
  markets: string[];
}

interface ApiResponse {
  success: boolean;
  latest_run: LatestRun | null;
  posts: LinkedInIntentPostRow[];
  error?: string;
}

export default function LinkedInIntentPostsPage() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetchPosts();
  }, []);

  async function fetchPosts() {
    try {
      setLoading(true);
      setError("");
      const response = await fetch("/api/admin/linkedin-intent-posts?limit=100", {
        cache: "no-store",
      });
      const payload = (await response.json()) as ApiResponse;
      if (!response.ok || !payload.success) {
        throw new Error(payload.error || "Failed to load LinkedIn intent posts");
      }
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load LinkedIn intent posts");
    } finally {
      setLoading(false);
    }
  }

  const runAge = useMemo(() => {
    if (!data?.latest_run?.generated_at && !data?.latest_run?.created_at) return "No run yet";
    return formatDateTime(data.latest_run.generated_at || data.latest_run.created_at);
  }, [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">LinkedIn Intent Posts</h1>
          <p className="mt-1 text-sm text-white/60">
            Public posts from target markets asking for development partners, agencies, or services.
          </p>
        </div>
        <button
          onClick={fetchPosts}
          className="h-10 rounded-lg bg-white px-4 text-sm font-medium text-black transition-colors hover:bg-white/90"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-100">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Metric label="Latest Run" value={data?.latest_run?.status || "No run"} detail={runAge} />
        <Metric label="Target" value="10 posts" detail="Daily at 1:00 PM IST" />
        <Metric label="Found" value={String(data?.latest_run?.found ?? 0)} detail="Latest run" />
        <Metric label="Stored" value={String(data?.latest_run?.stored ?? 0)} detail="Review queue" />
      </div>

      {data?.latest_run?.error && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-100">
          Latest run issue: {data.latest_run.error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-white"></div>
        </div>
      ) : !data?.posts.length ? (
        <div className="rounded-xl border border-white/10 bg-white/5 px-6 py-16 text-center text-white/60">
          No LinkedIn intent posts found yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px]">
              <thead>
                <tr className="border-b border-white/10">
                  <HeaderCell>Post</HeaderCell>
                  <HeaderCell>Market</HeaderCell>
                  <HeaderCell>Intent</HeaderCell>
                  <HeaderCell>Score</HeaderCell>
                  <HeaderCell>Status</HeaderCell>
                  <HeaderCell>Links</HeaderCell>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {data.posts.map((row) => (
                  <tr key={row.id} className="align-top hover:bg-white/[0.03]">
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{row.post.poster_name}</p>
                      {row.post.company_name && (
                        <p className="mt-0.5 text-xs text-white/45">{row.post.company_name}</p>
                      )}
                      <p className="mt-2 max-w-xl text-sm leading-6 text-white/65">
                        {row.post.post_excerpt}
                      </p>
                      <p className="mt-2 text-xs text-white/35">
                        {row.post.posted_at ? `Posted ${row.post.posted_at}` : `Stored ${formatDateTime(row.created_at)}`}
                      </p>
                      {row.post.risk_notes && (
                        <p className="mt-2 text-xs text-amber-200/80">{row.post.risk_notes}</p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm text-white/70">{row.post.market}</td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-100">
                        {row.post.intent_phrase}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-white">
                      {row.post.confidence_score}/100
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/75">
                        {formatStatus(row.status)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <ExternalLink href={row.post.post_url}>Post</ExternalLink>
                        {row.post.poster_profile_url && (
                          <ExternalLink href={row.post.poster_profile_url}>Person</ExternalLink>
                        )}
                        {row.post.company_url && (
                          <ExternalLink href={row.post.company_url}>Company</ExternalLink>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      <p className="text-xs uppercase tracking-wide text-white/40">{label}</p>
      <p className="mt-2 text-xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-sm text-white/50">{detail}</p>
    </div>
  );
}

function HeaderCell({ children }: { children: React.ReactNode }) {
  return (
    <th className="px-5 py-4 text-left text-xs font-medium uppercase tracking-wider text-white/50">
      {children}
    </th>
  );
}

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="rounded-md border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/75 transition-colors hover:bg-white/10 hover:text-white"
    >
      {children}
    </a>
  );
}

function formatStatus(status: string) {
  return status.replace(/_/g, " ");
}

function formatDateTime(value?: string) {
  if (!value) return "No timestamp";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}
