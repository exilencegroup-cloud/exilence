'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db, Lead, Meeting, Quote } from '@/app/lib/database';

export default function LeadDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.leadId as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeadData();
  }, [leadId]);

  async function loadLeadData() {
    try {
      setLoading(true);
      const leadData = await db.leads.getById(leadId);
      if (leadData) {
        setLead(leadData);
        const meetingsData = await db.meetings.getByLead(leadId);
        setMeetings(meetingsData);
        const quotesData = await db.quotes.getByLead(leadId);
        setQuotes(quotesData);
      }
    } catch (error) {
      console.error('Failed to load lead data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function updateLeadStatus(status: string) {
    try {
      await db.leads.updateStatus(leadId, status as any);
      await loadLeadData();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  }

  async function scheduleMeeting() {
    const date = prompt('Enter meeting date (YYYY-MM-DD HH:MM):');
    if (date) {
      try {
        const { scheduleMeeting } = await import('@/app/lib/meetingService');
        await scheduleMeeting(leadId, 'strategy_call', new Date(date));
        await loadLeadData();
        alert('Meeting scheduled successfully!');
      } catch (error) {
        console.error('Failed to schedule meeting:', error);
        alert('Failed to schedule meeting');
      }
    }
  }

  async function generateQuote() {
    try {
      const { generateQuote } = await import('@/app/lib/quoteService');
      await generateQuote(leadId);
      await loadLeadData();
      alert('Quote generated successfully!');
    } catch (error) {
      console.error('Failed to generate quote:', error);
      alert('Failed to generate quote');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="text-center py-16 text-white/60">
        Lead not found
      </div>
    );
  }

  const statusColors: Record<string, string> = {
    new: 'bg-gray-500/20 text-gray-400',
    nurturing: 'bg-blue-500/20 text-blue-400',
    engaged: 'bg-green-500/20 text-green-400',
    meeting_booked: 'bg-purple-500/20 text-purple-400',
    meeting_complete: 'bg-indigo-500/20 text-indigo-400',
    quote_sent: 'bg-orange-500/20 text-orange-400',
    quote_reviewed: 'bg-yellow-500/20 text-yellow-400',
    contract_sent: 'bg-pink-500/20 text-pink-400',
    signed: 'bg-emerald-500/20 text-emerald-400',
    customer: 'bg-emerald-500/20 text-emerald-400',
    lost: 'bg-red-500/20 text-red-400',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => router.back()}
            className="text-white/60 hover:text-white text-sm mb-2"
          >
            ← Back to Leads
          </button>
          <h1 className="text-2xl font-semibold text-white">{lead.name}</h1>
          <p className="text-white/60 text-sm">{lead.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={lead.status}
            onChange={(e) => updateLeadStatus(e.target.value)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border-0 ${statusColors[lead.status]}`}
          >
            <option value="new">New</option>
            <option value="nurturing">Nurturing</option>
            <option value="engaged">Engaged</option>
            <option value="meeting_booked">Meeting Booked</option>
            <option value="meeting_complete">Meeting Complete</option>
            <option value="quote_sent">Quote Sent</option>
            <option value="quote_reviewed">Quote Reviewed</option>
            <option value="contract_sent">Contract Sent</option>
            <option value="signed">Signed</option>
            <option value="customer">Customer</option>
            <option value="lost">Lost</option>
          </select>
        </div>
      </div>

      {/* Lead Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Lead Information</h2>
          <div className="space-y-3">
            <div>
              <span className="text-white/60 text-sm">Email</span>
              <p className="text-white">{lead.email}</p>
            </div>
            {lead.phone_number && (
              <div>
                <span className="text-white/60 text-sm">Phone</span>
                <p className="text-white">{lead.phone_number}</p>
              </div>
            )}
            {lead.company && (
              <div>
                <span className="text-white/60 text-sm">Company</span>
                <p className="text-white">{lead.company}</p>
              </div>
            )}
            {lead.industry && (
              <div>
                <span className="text-white/60 text-sm">Industry</span>
                <p className="text-white">{lead.industry}</p>
              </div>
            )}
            {lead.country && (
              <div>
                <span className="text-white/60 text-sm">Country</span>
                <p className="text-white">{lead.country}</p>
              </div>
            )}
            {lead.revenue && (
              <div>
                <span className="text-white/60 text-sm">Revenue</span>
                <p className="text-white">{lead.revenue}</p>
              </div>
            )}
            <div>
              <span className="text-white/60 text-sm">Score</span>
              <p className={`text-sm font-medium ${
                lead.score >= 8 ? "text-green-400" :
                lead.score >= 5 ? "text-yellow-400" :
                "text-gray-400"
              }`}>
                {lead.score}/10
              </p>
            </div>
            <div>
              <span className="text-white/60 text-sm">Created</span>
              <p className="text-white">{new Date(lead.created_at).toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Actions</h2>
          <div className="space-y-3">
            <button
              onClick={scheduleMeeting}
              className="w-full px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Schedule Meeting
            </button>
            <button
              onClick={generateQuote}
              className="w-full px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              Generate Quote
            </button>
            <a
              href={`/meet/${leadId}/prep`}
              className="block w-full px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors text-center"
            >
              Meeting Prep
            </a>
          </div>
        </div>
      </div>

      {/* Strategy & Problem */}
      {(lead.strategy || lead.main_problem) && (
        <div className="bg-white/5 rounded-xl border border-white/10 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Strategy & Problem</h2>
          {lead.main_problem && (
            <div className="mb-4">
              <span className="text-white/60 text-sm">Main Problem</span>
              <p className="text-white">{lead.main_problem}</p>
            </div>
          )}
          {lead.strategy && (
            <div>
              <span className="text-white/60 text-sm">Strategy Summary</span>
              <p className="text-white text-sm">{lead.strategy.business_summary}</p>
            </div>
          )}
        </div>
      )}

      {/* Meetings */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Meetings ({meetings.length})</h2>
        {meetings.length === 0 ? (
          <p className="text-white/60">No meetings yet</p>
        ) : (
          <div className="space-y-3">
            {meetings.map((meeting) => (
              <div key={meeting.id} className="bg-white/5 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-medium">{meeting.type}</p>
                    <p className="text-white/60 text-sm">
                      {new Date(meeting.scheduled_at).toLocaleString()}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    meeting.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                    meeting.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {meeting.status}
                  </span>
                </div>
                {meeting.ai_notes && (
                  <div className="mt-2 text-white/60 text-sm">
                    {meeting.ai_notes.substring(0, 200)}...
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quotes */}
      <div className="bg-white/5 rounded-xl border border-white/10 p-6">
        <h2 className="text-lg font-semibold text-white mb-4">Quotes ({quotes.length})</h2>
        {quotes.length === 0 ? (
          <p className="text-white/60">No quotes yet</p>
        ) : (
          <div className="space-y-3">
            {quotes.map((quote) => (
              <div key={quote.id} className="bg-white/5 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white font-medium">{quote.title}</p>
                    <p className="text-white/60 text-sm">${quote.total.toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      quote.status === 'approved' ? 'bg-green-500/20 text-green-400' :
                      quote.status === 'sent' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      {quote.status}
                    </span>
                    <a
                      href={`/admin/quotes/${quote.id}`}
                      className="px-3 py-1 text-xs bg-white/10 hover:bg-white/20 text-white rounded transition-colors"
                    >
                      Edit
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
