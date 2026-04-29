'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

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
  title: string;
  description?: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  status: 'draft' | 'sent' | 'viewed' | 'approved' | 'rejected' | 'expired';
  valid_until: string;
  viewed_at?: string;
  sent_at?: string;
  pdf_url?: string;
}

interface Lead {
  id: string;
  name: string;
  email: string;
  company?: string;
}

export default function QuoteViewPage() {
  const params = useParams();
  const quoteId = params.quoteId as string;

  const [quote, setQuote] = useState<Quote | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const [responded, setResponded] = useState(false);

  useEffect(() => {
    if (quoteId) {
      fetchQuote();
    }
  }, [quoteId]);

  async function fetchQuote() {
    try {
      setLoading(true);
      const res = await fetch(`/api/quotes/${quoteId}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error('Quote not found');
        throw new Error('Failed to load quote');
      }
      const data = await res.json();
      setQuote(data.quote);
      setLead(data.lead);

      // Mark as viewed
      if (data.quote.status === 'sent') {
        fetch(`/api/quotes/${quoteId}/view`, { method: 'POST' }).catch(console.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quote');
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept() {
    setProcessing(true);
    try {
      const res = await fetch(`/api/quotes/${quoteId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!res.ok) throw new Error('Failed to accept quote');

      setResponded(true);
      setShowAcceptModal(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to accept');
    } finally {
      setProcessing(false);
    }
  }

  async function handleReject() {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for declining');
      return;
    }

    setProcessing(true);
    try {
      const res = await fetch(`/api/quotes/${quoteId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: rejectionReason }),
      });

      if (!res.ok) throw new Error('Failed to decline quote');

      setResponded(true);
      setShowRejectModal(false);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to decline');
    } finally {
      setProcessing(false);
    }
  }

  const isExpired = quote ? new Date(quote.valid_until) < new Date() : false;
  const canRespond = quote && quote.status === 'sent' && !isExpired && !responded;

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
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!quote) return null;

  if (responded || quote.status === 'approved') {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold mb-4">Proposal Accepted!</h1>
          <p className="text-gray-400 mb-8">
            Thank you for accepting our proposal. We will be in touch shortly to kick off your project.
          </p>
          <div className="bg-white/5 rounded-lg p-6 mb-8">
            <p className="text-sm text-gray-500 mb-2">Project Value</p>
            <p className="text-3xl font-bold">${quote.total.toLocaleString()}</p>
          </div>
          <p className="text-gray-400">
            Questions? Email us at{' '}
            <a href="mailto:exilencegroup@gmail.com" className="text-white underline">
              exilencegroup@gmail.com
            </a>
          </p>
        </div>
      </div>
    );
  }

  if (quote.status === 'rejected') {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Proposal Declined</h1>
          <p className="text-gray-400 mb-8">
            Thank you for considering us. We appreciate your time and wish you the best.
          </p>
          <p className="text-gray-400">
            If circumstances change, feel free to reach out at{' '}
            <a href="mailto:exilencegroup@gmail.com" className="text-white underline">
              exilencegroup@gmail.com
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-2">EXILENCE</h1>
          <p className="text-gray-400">AI-First Development Company</p>
        </div>

        {/* Quote Card */}
        <div className="bg-white/5 border border-white/10 rounded-lg overflow-hidden">
          {/* Quote Header */}
          <div className="p-8 border-b border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">PROPOSAL FOR</p>
                <h2 className="text-2xl font-bold">{lead?.name}</h2>
                {lead?.company && <p className="text-gray-400">{lead.company}</p>}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500 mb-1">VALID UNTIL</p>
                <p className={isExpired ? 'text-red-400' : ''}>
                  {new Date(quote.valid_until).toLocaleDateString()}
                </p>
                {isExpired && <p className="text-red-400 text-sm">Expired</p>}
              </div>
            </div>
          </div>

          {/* Quote Details */}
          <div className="p-8">
            <h3 className="text-xl font-semibold mb-4">{quote.title}</h3>
            {quote.description && (
              <p className="text-gray-400 mb-8">{quote.description}</p>
            )}

            {/* Line Items */}
            <div className="space-y-4 mb-8">
              <div className="flex items-center text-sm text-gray-500 pb-2 border-b border-white/10">
                <span className="flex-1">Item</span>
                <span className="w-20 text-center">Qty</span>
                <span className="w-32 text-right">Unit Price</span>
                <span className="w-32 text-right">Total</span>
              </div>
              {quote.items.map((item, idx) => (
                <div key={idx} className="flex items-center py-2">
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">{item.description}</p>
                  </div>
                  <span className="w-20 text-center">{item.quantity}</span>
                  <span className="w-32 text-right">${item.unit_price.toLocaleString()}</span>
                  <span className="w-32 text-right">${item.total.toLocaleString()}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="border-t border-white/10 pt-6 space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Subtotal</span>
                <span>${quote.subtotal.toLocaleString()}</span>
              </div>
              {quote.discount > 0 && (
                <div className="flex justify-between text-green-400">
                  <span>Discount</span>
                  <span>-${quote.discount.toLocaleString()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-400">Tax</span>
                <span>${quote.tax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xl font-bold pt-4 border-t border-white/10">
                <span>Total</span>
                <span>${quote.total.toLocaleString()}</span>
              </div>
            </div>

            {quote.notes && (
              <div className="mt-8 p-4 bg-white/5 rounded">
                <p className="text-sm text-gray-500 mb-2">Notes</p>
                <p className="text-sm">{quote.notes}</p>
              </div>
            )}
          </div>

          {/* Actions */}
          {canRespond && (
            <div className="p-8 border-t border-white/10">
              <div className="flex gap-4">
                <button
                  onClick={() => setShowAcceptModal(true)}
                  className="flex-1 px-6 py-4 bg-white text-black font-semibold rounded hover:bg-gray-200 transition-colors"
                >
                  Accept Proposal
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="flex-1 px-6 py-4 bg-white/10 text-white font-semibold rounded hover:bg-white/20 transition-colors"
                >
                  Decline
                </button>
              </div>
              <p className="text-center text-sm text-gray-500 mt-4">
                By accepting, you agree to our standard terms and conditions
              </p>
            </div>
          )}

          {isExpired && (
            <div className="p-8 border-t border-white/10 text-center">
              <p className="text-red-400 mb-2">This proposal has expired</p>
              <p className="text-gray-400 text-sm">
                Contact us at{' '}
                <a href="mailto:exilencegroup@gmail.com" className="text-white underline">
                  exilencegroup@gmail.com
                </a>{' '}
                to request a new proposal
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-gray-500 text-sm">
          <p>Questions? Contact us at exilencegroup@gmail.com</p>
          <p className="mt-2">© 2026 Exilence. All rights reserved.</p>
        </div>
      </div>

      {/* Accept Modal */}
      {showAcceptModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Accept Proposal?</h3>
            <p className="text-gray-400 mb-6">
              You are accepting a proposal for ${quote.total.toLocaleString()}. We will contact you
              to finalize the contract and begin work.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAcceptModal(false)}
                className="flex-1 px-4 py-2 bg-white/10 rounded hover:bg-white/20"
                disabled={processing}
              >
                Cancel
              </button>
              <button
                onClick={handleAccept}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500"
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Yes, Accept'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Decline Proposal?</h3>
            <p className="text-gray-400 mb-4">
              We would appreciate your feedback on why this proposal doesn't meet your needs.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-3 bg-white/5 border border-white/10 rounded text-white mb-4"
              rows={3}
              placeholder="Reason for declining (optional)"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 px-4 py-2 bg-white/10 rounded hover:bg-white/20"
                disabled={processing}
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-500"
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Decline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
