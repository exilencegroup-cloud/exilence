'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit, 
  Trash2, 
  Eye,
  CheckCircle,
  Clock,
  Archive,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Folder
} from 'lucide-react';

type CaseStudyStatus = 'draft' | 'published' | 'archived';

interface CaseStudy {
  id: string;
  slug: string;
  status: CaseStudyStatus;
  seo_meta: {
    title: string;
    description: string;
  };
  ai_signals: {
    opportunityScore?: number;
    contentQualityScore?: number;
    difficulty?: 'low' | 'medium' | 'high';
    intent?: string;
  };
  performance?: {
    views: number;
    engagement: number;
  };
  created_at: string;
  published_at?: string;
}

export default function CaseStudiesPage() {
  const router = useRouter();
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [scoreFilter, setScoreFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchCaseStudies();
  }, [statusFilter, scoreFilter, sortBy, sortOrder, currentPage]);

  const fetchCaseStudies = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (scoreFilter !== 'all') params.append('minScore', scoreFilter);
      params.append('limit', itemsPerPage.toString());
      params.append('offset', ((currentPage - 1) * itemsPerPage).toString());
      
      const res = await fetch(`/api/ai-growth/analytics?${params}`);
      const data = await res.json();
      
      if (data.success && data.data?.caseStudies) {
        let filtered = data.data.caseStudies;
        
        // Client-side search
        if (searchQuery) {
          filtered = filtered.filter((cs: CaseStudy) => 
            cs.seo_meta?.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            cs.slug?.toLowerCase().includes(searchQuery.toLowerCase())
          );
        }
        
        // Sort
        filtered.sort((a: CaseStudy, b: CaseStudy) => {
          let aVal: string | number = a[sortBy as keyof CaseStudy] as string | number;
          let bVal: string | number = b[sortBy as keyof CaseStudy] as string | number;
          
          if (sortBy === 'ai_signals') {
            aVal = (a.ai_signals as any)?.opportunityScore || 0;
            bVal = (b.ai_signals as any)?.opportunityScore || 0;
          }
          
          if (sortOrder === 'asc') {
            return aVal > bVal ? 1 : -1;
          } else {
            return aVal < bVal ? 1 : -1;
          }
        });
        
        setCaseStudies(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch case studies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (slug: string) => {
    if (!confirm('Are you sure you want to publish this case study?')) return;
    
    try {
      const res = await fetch('/api/ai-growth/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
      
      if (res.ok) {
        fetchCaseStudies();
      }
    } catch (error) {
      console.error('Failed to publish:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this case study? This cannot be undone.')) return;
    
    try {
      // Note: Delete endpoint would need to be added
      console.log('Delete case study:', id);
      fetchCaseStudies();
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      draft: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30',
      published: 'bg-green-500/20 text-green-500 border-green-500/30',
      archived: 'bg-gray-500/20 text-gray-500 border-gray-500/30',
    };
    const icons = {
      draft: Clock,
      published: CheckCircle,
      archived: Archive,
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
    if (score >= 8) color = 'bg-green-500/20 text-green-500';
    else if (score >= 6) color = 'bg-yellow-500/20 text-yellow-500';
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${color}`}>
        {score.toFixed(1)}
      </span>
    );
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Case Studies</h1>
          <p className="text-gray-400 mt-1">Manage AI-generated case studies</p>
        </div>
        <Link
          href="/admin/ai-growth/case-studies/new"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Case Study
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search by title or slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchCaseStudies()}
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
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Score Filter */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-gray-500" />
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            >
              <option value="all">All Scores</option>
              <option value="8">8+ (High)</option>
              <option value="6">6+ (Medium)</option>
            </select>
          </div>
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
        ) : caseStudies.length === 0 ? (
          <div className="p-12 text-center">
            <Folder className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium text-white mb-2">No case studies found</h3>
            <p className="text-gray-500 mb-6">
              {searchQuery ? 'Try adjusting your search or filters' : 'Get started by creating your first case study'}
            </p>
            {!searchQuery && (
              <Link
                href="/admin/ai-growth/case-studies/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Create Case Study
              </Link>
            )}
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#2a2a2a]">
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Case Study</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Score</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Difficulty</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Performance</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">Created</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-gray-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {caseStudies.map((study) => (
                  <tr key={study.id} className="hover:bg-[#2a2a2a]/30 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-white font-medium">{study.seo_meta?.title || study.slug}</p>
                        <p className="text-sm text-gray-500">/{study.slug}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{getStatusBadge(study.status)}</td>
                    <td className="px-6 py-4">{getScoreBadge(study.ai_signals?.opportunityScore || 0)}</td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-400 capitalize">{(study.ai_signals as any)?.difficulty || 'N/A'}</span>
                    </td>
                    <td className="px-6 py-4">
                      {study.performance ? (
                        <div className="text-sm">
                          <p className="text-gray-300">{study.performance.views.toLocaleString()} views</p>
                          <p className="text-gray-500">{study.performance.engagement}% engagement</p>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-500">No data</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-400">
                        {new Date(study.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/case-study/${study.slug}`}
                          target="_blank"
                          className="p-2 text-gray-400 hover:text-[#40e0d0] transition-colors"
                          title="Preview"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <Link
                          href={`/admin/ai-growth/case-studies/${study.id}/edit`}
                          className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        {study.status === 'draft' && (
                          <button
                            onClick={() => handlePublish(study.slug)}
                            className="p-2 text-gray-400 hover:text-green-500 transition-colors"
                            title="Publish"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(study.id)}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[#2a2a2a]">
              <p className="text-sm text-gray-500">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, caseStudies.length)} of {caseStudies.length} results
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
                  disabled={caseStudies.length < itemsPerPage}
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
