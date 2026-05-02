'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  Folder, 
  Lightbulb, 
  BarChart3, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Plus,
  Play,
  Settings
} from 'lucide-react';

interface DashboardStats {
  totalCaseStudies: number;
  published: number;
  drafts: number;
  pendingTopics: number;
  highScoreTopics: number;
  weeklyViews: number;
}

interface RecentActivity {
  id: string;
  type: 'generated' | 'published' | 'distributed' | 'failed';
  title: string;
  timestamp: string;
  details?: string;
}

export default function AIGrowthDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalCaseStudies: 0,
    published: 0,
    drafts: 0,
    pendingTopics: 0,
    highScoreTopics: 0,
    weeklyViews: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch analytics
      const analyticsRes = await fetch('/api/ai-growth/analytics');
      const analyticsData = await analyticsRes.json();

      // Fetch topics
      const topicsRes = await fetch('/api/ai-growth/topics?status=pending');
      const topicsData = await topicsRes.json();

      // Fetch recent logs
      const logsRes = await fetch('/api/ai-growth/log?limit=5');
      const logsData = await logsRes.json();

      if (analyticsData.success) {
        setStats({
          totalCaseStudies: analyticsData.data?.totalCaseStudies || 0,
          published: analyticsData.data?.published || 0,
          drafts: analyticsData.data?.drafts || 0,
          pendingTopics: topicsData.data?.length || 0,
          highScoreTopics: topicsData.data?.filter((t: any) => t.opportunity_score >= 8).length || 0,
          weeklyViews: analyticsData.data?.weeklyViews || 0,
        });
      }

      if (logsData.success) {
        setRecentActivity(logsData.data?.map((log: any) => ({
          id: log.id,
          type: log.status === 'failed' ? 'failed' : 
                log.workflowName?.includes('generate') ? 'generated' :
                log.workflowName?.includes('publish') ? 'published' : 'distributed',
          title: log.workflowName?.replace(/-/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Workflow Event',
          timestamp: log.created_at,
          details: log.errorMessage || `Case Study: ${log.case_study_id || 'N/A'}`,
        })) || []);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    { name: 'Generate Case Study', icon: Plus, href: '/admin/ai-growth/case-studies/new', color: 'bg-[#40e0d0]' },
    { name: 'Review Topics', icon: Lightbulb, href: '/admin/ai-growth/topics', color: 'bg-yellow-500' },
    { name: 'Run Workflow', icon: Play, href: '#', color: 'bg-green-500', onClick: () => alert('Workflow runner coming soon') },
    { name: 'Settings', icon: Settings, href: '/admin/ai-growth/settings', color: 'bg-gray-600' },
  ];

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-[#1a1a1a] rounded w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-[#1a1a1a] rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">AI Growth Engine</h1>
        <p className="text-gray-400">Automated content generation and distribution dashboard</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {quickActions.map((action) => (
          <Link
            key={action.name}
            href={action.href}
            onClick={action.onClick}
            className="flex items-center gap-3 p-4 bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] hover:border-[#40e0d0]/50 transition-colors group"
          >
            <div className={`w-10 h-10 rounded-lg ${action.color} flex items-center justify-center`}>
              <action.icon className="w-5 h-5 text-[#0a0a0a]" />
            </div>
            <span className="text-white font-medium group-hover:text-[#40e0d0] transition-colors">
              {action.name}
            </span>
          </Link>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Case Studies */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Folder className="w-5 h-5 text-blue-500" />
              </div>
              <span className="text-gray-400">Case Studies</span>
            </div>
            <Link href="/admin/ai-growth/case-studies" className="text-[#40e0d0] hover:underline text-sm">
              View All
            </Link>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-white">{stats.totalCaseStudies}</span>
            <span className="text-gray-500 mb-1">total</span>
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-gray-400">{stats.published} published</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-500" />
              <span className="text-gray-400">{stats.drafts} drafts</span>
            </div>
          </div>
        </div>

        {/* Topics */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
              </div>
              <span className="text-gray-400">Topics</span>
            </div>
            <Link href="/admin/ai-growth/topics" className="text-[#40e0d0] hover:underline text-sm">
              View All
            </Link>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-white">{stats.pendingTopics}</span>
            <span className="text-gray-500 mb-1">pending</span>
          </div>
          <div className="mt-4 flex items-center gap-2 text-sm">
            <TrendingUp className="w-4 h-4 text-green-500" />
            <span className="text-gray-400">{stats.highScoreTopics} high opportunity (score 8+)</span>
          </div>
        </div>

        {/* Weekly Views */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-green-500" />
              </div>
              <span className="text-gray-400">Weekly Views</span>
            </div>
            <Link href="/admin/ai-growth/analytics" className="text-[#40e0d0] hover:underline text-sm">
              Analytics
            </Link>
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-bold text-white">{stats.weeklyViews.toLocaleString()}</span>
          </div>
          <div className="mt-4 text-sm text-gray-500">
            Across all case studies
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a]">
        <div className="p-6 border-b border-[#2a2a2a]">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <Link href="/admin/ai-growth/logs" className="text-[#40e0d0] hover:underline text-sm">
              View All Logs
            </Link>
          </div>
        </div>
        <div className="divide-y divide-[#2a2a2a]">
          {recentActivity.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No recent activity</p>
              <p className="text-sm mt-1">Workflow events will appear here</p>
            </div>
          ) : (
            recentActivity.map((activity) => (
              <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-[#2a2a2a]/50 transition-colors">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${activity.type === 'published' ? 'bg-green-500/20' : 
                    activity.type === 'generated' ? 'bg-blue-500/20' :
                    activity.type === 'failed' ? 'bg-red-500/20' : 'bg-purple-500/20'}
                `}>
                  {activity.type === 'published' ? <CheckCircle className="w-5 h-5 text-green-500" /> :
                   activity.type === 'generated' ? <Folder className="w-5 h-5 text-blue-500" /> :
                   activity.type === 'failed' ? <AlertCircle className="w-5 h-5 text-red-500" /> :
                   <TrendingUp className="w-5 h-5 text-purple-500" />}
                </div>
                <div className="flex-1">
                  <p className="text-white font-medium">{activity.title}</p>
                  <p className="text-sm text-gray-500">{activity.details}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {new Date(activity.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-600" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
