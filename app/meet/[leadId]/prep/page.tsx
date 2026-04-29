'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db, Lead, Meeting } from '@/app/lib/database';

export default function MeetingPrepPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.leadId as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [talkingPoints, setTalkingPoints] = useState<string[]>([]);
  const [questions, setQuestions] = useState<string[]>([]);
  const [outcomes, setOutcomes] = useState<string[]>([]);
  const [customNotes, setCustomNotes] = useState('');

  useEffect(() => {
    loadData();
  }, [leadId]);

  async function loadData() {
    try {
      setLoading(true);
      const leadData = await db.leads.getById(leadId);
      if (leadData) {
        setLead(leadData);
        
        // Get the most recent meeting for this lead
        const meetings = await db.meetings.getByLead(leadId);
        if (meetings.length > 0) {
          const recentMeeting = meetings[0];
          setMeeting(recentMeeting);
          
          // Parse AI notes if available
          if (recentMeeting.ai_notes) {
            const notes = recentMeeting.ai_notes;
            
            // Extract talking points
            const talkingMatch = notes.match(/Talking Points[:\s]*([^]*?)(?=\n\n|\n##|$)/i);
            if (talkingMatch) {
              const points = talkingMatch[1]
                .split('\n')
                .filter((line: string) => line.trim())
                .map((line: string) => line.replace(/^[-•]\s*/, '').trim());
              setTalkingPoints(points);
            }
            
            // Extract questions
            const questionsMatch = notes.match(/Questions to Ask[:\s]*([^]*?)(?=\n\n|\n##|$)/i);
            if (questionsMatch) {
              const qs = questionsMatch[1]
                .split('\n')
                .filter((line: string) => line.trim())
                .map((line: string) => line.replace(/^[-•]\s*/, '').trim());
              setQuestions(qs);
            }
            
            // Extract expected outcomes
            const outcomesMatch = notes.match(/Expected Outcomes[:\s]*([^]*?)(?=\n\n|\n##|$)/i);
            if (outcomesMatch) {
              const outs = outcomesMatch[1]
                .split('\n')
                .filter((line: string) => line.trim())
                .map((line: string) => line.replace(/^[-•]\s*/, '').trim());
              setOutcomes(outs);
            }
          }
        }
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      
      // Reconstruct AI notes from editable sections
      const newNotes = `
## Talking Points
${talkingPoints.map(point => `- ${point}`).join('\n')}

## Questions to Ask
${questions.map(q => `- ${q}`).join('\n')}

## Expected Outcomes
${outcomes.map(outcome => `- ${outcome}`).join('\n')}

${customNotes ? `\n## Custom Notes\n${customNotes}` : ''}
      `.trim();

      // Update meeting with new prep notes
      if (meeting) {
        await db.meetings.update(meeting.id, {
          ai_notes: newNotes,
        });
      }
      
      alert('Meeting prep saved successfully!');
    } catch (error) {
      console.error('Failed to save meeting prep:', error);
      alert('Failed to save meeting prep');
    } finally {
      setSaving(false);
    }
  }

  async function handleStartMeeting() {
    try {
      await handleSave();
      router.push(`/meet/${leadId}`);
    } catch (error) {
      console.error('Failed to start meeting:', error);
    }
  }

  function addTalkingPoint() {
    setTalkingPoints([...talkingPoints, '']);
  }

  function updateTalkingPoint(index: number, value: string) {
    const updated = [...talkingPoints];
    updated[index] = value;
    setTalkingPoints(updated);
  }

  function removeTalkingPoint(index: number) {
    setTalkingPoints(talkingPoints.filter((_, i) => i !== index));
  }

  function addQuestion() {
    setQuestions([...questions, '']);
  }

  function updateQuestion(index: number, value: string) {
    const updated = [...questions];
    updated[index] = value;
    setQuestions(updated);
  }

  function removeQuestion(index: number) {
    setQuestions(questions.filter((_, i) => i !== index));
  }

  function addOutcome() {
    setOutcomes([...outcomes, '']);
  }

  function updateOutcome(index: number, value: string) {
    const updated = [...outcomes];
    updated[index] = value;
    setOutcomes(updated);
  }

  function removeOutcome(index: number) {
    setOutcomes(outcomes.filter((_, i) => i !== index));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!lead) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Lead not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.back()}
            className="mb-4 text-gray-600 hover:text-gray-800"
          >
            ← Back
          </button>
          <h1 className="text-3xl font-bold">Meeting Prep</h1>
          <p className="text-gray-600 mt-1">{lead.name} ({lead.company || 'No company'})</p>
          {meeting && (
            <p className="text-gray-500 mt-1">
              Scheduled: {new Date(meeting.scheduled_at).toLocaleString()} ({meeting.duration} min)
            </p>
          )}
        </div>

        {/* Lead Context */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Lead Context</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-gray-600">Industry:</span>
              <span className="ml-2 font-medium">{lead.industry || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-600">Revenue:</span>
              <span className="ml-2 font-medium">{lead.revenue || 'N/A'}</span>
            </div>
            <div>
              <span className="text-gray-600">Score:</span>
              <span className="ml-2 font-medium">{lead.score}/10</span>
            </div>
            <div>
              <span className="text-gray-600">Status:</span>
              <span className="ml-2 font-medium">{lead.status}</span>
            </div>
          </div>
          {lead.main_problem && (
            <div className="mt-4">
              <span className="text-gray-600">Main Problem:</span>
              <p className="mt-1 font-medium">{lead.main_problem}</p>
            </div>
          )}
          {lead.strategy && (
            <div className="mt-4">
              <span className="text-gray-600">Strategy Summary:</span>
              <p className="mt-1 text-sm">{lead.strategy.business_summary}</p>
            </div>
          )}
        </div>

        {/* Talking Points */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Talking Points</h2>
            <button
              onClick={addTalkingPoint}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              + Add Point
            </button>
          </div>
          
          {talkingPoints.map((point, index) => (
            <div key={index} className="mb-3 flex gap-2">
              <input
                type="text"
                value={point}
                onChange={(e) => updateTalkingPoint(index, e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Ask about their current tech stack"
              />
              <button
                onClick={() => removeTalkingPoint(index)}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          
          {talkingPoints.length === 0 && (
            <p className="text-gray-500 text-center py-4">No talking points added yet</p>
          )}
        </div>

        {/* Questions to Ask */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Questions to Ask</h2>
            <button
              onClick={addQuestion}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              + Add Question
            </button>
          </div>
          
          {questions.map((question, index) => (
            <div key={index} className="mb-3 flex gap-2">
              <input
                type="text"
                value={question}
                onChange={(e) => updateQuestion(index, e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="What is your current AI implementation status?"
              />
              <button
                onClick={() => removeQuestion(index)}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          
          {questions.length === 0 && (
            <p className="text-gray-500 text-center py-4">No questions added yet</p>
          )}
        </div>

        {/* Expected Outcomes */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Expected Outcomes</h2>
            <button
              onClick={addOutcome}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              + Add Outcome
            </button>
          </div>
          
          {outcomes.map((outcome, index) => (
            <div key={index} className="mb-3 flex gap-2">
              <input
                type="text"
                value={outcome}
                onChange={(e) => updateOutcome(index, e.target.value)}
                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Identify their main AI use case"
              />
              <button
                onClick={() => removeOutcome(index)}
                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Remove
              </button>
            </div>
          ))}
          
          {outcomes.length === 0 && (
            <p className="text-gray-500 text-center py-4">No outcomes added yet</p>
          )}
        </div>

        {/* Custom Notes */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Custom Notes</h2>
          <textarea
            value={customNotes}
            onChange={(e) => setCustomNotes(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Add any additional notes or reminders for the meeting..."
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-4">
          <button
            onClick={() => router.back()}
            className="px-6 py-3 border rounded-lg hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Prep'}
          </button>
          <button
            onClick={handleStartMeeting}
            disabled={saving}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
          >
            Start Meeting
          </button>
        </div>
      </div>
    </div>
  );
}
