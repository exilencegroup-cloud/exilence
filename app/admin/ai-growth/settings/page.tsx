'use client';

import { useState } from 'react';
import { 
  Settings, 
  Bell, 
  Shield, 
  Globe, 
  Zap,
  CheckCircle,
  AlertCircle,
  Save
} from 'lucide-react';

interface SettingsState {
  // Publishing
  autoPublishThreshold: number;
  publishingSchedule: 'immediate' | 'scheduled';
  publishTime: string;
  requireApproval: boolean;
  
  // Distribution
  autoDistribute: boolean;
  linkedInEnabled: boolean;
  twitterEnabled: boolean;
  newsletterEnabled: boolean;
  slackEnabled: boolean;
  
  // Topic Research
  researchFrequency: 'daily' | 'weekly' | 'manual';
  minOpportunityScore: number;
  maxTopicsPerBatch: number;
  
  // Notifications
  emailAlerts: boolean;
  slackWebhook: string;
  notifyOnPublish: boolean;
  notifyOnError: boolean;
}

export default function SettingsPage() {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  
  const [settings, setSettings] = useState<SettingsState>({
    autoPublishThreshold: 7.5,
    publishingSchedule: 'scheduled',
    publishTime: '09:00',
    requireApproval: true,
    
    autoDistribute: true,
    linkedInEnabled: true,
    twitterEnabled: true,
    newsletterEnabled: false,
    slackEnabled: true,
    
    researchFrequency: 'weekly',
    minOpportunityScore: 6.0,
    maxTopicsPerBatch: 10,
    
    emailAlerts: true,
    slackWebhook: '',
    notifyOnPublish: true,
    notifyOnError: true,
  });

  const handleSave = async () => {
    setSaving(true);
    // In production, this would save to database
    await new Promise(r => setTimeout(r, 1000));
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Section = ({ 
    icon: Icon, 
    title, 
    description, 
    children 
  }: { 
    icon: any; 
    title: string; 
    description: string; 
    children: React.ReactNode 
  }) => (
    <div className="bg-[#1a1a1a] rounded-lg border border-[#2a2a2a] p-6 mb-6">
      <div className="flex items-start gap-4 mb-6">
        <div className="w-10 h-10 bg-[#40e0d0]/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-[#40e0d0]" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </div>
      {children}
    </div>
  );

  const Toggle = ({ 
    label, 
    description, 
    checked, 
    onChange 
  }: { 
    label: string; 
    description?: string; 
    checked: boolean; 
    onChange: (v: boolean) => void;
  }) => (
    <div className="flex items-center justify-between py-3 border-b border-[#2a2a2a] last:border-0">
      <div>
        <p className="text-white font-medium">{label}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-14 h-7 rounded-full transition-colors ${
          checked ? 'bg-[#40e0d0]' : 'bg-[#2a2a2a]'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-7' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Settings className="w-6 h-6 text-[#40e0d0]" />
          AI Growth Settings
        </h1>
        <p className="text-gray-400 mt-1">Configure automation rules and preferences</p>
      </div>

      {saved && (
        <div className="mb-6 p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <p className="text-green-400">Settings saved successfully</p>
        </div>
      )}

      {/* Publishing Settings */}
      <Section 
        icon={Zap} 
        title="Publishing Automation" 
        description="Control how and when case studies are published"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Auto-Publish Score Threshold
              </label>
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={settings.autoPublishThreshold}
                onChange={(e) => setSettings({ ...settings, autoPublishThreshold: parseFloat(e.target.value) })}
                className="w-full px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
              />
              <p className="text-xs text-gray-500 mt-1">
                Case studies with scores above this will auto-publish
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Publishing Schedule
              </label>
              <select
                value={settings.publishingSchedule}
                onChange={(e) => setSettings({ ...settings, publishingSchedule: e.target.value as any })}
                className="w-full px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
              >
                <option value="immediate">Immediate (as soon as ready)</option>
                <option value="scheduled">Scheduled (specific time)</option>
              </select>
            </div>
          </div>
          
          {settings.publishingSchedule === 'scheduled' && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Publish Time (UTC)
              </label>
              <input
                type="time"
                value={settings.publishTime}
                onChange={(e) => setSettings({ ...settings, publishTime: e.target.value })}
                className="w-full md:w-auto px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
              />
            </div>
          )}

          <Toggle
            label="Require Manual Approval"
            description="All case studies must be approved before publishing"
            checked={settings.requireApproval}
            onChange={(v) => setSettings({ ...settings, requireApproval: v })}
          />
        </div>
      </Section>

      {/* Distribution Settings */}
      <Section 
        icon={Globe} 
        title="Content Distribution" 
        description="Configure where content is shared after publishing"
      >
        <div className="space-y-2">
          <Toggle
            label="Auto-Distribute on Publish"
            description="Automatically share to all enabled channels"
            checked={settings.autoDistribute}
            onChange={(v) => setSettings({ ...settings, autoDistribute: v })}
          />
          <div className="pl-4 border-l-2 border-[#2a2a2a] ml-3 space-y-2">
            <Toggle
              label="LinkedIn"
              checked={settings.linkedInEnabled}
              onChange={(v) => setSettings({ ...settings, linkedInEnabled: v })}
            />
            <Toggle
              label="Twitter/X"
              checked={settings.twitterEnabled}
              onChange={(v) => setSettings({ ...settings, twitterEnabled: v })}
            />
            <Toggle
              label="Newsletter (Mailchimp/ConvertKit)"
              checked={settings.newsletterEnabled}
              onChange={(v) => setSettings({ ...settings, newsletterEnabled: v })}
            />
            <Toggle
              label="Slack Notifications"
              checked={settings.slackEnabled}
              onChange={(v) => setSettings({ ...settings, slackEnabled: v })}
            />
          </div>
        </div>
      </Section>

      {/* Topic Research Settings */}
      <Section 
        icon={Shield} 
        title="Topic Research" 
        description="Configure AI topic research automation"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Research Frequency
            </label>
            <select
              value={settings.researchFrequency}
              onChange={(e) => setSettings({ ...settings, researchFrequency: e.target.value as any })}
              className="w-full px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="manual">Manual Only</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Max Topics Per Batch
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={settings.maxTopicsPerBatch}
              onChange={(e) => setSettings({ ...settings, maxTopicsPerBatch: parseInt(e.target.value) })}
              className="w-full px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:outline-none focus:border-[#40e0d0]"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Minimum Opportunity Score
          </label>
          <input
            type="range"
            min="0"
            max="10"
            step="0.5"
            value={settings.minOpportunityScore}
            onChange={(e) => setSettings({ ...settings, minOpportunityScore: parseFloat(e.target.value) })}
            className="w-full accent-[#40e0d0]"
          />
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>0</span>
            <span className="text-[#40e0d0] font-medium">{settings.minOpportunityScore}</span>
            <span>10</span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Topics below this score will be filtered out
          </p>
        </div>
      </Section>

      {/* Notifications */}
      <Section 
        icon={Bell} 
        title="Notifications" 
        description="Configure alerts and notifications"
      >
        <div className="space-y-2">
          <Toggle
            label="Email Alerts"
            description="Receive email notifications for important events"
            checked={settings.emailAlerts}
            onChange={(v) => setSettings({ ...settings, emailAlerts: v })}
          />
          <Toggle
            label="Notify on Publish"
            checked={settings.notifyOnPublish}
            onChange={(v) => setSettings({ ...settings, notifyOnPublish: v })}
          />
          <Toggle
            label="Notify on Error"
            checked={settings.notifyOnError}
            onChange={(v) => setSettings({ ...settings, notifyOnError: v })}
          />
          <div className="pt-4">
            <label className="block text-sm font-medium text-white mb-2">
              Slack Webhook URL (Optional)
            </label>
            <input
              type="text"
              value={settings.slackWebhook}
              onChange={(e) => setSettings({ ...settings, slackWebhook: e.target.value })}
              placeholder="https://hooks.slack.com/services/..."
              className="w-full px-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#40e0d0]"
            />
          </div>
        </div>
      </Section>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-[#40e0d0] text-[#0a0a0a] rounded-lg font-medium hover:bg-[#40e0d0]/90 transition-colors disabled:opacity-50"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Settings
            </>
          )}
        </button>
      </div>

      {/* Info Note */}
      <div className="mt-8 p-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-[#40e0d0] flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-white font-medium mb-1">Production Configuration</p>
          <p className="text-sm text-gray-500">
            These settings are for demonstration. In production, save to your database and 
            sync with n8n workflow configuration. Environment variables control the actual 
            automation behavior.
          </p>
        </div>
      </div>
    </div>
  );
}
