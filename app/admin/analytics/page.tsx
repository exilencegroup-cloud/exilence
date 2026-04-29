"use client";

import { useEffect, useState } from "react";

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('week');

  useEffect(() => {
    fetchMetrics();
    fetchEvents();
  }, [timeRange]);

  const fetchMetrics = async () => {
    try {
      const response = await fetch(`/api/admin/analytics/metrics?timeRange=${timeRange}`, {
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  const fetchEvents = async () => {
    try {
      const response = await fetch('/api/admin/analytics/events?limit=50', {
        credentials: 'include',
      });
      const data = await response.json();
      if (data.success) {
        setEvents(data.events);
      }
    } catch (error) {
      console.error('Failed to fetch events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex justify-center py-16"><div className="animate-spin h-8 w-8 border-b-2 border-white rounded-full"/></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-white">Analytics</h1>
        <div className="flex gap-2">
          {(['day', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm capitalize ${
                timeRange === range
                  ? 'bg-white text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Page Views</p>
          <p className="text-2xl font-semibold text-white">{metrics?.pageViews || 0}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Button Clicks</p>
          <p className="text-2xl font-semibold text-white">{metrics?.buttonClicks || 0}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Link Clicks</p>
          <p className="text-2xl font-semibold text-white">{metrics?.linkClicks || 0}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Form Submissions</p>
          <p className="text-2xl font-semibold text-white">{metrics?.formSubmissions || 0}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Avg Duration</p>
          <p className="text-2xl font-semibold text-white">{metrics?.avgDuration || 0}s</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Unique Pages</p>
          <p className="text-2xl font-semibold text-white">{metrics?.uniquePages || 0}</p>
        </div>
        <div className="bg-white/5 rounded-xl p-5 border border-white/10">
          <p className="text-white/60 text-sm">Total Events</p>
          <p className="text-2xl font-semibold text-white">{metrics?.totalEvents || 0}</p>
        </div>
      </div>

      {/* Recent Events */}
      <div className="bg-white/5 rounded-xl p-6 border border-white/10">
        <h2 className="text-lg font-medium text-white mb-4">Recent Events</h2>
        <div className="space-y-2">
          {events.slice(0, 20).map((event) => (
            <div key={event.id} className="flex justify-between py-2 border-b border-white/5 text-sm">
              <div className="flex-1">
                <span className="text-white/60">{event.event_type}</span>
                <span className="text-white/40 mx-2">•</span>
                <span className="text-white">{event.event_name}</span>
                {event.page && (
                  <>
                    <span className="text-white/40 mx-2">•</span>
                    <span className="text-white/60">{event.page}</span>
                  </>
                )}
              </div>
              <span className="text-white/40">
                {new Date(event.created_at).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
