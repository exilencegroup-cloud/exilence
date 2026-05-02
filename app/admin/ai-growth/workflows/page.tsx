'use client';

import { useEffect, useState } from 'react';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Terminal,
  ChevronDown,
  ChevronUp,
  Filter,
  Calendar
} from 'lucide-react';

interface WorkflowLog {
  id: string;
  workflow_type: string;
  workflowName?: string;
  status: 'success' | 'failed' | 'running' | 'retrying';
  case_study_id?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
  created_at: string;
  duration?: number;
  retryCount?: number;
}

export default function WorkflowsPage() {
  const [logs, setLogs] = useState<WorkflowLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'success' | 'failed' | 'running'>('all');
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, filter]);

  const fetchLogs = async () => {
    try {
      const params = new URLSearchParams();
      params.append('limit', '50');
      if (filter !== 'all') params.append('status', filter);
      
      const res = await fetch(`/api/ai-growth/log?${params}`);
      const data = await res.json();
      
      if (data.success) {
        setLogs(data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'failed':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'retrying':
        return <RefreshCw className="w-5 h-5 text-yellow-500 animate-spin" />;
      case 'running':
        return <Clock className="w-5 h-5 text-blue-500 animate-pulse" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusStyle = (status: string) => {
    const styles = {
      success: 'bg-green-500/10 text-green-500 border-green-500/30',
      failed: 'bg-red-500/10 text-red-500 border-red-500/30',
      retrying: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30',
      running: 'bg-blue-500/10 text-blue-500 border-blue-500/30',
    };
    return styles[status as keyof typeof styles] || styles.failed;
  };

  const formatTime = (date: string) => {
    const d = new Date(date);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return '-';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const stats = {
    total: logs.length,
    success: logs.filter(l => l.status === 'success').length,
    failed: logs.filter(l => l.status === 'failed').length,
    running: logs.filter(l => l.status === 'running' || l.status === 'retrying').length,
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Workflow Logs</h1>
          <p className="text-gray-400 mt-1">Monitor AI Growth Engine execution history</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              autoRefresh 
                ? 'bg-green-500/20 border-green-500/30 text-green-500' 
                : 'border-[#2a2a2a] text-gray-400 hover:text-white'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF'}
          </button>
          <button
            onClick={fetchLogs}
            className="flex items-center gap-2 px-4 py-2 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Total Executions</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Successful</p>
          <p className="text-2xl font-bold text-green-500">{stats.success}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Failed</p>
          <p className="text-2xl font-bold text-red-500">{stats.failed}</p>
        </div>
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4">
          <p className="text-gray-500 text-sm">Running</p>
          <p className="text-2xl font-bold text-blue-500">{stats.running}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-4 mb-6">
        <div className="flex items-center gap-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <div className="flex gap-2">
            {(['all', 'success', 'failed', 'running'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === f
                    ? 'bg-[#40e0d0] text-[#0a0a0a]'
                    : 'bg-[#0a0a0a] border border-[#2a2a2a] text-gray-400 hover:text-white'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] overflow-hidden">
        {loading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-[#2a2a2a] rounded" />
              ))}
            </div>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center">
            <Terminal className="w-12 h-12 mx-auto mb-4 text-gray-600" />
            <h3 className="text-lg font-medium text-white mb-2">No workflow logs</h3>
            <p className="text-gray-500">Workflow execution history will appear here</p>
          </div>
        ) : (
          <div className="divide-y divide-[#2a2a2a]">
            {logs.map((log) => (
              <div key={log.id} className="hover:bg-[#2a2a2a]/30 transition-colors">
                <button
                  onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                  className="w-full px-6 py-4 flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-4">
                    {getStatusIcon(log.status)}
                    <div>
                      <p className="font-medium text-white">
                        {log.workflowName || log.workflow_type}
                      </p>
                      <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatTime(log.created_at)}
                        </span>
                        {log.case_study_id && (
                          <span className="text-[#40e0d0]">
                            Case Study: {log.case_study_id.slice(0, 8)}...
                          </span>
                        )}
                        {log.duration && (
                          <span>Duration: {formatDuration(log.duration)}</span>
                        )}
                        {log.retryCount !== undefined && log.retryCount > 0 && (
                          <span className="text-yellow-500">
                            Retries: {log.retryCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusStyle(log.status)}`}>
                      {log.status}
                    </span>
                    {expandedLog === log.id ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {expandedLog === log.id && (
                  <div className="px-6 pb-4 pl-16">
                    {log.errorMessage && (
                      <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="text-sm text-red-400 font-medium mb-1">Error</p>
                        <p className="text-sm text-red-300">{log.errorMessage}</p>
                      </div>
                    )}
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="bg-[#0a0a0a] rounded-lg p-3">
                        <p className="text-sm text-gray-500 mb-2">Metadata</p>
                        <pre className="text-xs text-gray-400 overflow-x-auto">
                          {JSON.stringify(log.metadata, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
