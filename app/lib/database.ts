import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create Supabase client only if configured
let supabase: SupabaseClient;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
    },
  });
} else {
  // Create a mock client that logs warnings
  console.warn('Supabase not configured. Using fallback storage.');
  supabase = {} as SupabaseClient;
}

const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

// Lead types
export interface Lead {
  id: string;
  name: string;
  email: string;
  phone_number?: string;
  company?: string;
  industry?: string;
  country?: string;
  revenue?: string;
  status: LeadStatus;
  score: number;
  conversation: Message[];
  strategy?: Strategy;
  main_problem?: string;
  product_name?: string;
  product_type?: string;
  source?: string;
  email_sequence_id?: string;
  current_email_step: number;
  last_email_sent_at?: string;
  created_at: string;
  updated_at: string;
}

export type LeadStatus = 
  | 'new'
  | 'nurturing'
  | 'engaged'
  | 'meeting_booked'
  | 'meeting_complete'
  | 'quote_sent'
  | 'quote_reviewed'
  | 'contract_sent'
  | 'signed'
  | 'customer'
  | 'lost';

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface Strategy {
  business_summary: string;
  key_problems: string[];
  recommended_systems: string[];
  technical_approach: string[];
  expected_outcomes: string[];
  implementation_phases: string[];
  success_metrics: string[];
  timeline: string;
  estimated_investment: string;
}

// Email Sequence types
export interface EmailSequence {
  id: string;
  name: string;
  description?: string;
  trigger_score_min: number;
  trigger_score_max: number;
  trigger_industries: string[];
  days_after_capture: number;
  emails: EmailStep[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailStep {
  delay: number; // hours after previous email
  subject: string;
  template: string;
  personalization: {
    useStrategy: boolean;
    includeROI: boolean;
    includeCaseStudies: boolean;
  };
  cta: {
    text: string;
    link: string;
    type: 'book_call' | 'view_demo' | 'request_quote' | 'none';
  };
}

// Email Log types
export interface EmailLog {
  id: string;
  lead_id: string;
  sequence_id?: string;
  step_number: number;
  subject: string;
  body?: string;
  status: 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'failed';
  sent_at: string;
  opened_at?: string;
  clicked_at?: string;
  bounce_reason?: string;
  created_at: string;
}

// Meeting types
export interface Meeting {
  id: string;
  lead_id: string;
  type: 'strategy_call' | 'demo' | 'overview';
  scheduled_at: string;
  duration: number;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  meeting_link?: string;
  recording_url?: string;
  transcript?: string;
  ai_notes?: string;
  follow_up_actions?: string[];
  completed_at?: string;
  completed_by?: string;
  actual_duration?: number;
  notes?: string;
  outcome?: 'qualified' | 'follow_up' | 'not_interested' | 'needs_info';
  next_steps?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Quote types
export interface Quote {
  id: string;
  lead_id: string;
  meeting_id?: string;
  title: string;
  description?: string;
  items: QuoteItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  notes?: string;
  status: 'draft' | 'sent' | 'viewed' | 'approved' | 'rejected' | 'expired';
  approval_status: 'pending' | 'approved' | 'rejected' | 'revisions_needed';
  admin_notes?: string;
  valid_until: string;
  viewed_at?: string;
  view_count?: number;
  last_viewed_ip?: string;
  approved_at?: string;
  rejected_at?: string;
  rejection_reason?: string;
  sent_at?: string;
  pdf_url?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface QuoteItem {
  name: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

// Contract types
export interface Contract {
  id: string;
  lead_id: string;
  quote_id?: string;
  status: 'draft' | 'pending' | 'viewed' | 'signed' | 'declined' | 'expired';
  envelope_id?: string;
  signing_url?: string;
  signed_at?: string;
  pdf_url?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

// Activity Log types
export interface ActivityLog {
  id: string;
  lead_id: string;
  action: string;
  details?: Record<string, any>;
  metadata?: Record<string, any>;
  created_at: string;
}

// Analytics Event types
export interface AnalyticsEvent {
  id: string;
  event_name: string;
  event_type: 'page_view' | 'page_duration' | 'button_click' | 'link_click' | 'form_submit' | 'quote_action' | 'meeting_action' | 'lead_action' | 'service_view' | 'case_study_view' | 'ai_consultant_action';
  page?: string;
  data?: Record<string, any>;
  user_agent?: string;
  referrer?: string;
  ip_address?: string;
  session_id?: string;
  created_at: string;
}

// Fallback storage for development (in-memory)
const fallbackStorage = {
  leads: [] as Lead[],
  emailLogs: [] as EmailLog[],
  meetings: [] as Meeting[],
  quotes: [] as Quote[],
  contracts: [] as Contract[],
  activityLog: [] as ActivityLog[],
  emailSequences: [] as EmailSequence[],
  analyticsEvents: [] as AnalyticsEvent[],
};

// Helper to check if Supabase is configured
function checkSupabase() {
  if (!isSupabaseConfigured) {
    console.warn('Supabase not configured. Using fallback storage.');
    return false;
  }
  return true;
}

// Database operations
export const db = {
  // Leads
  leads: {
    async create(lead: Omit<Lead, 'id' | 'created_at' | 'updated_at'>) {
      if (!checkSupabase()) {
        // Fallback: store in memory
        const newLead = {
          ...lead,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Lead;
        fallbackStorage.leads.push(newLead);
        console.log('Fallback: Lead created', newLead.id);
        return newLead;
      }

      const { data, error } = await supabase
        .from('leads')
        .insert([lead])
        .select()
        .single();
      
      if (error) throw error;
      return data as Lead;
    },

    async getById(id: string) {
      if (!checkSupabase()) {
        return fallbackStorage.leads.find(l => l.id === id) || null;
      }

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Lead;
    },

    async getByEmail(email: string) {
      if (!checkSupabase()) {
        return fallbackStorage.leads.find(l => l.email === email) || null;
      }

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('email', email)
        .single();
      
      if (error && error.code !== 'PGRST116') throw error;
      return data as Lead | null;
    },

    async update(id: string, updates: Partial<Lead>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.leads.findIndex(l => l.id === id);
        if (index === -1) throw new Error('Lead not found');
        fallbackStorage.leads[index] = {
          ...fallbackStorage.leads[index],
          ...updates,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.leads[index];
      }

      const { data, error } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Lead;
    },

    async updateStatus(id: string, status: LeadStatus) {
      return this.update(id, { status });
    },

    async updateScore(id: string, score: number) {
      return this.update(id, { score });
    },

    async list(options?: {
      status?: LeadStatus;
      industry?: string;
      scoreMin?: number;
      scoreMax?: number;
      limit?: number;
      offset?: number;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }) {
      if (!checkSupabase()) {
        let results = [...fallbackStorage.leads];
        if (options?.status) {
          results = results.filter(l => l.status === options.status);
        }
        if (options?.industry) {
          results = results.filter(l => l.industry === options.industry);
        }
        if (options?.scoreMin !== undefined) {
          results = results.filter(l => l.score >= options.scoreMin!);
        }
        if (options?.scoreMax !== undefined) {
          results = results.filter(l => l.score <= options.scoreMax!);
        }
        if (options?.limit) {
          results = results.slice(0, options.limit);
        }
        return results;
      }

      let query = supabase.from('leads').select('*');

      if (options?.status) {
        query = query.eq('status', options.status);
      }
      if (options?.industry) {
        query = query.eq('industry', options.industry);
      }
      if (options?.scoreMin !== undefined) {
        query = query.gte('score', options.scoreMin);
      }
      if (options?.scoreMax !== undefined) {
        query = query.lte('score', options.scoreMax);
      }
      if (options?.orderBy) {
        query = query.order(options.orderBy, { 
          ascending: options.orderDirection === 'asc' 
        });
      }
      if (options?.limit) {
        query = query.limit(options.limit);
      }
      if (options?.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Lead[];
    },

    async count(options?: {
      status?: LeadStatus;
      industry?: string;
    }) {
      if (!checkSupabase()) {
        let results = [...fallbackStorage.leads];
        if (options?.status) {
          results = results.filter(l => l.status === options.status);
        }
        if (options?.industry) {
          results = results.filter(l => l.industry === options.industry);
        }
        return results.length;
      }

      let query = supabase.from('leads').select('*', { count: 'exact', head: true });

      if (options?.status) {
        query = query.eq('status', options.status);
      }
      if (options?.industry) {
        query = query.eq('industry', options.industry);
      }

      const { count, error } = await query;
      if (error) throw error;
      return count || 0;
    },

    async delete(id: string) {
      if (!checkSupabase()) {
        const index = fallbackStorage.leads.findIndex(l => l.id === id);
        if (index === -1) return false;
        fallbackStorage.leads.splice(index, 1);
        return true;
      }

      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return true;
    },
  },

  // Email Sequences
  emailSequences: {
    async getAll() {
      if (!checkSupabase()) {
        return fallbackStorage.emailSequences.filter(s => s.is_active);
      }

      const { data, error } = await supabase
        .from('email_sequences')
        .select('*')
        .eq('is_active', true);
      
      if (error) throw error;
      return data as EmailSequence[];
    },

    async getById(id: string) {
      if (!checkSupabase()) {
        return fallbackStorage.emailSequences.find(s => s.id === id) || null;
      }

      const { data, error } = await supabase
        .from('email_sequences')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as EmailSequence;
    },

    async getByScoreAndIndustry(score: number, industry?: string) {
      if (!checkSupabase()) {
        let sequences = fallbackStorage.emailSequences.filter(s => 
          s.is_active && 
          s.trigger_score_min <= score && 
          s.trigger_score_max >= score
        );
        if (industry) {
          sequences = sequences.filter(seq => 
            seq.trigger_industries.includes('all') || 
            seq.trigger_industries.includes(industry.toLowerCase())
          );
        }
        return sequences;
      }

      const { data, error } = await supabase
        .from('email_sequences')
        .select('*')
        .lte('trigger_score_min', score)
        .gte('trigger_score_max', score)
        .eq('is_active', true);
      
      if (error) throw error;
      
      // Filter by industry if specified
      let sequences = data as EmailSequence[];
      if (industry) {
        sequences = sequences.filter(seq => 
          seq.trigger_industries.includes('all') || 
          seq.trigger_industries.includes(industry.toLowerCase())
        );
      }
      
      return sequences;
    },

    async update(id: string, updates: Partial<EmailSequence>) {
      const { data, error } = await supabase
        .from('email_sequences')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as EmailSequence;
    },
  },

  // Email Logs
  emailLogs: {
    async create(log: Omit<EmailLog, 'id' | 'created_at'>) {
      if (!checkSupabase()) {
        const newLog = {
          ...log,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        } as EmailLog;
        fallbackStorage.emailLogs.push(newLog);
        return newLog;
      }

      const { data, error } = await supabase
        .from('email_logs')
        .insert([log])
        .select()
        .single();
      
      if (error) throw error;
      return data as EmailLog;
    },

    async getByLead(leadId: string) {
      if (!checkSupabase()) {
        return fallbackStorage.emailLogs
          .filter(l => l.lead_id === leadId)
          .sort((a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime());
      }

      const { data, error } = await supabase
        .from('email_logs')
        .select('*')
        .eq('lead_id', leadId)
        .order('sent_at', { ascending: false });
      
      if (error) throw error;
      return data as EmailLog[];
    },

    async updateStatus(id: string, status: EmailLog['status'], metadata?: Partial<EmailLog>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.emailLogs.findIndex(l => l.id === id);
        if (index === -1) throw new Error('Email log not found');
        fallbackStorage.emailLogs[index] = {
          ...fallbackStorage.emailLogs[index],
          status,
          ...metadata,
        };
        return fallbackStorage.emailLogs[index];
      }

      const { data, error } = await supabase
        .from('email_logs')
        .update({ status, ...metadata })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as EmailLog;
    },

    async markOpened(id: string) {
      return this.updateStatus(id, 'opened', { opened_at: new Date().toISOString() });
    },

    async markClicked(id: string) {
      return this.updateStatus(id, 'clicked', { clicked_at: new Date().toISOString() });
    },

    async list(limit: number = 1000) {
      if (!checkSupabase()) {
        return fallbackStorage.emailLogs.slice(0, limit);
      }

      const { data, error } = await supabase
        .from('email_logs')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as EmailLog[];
    },
  },

  // Meetings
  meetings: {
    async create(meeting: Omit<Meeting, 'id' | 'created_at' | 'updated_at'>) {
      if (!checkSupabase()) {
        const newMeeting = {
          ...meeting,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Meeting;
        fallbackStorage.meetings.push(newMeeting);
        return newMeeting;
      }

      const { data, error } = await supabase
        .from('meetings')
        .insert([meeting])
        .select()
        .single();
      
      if (error) throw error;
      return data as Meeting;
    },

    async getByLead(leadId: string) {
      if (!checkSupabase()) {
        return fallbackStorage.meetings
          .filter(m => m.lead_id === leadId)
          .sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());
      }

      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('lead_id', leadId)
        .order('scheduled_at', { ascending: false });
      
      if (error) throw error;
      return data as Meeting[];
    },

    async getById(id: string) {
      if (!checkSupabase()) {
        return fallbackStorage.meetings.find(m => m.id === id) || null;
      }

      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Meeting;
    },

    async update(id: string, updates: Partial<Meeting>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.meetings.findIndex(m => m.id === id);
        if (index === -1) throw new Error('Meeting not found');
        fallbackStorage.meetings[index] = {
          ...fallbackStorage.meetings[index],
          ...updates,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.meetings[index];
      }

      const { data, error } = await supabase
        .from('meetings')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Meeting;
    },

    async complete(id: string, notes?: string, transcript?: string) {
      return this.update(id, {
        status: 'completed',
        completed_at: new Date().toISOString(),
        ai_notes: notes,
        transcript: transcript,
      });
    },

    async list(limit: number = 1000) {
      if (!checkSupabase()) {
        return fallbackStorage.meetings.slice(0, limit);
      }

      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as Meeting[];
    },
  },

  // Quotes
  quotes: {
    async create(quote: Omit<Quote, 'id' | 'created_at' | 'updated_at'>) {
      if (!checkSupabase()) {
        const newQuote = {
          ...quote,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Quote;
        fallbackStorage.quotes.push(newQuote);
        return newQuote;
      }

      const { data, error } = await supabase
        .from('quotes')
        .insert([quote])
        .select()
        .single();
      
      if (error) throw error;
      return data as Quote;
    },

    async getByLead(leadId: string) {
      if (!checkSupabase()) {
        return fallbackStorage.quotes
          .filter(q => q.lead_id === leadId)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }

      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Quote[];
    },

    async getById(id: string) {
      if (!checkSupabase()) {
        return fallbackStorage.quotes.find(q => q.id === id) || null;
      }

      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Quote;
    },

    async updateStatus(id: string, status: Quote['status'], metadata?: Partial<Quote>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.quotes.findIndex(q => q.id === id);
        if (index === -1) throw new Error('Quote not found');
        fallbackStorage.quotes[index] = {
          ...fallbackStorage.quotes[index],
          status,
          ...metadata,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.quotes[index];
      }

      const { data, error } = await supabase
        .from('quotes')
        .update({ status, ...metadata })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Quote;
    },

    async markViewed(id: string) {
      return this.updateStatus(id, 'viewed', { viewed_at: new Date().toISOString() });
    },

    async approve(id: string) {
      return this.updateStatus(id, 'approved', { approved_at: new Date().toISOString() });
    },

    async reject(id: string, reason: string) {
      return this.updateStatus(id, 'rejected', { 
        rejected_at: new Date().toISOString(),
        rejection_reason: reason 
      });
    },

    async list(limit: number = 1000) {
      if (!checkSupabase()) {
        return fallbackStorage.quotes.slice(0, limit);
      }

      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as Quote[];
    },

    async update(id: string, updates: Partial<Quote>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.quotes.findIndex(q => q.id === id);
        if (index === -1) throw new Error('Quote not found');
        fallbackStorage.quotes[index] = {
          ...fallbackStorage.quotes[index],
          ...updates,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.quotes[index];
      }

      const { data, error } = await supabase
        .from('quotes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Quote;
    },

    async getByApprovalStatus(status: Quote['approval_status']) {
      if (!checkSupabase()) {
        return fallbackStorage.quotes
          .filter(q => q.approval_status === status)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }

      const { data, error } = await supabase
        .from('quotes')
        .select('*')
        .eq('approval_status', status)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Quote[];
    },

    async approveAndSend(id: string, adminNotes?: string) {
      const updates: Partial<Quote> = {
        approval_status: 'approved',
        status: 'sent',
        admin_notes: adminNotes,
        sent_at: new Date().toISOString(),
      };
      return this.update(id, updates);
    },

    async requestRevisions(id: string, adminNotes: string) {
      return this.update(id, {
        approval_status: 'revisions_needed',
        admin_notes: adminNotes,
      });
    },
  },

  // Contracts
  contracts: {
    async create(contract: Omit<Contract, 'id' | 'created_at' | 'updated_at'>) {
      if (!checkSupabase()) {
        const newContract = {
          ...contract,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } as Contract;
        fallbackStorage.contracts.push(newContract);
        return newContract;
      }

      const { data, error } = await supabase
        .from('contracts')
        .insert([contract])
        .select()
        .single();
      
      if (error) throw error;
      return data as Contract;
    },

    async getByLead(leadId: string) {
      if (!checkSupabase()) {
        return fallbackStorage.contracts
          .filter(c => c.lead_id === leadId)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }

      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Contract[];
    },

    async getById(id: string) {
      if (!checkSupabase()) {
        return fallbackStorage.contracts.find(c => c.id === id) || null;
      }

      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      return data as Contract;
    },

    async update(id: string, updates: Partial<Contract>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.contracts.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Contract not found');
        fallbackStorage.contracts[index] = {
          ...fallbackStorage.contracts[index],
          ...updates,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.contracts[index];
      }

      const { data, error } = await supabase
        .from('contracts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Contract;
    },

    async updateStatus(id: string, status: Contract['status'], metadata?: Partial<Contract>) {
      if (!checkSupabase()) {
        const index = fallbackStorage.contracts.findIndex(c => c.id === id);
        if (index === -1) throw new Error('Contract not found');
        fallbackStorage.contracts[index] = {
          ...fallbackStorage.contracts[index],
          status,
          ...metadata,
          updated_at: new Date().toISOString(),
        };
        return fallbackStorage.contracts[index];
      }

      const { data, error } = await supabase
        .from('contracts')
        .update({ status, ...metadata })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data as Contract;
    },

    async sign(id: string, ip?: string) {
      return this.updateStatus(id, 'signed', {
        signed_at: new Date().toISOString(),
      });
    },
  },

  // Activity Log
  activityLog: {
    async create(activity: Omit<ActivityLog, 'id' | 'created_at'>) {
      if (!checkSupabase()) {
        const newActivity = {
          ...activity,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        } as ActivityLog;
        fallbackStorage.activityLog.push(newActivity);
        return newActivity;
      }

      const { data, error } = await supabase
        .from('activity_log')
        .insert([activity])
        .select()
        .single();
      
      if (error) throw error;
      return data as ActivityLog;
    },

    async getByLead(leadId: string, limit?: number) {
      if (!checkSupabase()) {
        let results = fallbackStorage.activityLog
          .filter(a => a.lead_id === leadId)
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        if (limit) {
          results = results.slice(0, limit);
        }
        return results;
      }

      let query = supabase
        .from('activity_log')
        .select('*')
        .eq('lead_id', leadId)
        .order('created_at', { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as ActivityLog[];
    },

    async logLeadEvent(leadId: string, action: string, details?: Record<string, any>) {
      return this.create({
        lead_id: leadId,
        action,
        details,
        metadata: {
          timestamp: new Date().toISOString(),
        },
      });
    },

    async list(limit: number = 1000) {
      if (!checkSupabase()) {
        return fallbackStorage.activityLog.slice(0, limit);
      }

      const { data, error } = await supabase
        .from('activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as ActivityLog[];
    },
  },

  // Analytics
  analytics: {
    async getLeadMetrics(timeRange: 'day' | 'week' | 'month') {
      if (!checkSupabase()) {
        const now = new Date();
        let startDate: Date;

        switch (timeRange) {
          case 'day':
            startDate = new Date(now.setDate(now.getDate() - 1));
            break;
          case 'week':
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case 'month':
            startDate = new Date(now.setMonth(now.getMonth() - 1));
            break;
        }

        const leadsInRange = fallbackStorage.leads.filter(
          l => new Date(l.created_at) >= startDate
        );

        const statusMap: Record<string, number> = {};
        fallbackStorage.leads.forEach(lead => {
          statusMap[lead.status] = (statusMap[lead.status] || 0) + 1;
        });

        return {
          totalLeads: leadsInRange.length,
          byStatus: statusMap,
        };
      }

      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case 'day':
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
      }

      // Total leads in range
      const { count: totalLeads, error: leadsError } = await supabase
        .from('leads')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', startDate.toISOString());

      if (leadsError) throw leadsError;

      // Count by status
      const { data: statusCounts, error: statusError } = await supabase
        .from('leads')
        .select('status');

      if (statusError) throw statusError;

      const statusMap: Record<string, number> = {};
      statusCounts?.forEach(lead => {
        statusMap[lead.status] = (statusMap[lead.status] || 0) + 1;
      });

      return {
        totalLeads: totalLeads || 0,
        byStatus: statusMap,
      };
    },

    async getEmailMetrics(timeRange: 'day' | 'week' | 'month') {
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case 'day':
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
      }

      if (!checkSupabase()) {
        const emailsInRange = fallbackStorage.emailLogs.filter(
          e => new Date(e.sent_at) >= startDate
        );
        const total = emailsInRange.length;
        const opened = emailsInRange.filter(e => e.status === 'opened' || e.status === 'clicked').length;
        const clicked = emailsInRange.filter(e => e.status === 'clicked').length;

        return {
          totalSent: total,
          openRate: total > 0 ? (opened / total) * 100 : 0,
          clickRate: total > 0 ? (clicked / total) * 100 : 0,
        };
      }

      const { data, error } = await supabase
        .from('email_logs')
        .select('status')
        .gte('sent_at', startDate.toISOString());

      if (error) throw error;

      const total = data?.length || 0;
      const opened = data?.filter(e => e.status === 'opened' || e.status === 'clicked').length || 0;
      const clicked = data?.filter(e => e.status === 'clicked').length || 0;

      return {
        totalSent: total,
        openRate: total > 0 ? (opened / total) * 100 : 0,
        clickRate: total > 0 ? (clicked / total) * 100 : 0,
      };
    },
  },

  // Analytics Events
  analyticsEvents: {
    async create(event: Omit<AnalyticsEvent, 'id' | 'created_at'>) {
      if (!checkSupabase()) {
        const newEvent = {
          ...event,
          id: crypto.randomUUID(),
          created_at: new Date().toISOString(),
        } as AnalyticsEvent;
        fallbackStorage.analyticsEvents.push(newEvent);
        return newEvent;
      }

      const { data, error } = await supabase
        .from('analytics_events')
        .insert([event])
        .select()
        .single();
      
      if (error) throw error;
      return data as AnalyticsEvent;
    },

    async getAll(limit: number = 100, offset: number = 0) {
      if (!checkSupabase()) {
        return fallbackStorage.analyticsEvents.slice(offset, offset + limit);
      }

      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);
      
      if (error) throw error;
      return data as AnalyticsEvent[];
    },

    async getByEventType(eventType: string, limit: number = 100) {
      if (!checkSupabase()) {
        return fallbackStorage.analyticsEvents
          .filter(e => e.event_type === eventType)
          .slice(0, limit);
      }

      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('event_type', eventType)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as AnalyticsEvent[];
    },

    async getByPage(page: string, limit: number = 100) {
      if (!checkSupabase()) {
        return fallbackStorage.analyticsEvents
          .filter(e => e.page === page)
          .slice(0, limit);
      }

      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .eq('page', page)
        .order('created_at', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data as AnalyticsEvent[];
    },

    async getMetrics(timeRange: 'day' | 'week' | 'month') {
      const now = new Date();
      let startDate: Date;

      switch (timeRange) {
        case 'day':
          startDate = new Date(now.setDate(now.getDate() - 1));
          break;
        case 'week':
          startDate = new Date(now.setDate(now.getDate() - 7));
          break;
        case 'month':
          startDate = new Date(now.setMonth(now.getMonth() - 1));
          break;
      }

      if (!checkSupabase()) {
        const eventsInRange = fallbackStorage.analyticsEvents.filter(
          e => new Date(e.created_at) >= startDate
        );

        const pageViews = eventsInRange.filter(e => e.event_type === 'page_view').length;
        const buttonClicks = eventsInRange.filter(e => e.event_type === 'button_click').length;
        const linkClicks = eventsInRange.filter(e => e.event_type === 'link_click').length;
        const formSubmissions = eventsInRange.filter(e => e.event_type === 'form_submit').length;

        const durationEvents = eventsInRange.filter(e => e.event_type === 'page_duration');
        const avgDuration = durationEvents.length > 0
          ? durationEvents.reduce((sum, e) => sum + (parseInt(e.data?.duration as string) || 0), 0) / durationEvents.length
          : 0;

        const uniquePages = new Set(eventsInRange.filter(e => e.page).map(e => e.page)).size;

        return {
          totalEvents: eventsInRange.length,
          pageViews,
          buttonClicks,
          linkClicks,
          formSubmissions,
          avgDuration: Math.round(avgDuration),
          uniquePages,
        };
      }

      const { data, error } = await supabase
        .from('analytics_events')
        .select('*')
        .gte('created_at', startDate.toISOString());

      if (error) throw error;

      const events = data as AnalyticsEvent[];
      const pageViews = events.filter(e => e.event_type === 'page_view').length;
      const buttonClicks = events.filter(e => e.event_type === 'button_click').length;
      const linkClicks = events.filter(e => e.event_type === 'link_click').length;
      const formSubmissions = events.filter(e => e.event_type === 'form_submit').length;

      const durationEvents = events.filter(e => e.event_type === 'page_duration');
      const avgDuration = durationEvents.length > 0
        ? durationEvents.reduce((sum, e) => sum + (parseInt(e.data?.duration as string) || 0), 0) / durationEvents.length
        : 0;

      const uniquePages = new Set(events.filter(e => e.page).map(e => e.page)).size;

      return {
        totalEvents: events.length,
        pageViews,
        buttonClicks,
        linkClicks,
        formSubmissions,
        avgDuration: Math.round(avgDuration),
        uniquePages,
      };
    },

    async deleteOldEvents(daysToKeep: number = 30) {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

      if (!checkSupabase()) {
        const beforeCount = fallbackStorage.analyticsEvents.length;
        fallbackStorage.analyticsEvents = fallbackStorage.analyticsEvents.filter(
          e => new Date(e.created_at) >= cutoffDate
        );
        return { deleted: beforeCount - fallbackStorage.analyticsEvents.length };
      }

      const { error } = await supabase
        .from('analytics_events')
        .delete()
        .lt('created_at', cutoffDate.toISOString());

      if (error) throw error;
      return { deleted: 0 };
    },
  },
};

export default db;
