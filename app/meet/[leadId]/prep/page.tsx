'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';

export default function MeetingPrepPage() {
  const params = useParams();
  const router = useRouter();
  const leadId = params.leadId as string;

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
  }, [leadId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Meeting Preparation</h1>
          <p className="text-gray-600">Lead ID: {leadId}</p>
        </div>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold text-yellow-800 mb-4">Database System Removed</h2>
          <p className="text-yellow-700">
            The meeting preparation system has been temporarily disabled as part of system cleanup.
            Please contact your administrator for assistance with meeting preparation.
          </p>
          <button
            onClick={() => router.back()}
            className="mt-4 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
          >
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}