// Lead status automation module for compatibility
import { db, type LeadStatus } from './database';
export interface LeadStatusRule {
  id: string;
  name: string;
  condition: string;
  action: string;
  enabled: boolean;
}

export interface AutomationLog {
  id: string;
  ruleId: string;
  leadId: string;
  action: string;
  result: 'success' | 'failed';
  timestamp: Date;
  error?: string;
}

const rules: LeadStatusRule[] = [];
const logs: AutomationLog[] = [];

const leadAutomationMethods = {
  // Get all automation rules
  getRules: async (): Promise<LeadStatusRule[]> => {
    return rules;
  },

  // Add a new automation rule
  addRule: async (rule: Omit<LeadStatusRule, 'id'>): Promise<LeadStatusRule> => {
    const newRule: LeadStatusRule = {
      id: Math.random().toString(36),
      ...rule
    };
    rules.push(newRule);
    return newRule;
  },

  // Update a rule
  updateRule: async (id: string, updates: Partial<LeadStatusRule>): Promise<LeadStatusRule | null> => {
    const ruleIndex = rules.findIndex(r => r.id === id);
    if (ruleIndex === -1) return null;
    
    rules[ruleIndex] = { ...rules[ruleIndex], ...updates };
    return rules[ruleIndex];
  },

  // Delete a rule
  deleteRule: async (id: string): Promise<boolean> => {
    const ruleIndex = rules.findIndex(r => r.id === id);
    if (ruleIndex === -1) return false;
    
    rules.splice(ruleIndex, 1);
    return true;
  },

  // Process lead automation
  processLead: async (leadId: string): Promise<AutomationLog[]> => {
    const newLogs: AutomationLog[] = [];
    
    // Mock processing
    const log: AutomationLog = {
      id: Math.random().toString(36),
      ruleId: 'mock-rule',
      leadId,
      action: 'status_update',
      result: 'success',
      timestamp: new Date()
    };
    
    logs.push(log);
    newLogs.push(log);
    
    return newLogs;
  },

  // Get automation logs
  getLogs: async (limit: number = 50): Promise<AutomationLog[]> => {
    return logs.slice(-limit);
  },

  // Get automation status
  getStatus: async (): Promise<{ enabled: boolean; rulesCount: number; lastRun?: Date }> => {
    return {
      enabled: true,
      rulesCount: rules.length,
      lastRun: logs.length > 0 ? logs[logs.length - 1].timestamp : undefined
    };
  }
};

// Export lead automation methods and additional functions for compatibility
export const leadAutomation = leadAutomationMethods;

// Additional exports for API compatibility
export async function getStatusSummary() {
  const leads = await db.leads.list({ limit: 10000 });
  const byStatus = leads.reduce<Record<string, number>>((acc, lead) => {
    acc[lead.status] = (acc[lead.status] || 0) + 1;
    return acc;
  }, {});

  return {
    enabled: true,
    total: leads.length,
    byStatus,
    new: byStatus.new || 0,
    nurturing: byStatus.nurturing || 0,
    engaged: byStatus.engaged || 0,
    meetingBooked: byStatus.meeting_booked || 0,
    quoteSent: byStatus.quote_sent || 0,
    customers: (byStatus.customer || 0) + (byStatus.signed || 0),
    lost: byStatus.lost || 0,
  };
}

export async function getStuckLeads(status?: string, hours: number = 24) {
  if (!status) return [];

  const cutoff = Date.now() - hours * 60 * 60 * 1000;
  const leads = await db.leads.list({
    status: status as LeadStatus,
    limit: 1000,
    orderBy: 'updated_at',
    orderDirection: 'asc',
  });

  return leads.filter((lead) => {
    const updatedAt = new Date(lead.updated_at || lead.created_at).getTime();
    return Number.isFinite(updatedAt) && updatedAt < cutoff;
  });
}

export async function transitionLeadStatus(leadId: string, trigger: string, toStatus?: string) {
  const lead = await db.leads.getById(leadId);
  if (!lead) return false;

  const triggerMap: Record<string, LeadStatus> = {
    lead_created: 'new',
    email_sent: 'nurturing',
    email_opened: 'engaged',
    email_clicked: 'engaged',
    reply_received: 'engaged',
    meeting_booked: 'meeting_booked',
    meeting_completed: 'meeting_complete',
    quote_generated: 'quote_sent',
    quote_sent: 'quote_sent',
    quote_viewed: 'quote_reviewed',
    quote_accepted: 'contract_sent',
    contract_sent: 'contract_sent',
    contract_signed: 'customer',
    closed_won: 'customer',
    closed_lost: 'lost',
  };

  const nextStatus = (toStatus || triggerMap[trigger]) as LeadStatus | undefined;
  if (!nextStatus || lead.status === nextStatus) return false;

  await db.leads.updateStatus(leadId, nextStatus);
  await db.activityLog.logLeadEvent(leadId, 'status_transition', {
    trigger,
    from: lead.status,
    to: nextStatus,
  });

  return true;
}

export async function processAllLeadStatuses() {
  const leads = await db.leads.list({ limit: 10000 });
  let updated = 0;

  for (const lead of leads) {
    if (await processLeadStatus(lead.id)) updated += 1;
  }

  return { processed: leads.length, updated };
}

export async function processLeadStatus(leadId: string) {
  const lead = await db.leads.getById(leadId);
  if (!lead) return false;

  const [meetings, quotes, contracts] = await Promise.all([
    db.meetings.getByLead(leadId),
    db.quotes.getByLead(leadId),
    db.contracts.getByLeadId(leadId),
  ]);

  const latestMeeting = meetings[0];
  const latestQuote = quotes[0];
  const latestContract = contracts[0];

  let nextStatus: LeadStatus | undefined;

  if (latestContract?.status === 'signed') {
    nextStatus = 'customer';
  } else if (latestContract && ['sent', 'pending'].includes(latestContract.status)) {
    nextStatus = 'contract_sent';
  } else if (latestQuote?.status === 'viewed') {
    nextStatus = 'quote_reviewed';
  } else if (latestQuote && ['sent', 'approved'].includes(latestQuote.status)) {
    nextStatus = 'quote_sent';
  } else if (latestMeeting?.status === 'completed') {
    nextStatus = 'meeting_complete';
  } else if (latestMeeting?.status === 'scheduled') {
    nextStatus = 'meeting_booked';
  } else if (lead.last_email_sent_at && ['new', 'contacted'].includes(lead.status)) {
    nextStatus = 'nurturing';
  } else if (lead.score >= 8 && ['new', 'nurturing'].includes(lead.status)) {
    nextStatus = 'engaged';
  }

  if (!nextStatus || nextStatus === lead.status) return false;
  await transitionLeadStatus(leadId, 'status_processor', nextStatus);
  return true;
}
