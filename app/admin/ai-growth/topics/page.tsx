'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter, 
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Play,
  Lightbulb
} from 'lucide-react';

interface Topic {
  id: string;
  topic: string;
  intent: 'transactional' | 'informational' | 'commercial' | 'navigational';
  difficulty: 'low' | 'medium' | 'high';
  opportunity_score: number;
  keywords: string[];
  status: 'pending' | 'selected' | 'rejected' | 'completed';
  created_at: string;
  selected_at?: string;
}

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [scoreSort, setScoreSort] = useState<'desc' | 'asc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchTopics();
  }, [statusFilter, scoreSort, currentPage]);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      params.append('limit', itemsPerPage.toString());
      params.append('offset', ((currentPage - 1) * itemsPerPage).toString());
      
      const res = await fetch(`/api/ai-growth/topics?${params}`);
      const data = await res.json();
      
      if (data.success && data.data) {
        let filtered = data.data;
        
        // Client-side search
        if (searchQuery) {
          filtered = filtered.filter((t: Topic) => 
            t.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.keywords?.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
          );
        }
        
        // Sort by score
        filtered.sort((a: Topic, b: Topic) => {
          return scoreSort === 'desc' 
            ? b.opportunity_score - a.opportunity_score 
            : a.opportunity_score - b.opportunity_score;
        });
        
        setTopics(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: 'selected' | 'rejected') => {
    try {
      const res = await fetch('/api/ai-growth/topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      
      if (res.ok) {
        fetchTopics();
      }
    } catch (error) {
      console.error('Failed to update topic:', error);
    }
  };

  const handleGenerateFromTopic = async (topic: Topic) => {
    if (!confirm(`Generate case study for "${topic.topic}"?`)) return;
    
    try {
      const res = await fetch('/api/ai-growth/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.topic,
          intent: topic.intent,
          difficulty: topic.difficulty,
          targetAudience: 'Business owners',
          geoTarget: ['USA', 'UK'],
        }),
      });
      
      if (res.ok) {
        // Mark topic as completed
        await handleStatusChange(topic.id, 'selected');
        alert('Case study generation started!');
      }
    } catch (error) {
      console.error('Failed to generate:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
      selected: 'bg-green-500/20 text-green-500 border-green-500/30',
      rejected: 'bg-red-500/20 text-red-500 border-red-500/30',
      completed: 'bg-blue-500/20 text-blue-500 border-blue-500/30',
    };
    const icons = {
      pending: Clock,
      selected: CheckCircle,
      rejected: XCircle,
      completed: CheckCircle,
    };
    const Icon = icons[status as keyof typeof icons] || Clock;
    
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${styles[status as keyof typeof styles]}`}>
        <Icon className="w-3.5 h-3.5" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getScoreBadge = (score: number) => {
    let color = 'bg-red-500/20 text-red-500';
    let icon = TrendingDown;
    if (score >= 8) {
      color = 'bg-green-500/20 text-green-500';
      icon = TrendingUp;
    } else if (score >= 6) {
      color = 'bg-yellow-500/20 text-yellow-500';
    }
    const Icon = icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
        <Icon className="w-3.5 h-3.5" />
        {score.toFixed(1)}
      </span>
    );
  };

  const getDifficultyBadge = (difficulty: string) => {
    const colors = {
      low: 'text-green-500',
      medium: 'text-yellow-500',
      high: 'text-red-500',
    };
    
    return (
      <span className={`text-sm font-medium capitalize ${colors[difficulty as keyof typeof colors]}`}>
        {difficulty}
      </span>
    );
  };

  const stats = {
    total: topics.length,
    pending: topics.filter(t => t.status === 'pending').length,
    highScore: topics.filter(t => t.opportunity_score >= 8).length,
    selected: topics.filter(t => t.status === 'selected').length,
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Topic Opportunities</h1>
          <p className="text-gray-400 mt-1">AI-researched content opportunities</p>
        </div>
        <Link
          href="/admin/ai-growth/topics/research"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
        >
          <Play className="w-4 h-4" />
          Research New Topics
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Total Topics</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Pending</p>
          <p className="text-2xl font-bold text-yellow-500">{stats.pending}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">High Score (8+)</p>
          <p className="text-2xl font-bold text-green-500">{stats.highScore}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Selected</p>
          <p className="text-2xl font-bold text-blue-500">{stats.selected}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search topics or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchTopics()}
              className="w-full pl-10 pr-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#40e0d0]"
            />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Sort */}
          <button
            onClick={() => setScoreSort(scoreSort === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-2 px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white hover:border-[#40e0d0] transition-colors"
          >
            <ArrowUpDown className="w-4 h-4" />
            Score {scoreSort === 'desc' ? '↓' : '↑'}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] overflow-hidden">
        {loading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-[#2a2a2a] rounded" />
              ))}
            </div>
          </div>
        ) : topics.length === 0 ? (
          <div className="p-12 text-center">
            <Lightbulb className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium text-white mb-2">No topics found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery ? 'Try adjusting your search or filters' : 'Research new topics to get started'}
            </p>
            {!searchQuery && (
              <Link
                href="/admin/ai-growth/topics/research"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
              >
                <Play className="w-4 h-4" />
                Research Topics
              </Link>
            )}
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a]">
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Topic</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Score</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Intent</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Difficulty</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Keywords</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {topics.map((topic) => (
                  <tr key={topic.id} className="hover:bg-[#2a2a2a]/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">{topic.topic}</p>
                        <p className="text-sm text-gray-500">Created {new Date(topic.created_at).toLocaleDateString()}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getScoreBadge(topic.opportunity_score)}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-400 capitalize">{topic.intent}</span>
                    </td>
                    <td className="px-6 py-4">{getDifficultyBadge(topic.difficulty)}</td>
                    <td className="px-6 py-4">{getStatusBadge(topic.status)}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {topic.keywords?.slice(0, 3).map((keyword, i) => (
                          <span key={i} className="px-2 py-0.5 bg-[#2a2a2a] rounded text-xs text-gray-400">
                            {keyword}
                          </span>
                        ))}
                        {topic.keywords?.length > 3 && (
                          <span className="px-2 py-0.5 text-xs text-gray-500">+{topic.keywords.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {topic.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(topic.id, 'selected')}
                              className="px-3 py-1.5 bg-green-500/20 text-green-500 rounded-lg text-sm font-medium hover:bg-green-500/30 transition-colors"
                            >
                              Select
                            </button>
                            <button
                              onClick={() => handleStatusChange(topic.id, 'rejected')}
                              className="px-3 py-1.5 bg-red-500/20 text-red-500 rounded-lg text-sm font-medium hover:bg-red-500/30 transition-colors"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {(topic.status === 'pending' || topic.status === 'selected') && (
                          <button
                            onClick={() => handleGenerateFromTopic(topic)}
                            className="p-2 text-[#40e0d0] hover:bg-[#40e0d0]/10 rounded-lg transition-colors"
                            title="Generate Case Study"
                          >
                            <Play className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#2a2a2a]">
              <p className="text-sm text-gray-500">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, topics.length)} of {topics.length} results
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-[#2a2a2a] text-gray-400 hover:text-white hover:border-[#40e0d0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(p => p + 1)}
                  disabled={topics.length < itemsPerPage}
                  className="p-2 rounded-lg border border-[#2a2a2a] text-gray-400 hover:text-white hover:border-[#40e0d0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
