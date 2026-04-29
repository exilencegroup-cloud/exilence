'use client';

import { useEffect, useState } from 'react';
import { db, Quote, Lead } from '../../lib/database';

interface QuoteWithLead extends Quote {
  leadName?: string;
  leadEmail?: string;
}

export default function QuotesPage() {
  const [quotes, setQuotes] = useState<QuoteWithLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchQuotes();
  }, [filter]);

  async function fetchQuotes() {
    try {
      setLoading(true);
      const data = await db.quotes.list(100);
      
      // Fetch lead info for each quote
      const quotesWithLeads = await Promise.all(
        data.map(async (quote) => {
          const lead = await db.leads.getById(quote.lead_id);
          return {
            ...quote,
            leadName: lead?.name || 'Unknown',
            leadEmail: lead?.email || '',
          };
        })
      );
      
      setQuotes(quotesWithLeads);
    } catch (error) {
      console.error('Failed to fetch quotes:', error);
    } finally {
      setLoading(false);
    }
  }

  const statusColors: Record<string, string> = {
    draft: 'bg-gray-500/20 text-gray-400',
    sent: 'bg-blue-500/20 text-blue-400',
    viewed: 'bg-green-500/20 text-green-400',
    approved: 'bg-emerald-500/20 text-emerald-400',
    rejected: 'bg-red-500/20 text-red-400',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Quotes</h1>
          <p className="text-white/60 text-sm mt-1">
            Manage and track all generated quotes
          </p>
        </div>
        <button
          onClick={fetchQuotes}
          className="px-4 py-2 bg-white text-black text-sm rounded-lg hover:bg-white/90 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Quotes Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      ) : quotes.length === 0 ? (
        <div className="text-center py-16 text-white/60">
          No quotes found
        </div>
      ) : (
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Quote
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Lead
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium text-white/60 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {quotes.map((quote) => (
                <tr key={quote.id} className="hover:bg-white/5">
                  <td className="px-6 py-4">
                    <p className="text-white font-medium">{quote.title}</p>
                    {quote.description && (
                      <p className="text-white/60 text-sm">{quote.description.substring(0, 50)}...</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-white">{quote.leadName}</p>
                    <p className="text-white/60 text-sm">{quote.leadEmail}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-white font-medium">${quote.total.toLocaleString()}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[quote.status] || 'bg-gray-500/20 text-gray-400'}`}>
                      {quote.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-white/60 text-sm">
                    {new Date(quote.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <a
                      href={`/admin/quotes/${quote.id}`}
                      className="px-3 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded transition-colors"
                    >
                      Edit
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
