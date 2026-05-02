'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Sparkles, 
  Loader2,
  CheckCircle,
  AlertCircle,
  Globe,
  Target,
  TrendingUp
} from 'lucide-react';

interface FormData {
  topic: string;
  intent: 'transactional' | 'informational' | 'commercial' | 'navigational';
  targetAudience: string;
  geoTarget: string[];
  difficulty: 'low' | 'medium' | 'high';
  autoPublish: boolean;
}

export default function NewCaseStudyPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [generatedSlug, setGeneratedSlug] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<FormData>({
    topic: '',
    intent: 'commercial',
    targetAudience: 'Business owners and decision makers looking for AI solutions',
    geoTarget: ['USA', 'UK'],
    difficulty: 'medium',
    autoPublish: false,
  });

  const geoOptions = [
    'USA', 'UK', 'Canada', 'Australia', 'Germany', 
    'France', 'UAE', 'India', 'Singapore', 'Global'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai-growth/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Failed to generate case study');
      }

      setGeneratedSlug(data.data.slug);
      setSuccess(true);

      // If auto-publish is enabled, publish immediately
      if (formData.autoPublish) {
        await fetch('/api/ai-growth/publish', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: data.data.slug }),
        });
      }

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/admin/ai-growth/case-studies');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGeoToggle = (geo: string) => {
    setFormData(prev => ({
      ...prev,
      geoTarget: prev.geoTarget.includes(geo)
        ? prev.geoTarget.filter(g => g !== geo)
        : [...prev.geoTarget, geo]
    }));
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Case Study Generated!</h2>
          <p className="text-gray-400 mb-6">
            Your case study is being created. {formData.autoPublish && 'It will be published automatically.'}
          </p>
          {generatedSlug && (
            <div className="bg-[#1a1a1a] rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-500 mb-1">Slug</p>
              <p className="text-white font-mono">{generatedSlug}</p>
            </div>
          )}
          <Link
            href="/admin/ai-growth/case-studies"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors"
          >
            View Case Studies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/admin/ai-growth/case-studies"
          className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Case Studies
        </Link>
        <h1 className="text-2xl font-bold text-white">Generate New Case Study</h1>
        <p className="text-gray-400 mt-1">AI will create an SEO-optimized case study based on your inputs</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Topic */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <label className="block text-sm font-medium text-white mb-2">
            Topic / Title
          </label>
          <p className="text-sm text-gray-500 mb-3">
            Enter a specific topic or headline for the case study
          </p>
          <input
            type="text"
            value={formData.topic}
            onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            placeholder="e.g., AI Sales Agent Implementation for Enterprise SaaS"
            required
            className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#40e0d0]"
          />
        </div>

        {/* Intent & Difficulty */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-4 h-4 text-[#40e0d0]" />
              <label className="block text-sm font-medium text-white">
                Search Intent
              </label>
            </div>
            <p className="text-sm text-gray-500 mb-3">
              What is the user trying to achieve?
            </p>
            <select
              value={formData.intent}
              onChange={(e) => setFormData({ ...formData, intent: e.target.value as any })}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            >
              <option value="commercial">Commercial (comparing solutions)</option>
              <option value="transactional">Transactional (ready to buy)</option>
              <option value="informational">Informational (learning)</option>
              <option value="navigational">Navigational (finding brand)</option>
            </select>
          </div>

          <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-[#40e0d0]" />
              <label className="block text-sm font-medium text-white">
                Competition Level
              </label>
            </div>
            <p className="text-sm text-gray-500 mb-3">
              How competitive is this topic?
            </p>
            <select
              value={formData.difficulty}
              onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            >
              <option value="low">Low - Easy to rank</option>
              <option value="medium">Medium - Moderate competition</option>
              <option value="high">High - Very competitive</option>
            </select>
          </div>
        </div>

        {/* Target Audience */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <label className="block text-sm font-medium text-white mb-2">
            Target Audience
          </label>
          <p className="text-sm text-gray-500 mb-3">
            Describe who this case study is for
          </p>
          <textarea
            value={formData.targetAudience}
            onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#40e0d0]"
          />
        </div>

        {/* Geo Target */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-[#40e0d0]" />
            <label className="block text-sm font-medium text-white">
              Target Regions
            </label>
          </div>
          <p className="text-sm text-gray-500 mb-3">
            Select geographic regions to target
          </p>
          <div className="flex flex-wrap gap-2">
            {geoOptions.map((geo) => (
              <button
                key={geo}
                type="button"
                onClick={() => handleGeoToggle(geo)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  formData.geoTarget.includes(geo)
                    ? 'bg-[#40e0d0] text-[#0a0a0a]'
                    : 'bg-[#0a0a0a] border border-[#2a2a2a] text-gray-400 hover:text-white'
                }`}
              >
                {geo}
              </button>
            ))}
          </div>
        </div>

        {/* Auto Publish */}
        <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6">
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Auto-Publish After Generation
              </label>
              <p className="text-sm text-gray-500">
                Immediately publish the case study without review (if validation passes)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, autoPublish: !formData.autoPublish })}
              className={`relative w-14 h-7 rounded-full transition-colors ${
                formData.autoPublish ? 'bg-[#40e0d0]' : 'bg-[#2a2a2a]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  formData.autoPublish ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/admin/ai-growth/case-studies"
            className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={loading || !formData.topic}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Case Study
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
