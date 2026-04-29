'use client';

import { useState } from 'react';

export default function EmailPreviewPage() {
  const [selectedType, setSelectedType] = useState<'cold' | 'followup' | 'reply'>('cold');
  const [emails, setEmails] = useState<{
    cold: string | null;
    followup: string | null;
    reply: string | null;
  }>({
    cold: null,
    followup: null,
    reply: null,
  });

  const fetchEmail = async (type: 'cold' | 'followup' | 'reply') => {
    try {
      const response = await fetch('/api/email/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
      const data = await response.json();
      setEmails(prev => ({ ...prev, [type]: data.html }));
    } catch (error) {
      console.error('Error fetching email:', error);
    }
  };

  const loadAllEmails = async () => {
    await Promise.all([
      fetchEmail('cold'),
      fetchEmail('followup'),
      fetchEmail('reply'),
    ]);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Email Template Preview</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex gap-4 mb-6">
            <button
              onClick={() => setSelectedType('cold')}
              className={`px-4 py-2 rounded-lg ${
                selectedType === 'cold' ? 'bg-black text-white' : 'bg-gray-200'
              }`}
            >
              Cold Email
            </button>
            <button
              onClick={() => setSelectedType('followup')}
              className={`px-4 py-2 rounded-lg ${
                selectedType === 'followup' ? 'bg-black text-white' : 'bg-gray-200'
              }`}
            >
              Follow-up Email
            </button>
            <button
              onClick={() => setSelectedType('reply')}
              className={`px-4 py-2 rounded-lg ${
                selectedType === 'reply' ? 'bg-black text-white' : 'bg-gray-200'
              }`}
            >
              Reply Email
            </button>
            <button
              onClick={loadAllEmails}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              Load All Emails
            </button>
          </div>

          <div className="mb-4">
            <button
              onClick={() => fetchEmail(selectedType)}
              className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
            >
              Generate {selectedType} Email
            </button>
          </div>

          {emails[selectedType] ? (
            <div className="border rounded-lg overflow-hidden">
              <div className="bg-gray-50 p-4 border-b">
                <p className="text-sm text-gray-600">
                  This is how the email will appear in an inbox
                </p>
              </div>
              <div 
                className="bg-white"
                dangerouslySetInnerHTML={{ __html: emails[selectedType]! }}
              />
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              Click "Generate {selectedType} Email" to see the preview
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-bold mb-4">Current Branding</h2>
          <div className="space-y-2 text-sm">
            <p><strong>Header/Footer:</strong> Dark (#0B0B0C)</p>
            <p><strong>Text:</strong> Light Gray (#A1A1AA)</p>
            <p><strong>Button:</strong> White with dark text, hover to gray</p>
            <p><strong>Logo:</strong> Image from /logo.png</p>
            <p><strong>Signature:</strong> "The Exilence Team - Engineering growth machines"</p>
            <p><strong>CTA Text:</strong> "Start a Project" (cold), "Schedule Follow-up" (followup/reply)</p>
            <p><strong>Font:</strong> System fonts (clean, professional)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
