"use client";

import { useEffect, useState } from "react";
import type { EmailSequence } from "../../lib/database";

export default function SequencesPage() {
  const [sequences, setSequences] = useState<EmailSequence[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    fetchSequences();
  }, []);

  async function fetchSequences() {
    try {
      setLoading(true);
      const res = await fetch("/api/sequences");
      const data = await res.json();
      setSequences(data.sequences || []);
    } catch (error) {
      console.error("Failed to fetch sequences:", error);
    } finally {
      setLoading(false);
    }
  }

  const toggleExpand = (id: string) => {
    setExpanded(expanded === id ? null : id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-white">Email Sequences</h1>
          <p className="text-white/60 text-sm mt-1">
            Manage automated email sequences
          </p>
        </div>
        <button
          onClick={fetchSequences}
          className="px-4 py-2 bg-white text-black text-sm rounded-lg hover:bg-white/90 transition-colors"
        >
          Refresh
        </button>
      </div>

      {/* Sequences List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      ) : sequences.length === 0 ? (
        <div className="text-center py-16 text-white/60">
          No sequences found. Run the database migrations to seed default sequences.
        </div>
      ) : (
        <div className="space-y-4">
          {sequences.map((sequence) => (
            <div
              key={sequence.id}
              className="bg-white/5 rounded-xl border border-white/10 overflow-hidden"
            >
              <div
                className="p-6 flex items-center justify-between cursor-pointer hover:bg-white/5"
                onClick={() => toggleExpand(sequence.id)}
              >
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-medium text-white">{sequence.name}</h3>
                    {sequence.is_active ? (
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full">
                        Active
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 bg-gray-500/20 text-gray-400 text-xs rounded-full">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-white/60 text-sm mt-1">{sequence.description}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-white/40">
                    <span>Score: {sequence.trigger_score_min}-{sequence.trigger_score_max}</span>
                    <span>{sequence.emails?.length || 0} emails</span>
                    <span>Delay: {sequence.days_after_capture} days after capture</span>
                  </div>
                </div>
                <div className="text-white/40">
                  {expanded === sequence.id ? "−" : "+"}
                </div>
              </div>

              {expanded === sequence.id && sequence.emails && (
                <div className="border-t border-white/10 px-6 py-4">
                  <h4 className="text-sm font-medium text-white mb-4">Email Steps</h4>
                  <div className="space-y-4">
                    {sequence.emails.map((email: any, index: number) => (
                      <div
                        key={index}
                        className="bg-white/5 rounded-lg p-4 border border-white/5"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-xs text-white/60">
                            {index + 1}
                          </span>
                          <span className="text-xs text-white/40">
                            Delay: {email.delay} hours
                          </span>
                          {email.cta?.type !== "none" && (
                            <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded">
                              CTA: {email.cta.text}
                            </span>
                          )}
                        </div>
                        <p className="text-white font-medium text-sm mb-2">{email.subject}</p>
                        <div className="bg-black/30 rounded p-3 text-xs text-white/60 max-h-32 overflow-y-auto whitespace-pre-wrap">
                          {email.template}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
        <h3 className="text-white font-medium mb-2">How Email Sequences Work</h3>
        <ul className="text-sm text-white/60 space-y-2 list-disc list-inside">
          <li>Leads are automatically assigned to sequences based on their score</li>
          <li>High-value leads (8-10): Intensive 14-day sequence</li>
          <li>Medium-value leads (5-7): Standard 21-day sequence</li>
          <li>Low-value leads (1-4): Light 30-day sequence</li>
          <li>Emails are personalized using lead data and AI</li>
          <li>Status updates automatically based on email engagement</li>
        </ul>
      </div>
    </div>
  );
}
