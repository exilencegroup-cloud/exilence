'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface QuoteItem {
  name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

interface Quote {
  id: string;
  lead_id: string;
  meeting_id?: string;
  title: string;
  description?: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  approval_status: 'pending' | 'approved' | 'rejected' | 'revisions_needed';
  admin_notes?: string;
  valid_until: string;
  created_at: string;
  lead?: {
    id: string;
    name: string;
    email: string;
    company?: string;
    industry?: string;
    main_problem?: string;
  };
  meeting?: {
    transcript?: string;
    notes?: string;
  };
}

export default function PendingQuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchPendingQuotes();
  }, []);

  async function fetchPendingQuotes() {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/quotes/pending');
      if (!res.ok) throw new Error('Failed to fetch quotes');
      const data = await res.json();
      setQuotes(data.quotes || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quotes');
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(quoteId: string) {
    setProcessing(true);
    try {
      const res = await fetch(`/api/quotes/${quoteId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNotes }),
      });

      if (!res.ok) throw new Error('Failed to approve quote');

      setQuotes(quotes.filter(q => q.id !== quoteId));
      setSelectedQuote(null);
      setAdminNotes('');
      alert('Quote approved and sent to lead!');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to approve');
    } finally {
      setProcessing(false);
    }
  }

  async function handleReject(quoteId: string) {
    if (!rejectReason) {
      alert('Please provide a reason for rejection');
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch(`/api/quotes/${quoteId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectReason, adminNotes }),
      });

      if (!res.ok) throw new Error('Failed to reject quote');

      setQuotes(quotes.filter(q => q.id !== quoteId));
      setSelectedQuote(null);
      setRejectReason('');
      setAdminNotes('');
      alert('Quote rejected');
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject');
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={fetchPendingQuotes}
            className="px-4 py-2 bg-white text-black rounded hover:bg-gray-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Pending Proposals</h1>
            <p className="text-gray-400 mt-1">
              Review and approve AI-generated proposals
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 bg-white/10 rounded hover:bg-white/20 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>

        {quotes.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-semibold mb-2">No pending proposals</h3>
            <p className="text-gray-400">
              All proposals have been reviewed. New proposals will appear here after meetings are completed.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className="bg-white/5 border border-white/10 rounded-lg p-6 hover:border-white/20 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold">{quote.lead?.name || 'Unknown'}</h3>
                      <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs rounded">
                        Pending Approval
                      </span>
                    </div>
                    <p className="text-gray-400 mb-1">{quote.lead?.email}</p>
                    {quote.lead?.company && (
                      <p className="text-gray-400 mb-1">{quote.lead.company}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Generated: {new Date(quote.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">${quote.total.toLocaleString()}</p>
                    <p className="text-sm text-gray-400">{quote.items.length} items</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/10">
                  <p className="text-lg font-medium mb-2">{quote.title}</p>
                  {quote.description && (
                    <p className="text-gray-400 text-sm mb-4">{quote.description}</p>
                  )}

                  <div className="space-y-2 mb-4">
                    {quote.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span>{item.name} (x{item.quantity})</span>
                        <span>${item.total.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  {quote.meeting?.transcript && (
                    <div className="mt-4 p-3 bg-white/5 rounded">
                      <p className="text-xs text-gray-500 uppercase mb-2">Meeting Context</p>
                      <p className="text-sm text-gray-300 line-clamp-3">
                        {quote.meeting.transcript.substring(0, 200)}...
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setSelectedQuote(quote)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition-colors"
                      disabled={processing}
                    >
                      Review & Approve
                    </button>
                    <button
                      onClick={() => setSelectedQuote({ ...quote, approval_status: 'rejected' })}
                      className="px-4 py-2 bg-red-600/50 text-white rounded hover:bg-red-600 transition-colors"
                      disabled={processing}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Approval Modal */}
      {selectedQuote && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">
                {selectedQuote.approval_status === 'rejected' ? 'Reject Proposal' : 'Approve Proposal'}
              </h2>

              <div className="mb-4 p-4 bg-white/5 rounded">
                <p className="font-medium">{selectedQuote.lead?.name}</p>
                <p className="text-gray-400">${selectedQuote.total.toLocaleString()}</p>
              </div>

              {selectedQuote.approval_status === 'rejected' ? (
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2">Rejection Reason</label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full p-3 bg-white/5 border border-white/10 rounded text-white"
                    rows={3}
                    placeholder="Why are you rejecting this proposal?"
                  />
                </div>
              ) : null}

              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">
                  Admin Notes {selectedQuote.approval_status !== 'rejected' && '(Optional)'}
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full p-3 bg-white/5 border border-white/10 rounded text-white"
                  rows={3}
                  placeholder={
                    selectedQuote.approval_status === 'rejected'
                      ? 'Additional notes for revision...'
                      : 'Any notes about pricing adjustments or special terms...'
                  }
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setSelectedQuote(null);
                    setAdminNotes('');
                    setRejectReason('');
                  }}
                  className="flex-1 px-4 py-2 bg-white/10 rounded hover:bg-white/20"
                  disabled={processing}
                >
                  Cancel
                </button>
                {selectedQuote.approval_status === 'rejected' ? (
                  <button
                    onClick={() => handleReject(selectedQuote.id)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-500"
                    disabled={processing || !rejectReason}
                  >
                    {processing ? 'Processing...' : 'Reject'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleApprove(selectedQuote.id)}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500"
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : 'Approve & Send'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
