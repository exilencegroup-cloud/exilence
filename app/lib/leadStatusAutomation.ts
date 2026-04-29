import { db, Lead, LeadStatus } from './database';

// Status automation rules
interface StatusRule {
  from: LeadStatus | LeadStatus[];
  to: LeadStatus;
  condition: 'time_based' | 'email_opened' | 'email_clicked' | 'meeting_booked' | 'meeting_completed' | 'quote_viewed' | 'quote_approved' | 'contract_signed' | 'no_activity';
  delayHours?: number;
  description: string;
}

// Define status transition rules
const STATUS_RULES: StatusRule[] = [
  // Time-based progression
  { from: 'new', to: 'nurturing', condition: 'time_based', delayHours: 0, description: 'Start nurturing immediately' },
  { from: 'nurturing', to: 'engaged', condition: 'email_opened', description: 'Lead opened email' },
  { from: 'engaged', to: 'meeting_booked', condition: 'meeting_booked', description: 'Meeting scheduled' },
  { from: 'meeting_booked', to: 'meeting_complete', condition: 'meeting_completed', description: 'Meeting completed' },
  { from: 'meeting_complete', to: 'quote_sent', condition: 'time_based', delayHours: 1, description: 'Send quote after meeting' },
  { from: 'quote_sent', to: 'quote_reviewed', condition: 'quote_viewed', description: 'Lead viewed quote' },
  { from: 'quote_reviewed', to: 'contract_sent', condition: 'time_based', delayHours: 24, description: 'Send contract after quote review' },
  { from: 'contract_sent', to: 'signed', condition: 'contract_signed', description: 'Contract signed' },
  { from: 'signed', to: 'customer', condition: 'time_based', delayHours: 0, description: 'Welcome new customer' },
  
  // No activity rules (lead cooling)
  { from: ['nurturing', 'engaged'], to: 'lost', condition: 'no_activity', delayHours: 168, description: 'No activity for 7 days' },
  { from: 'meeting_booked', to: 'meeting_complete', condition: 'time_based', delayHours: 48, description: 'Auto-complete meeting after 48h' },
  { from: 'quote_sent', to: 'lost', condition: 'no_activity', delayHours: 336, description: 'Quote expired after 14 days' },
  { from: 'contract_sent', to: 'lost', condition: 'no_activity', delayHours: 168, description: 'Contract expired after 7 days' },
];

// Check if lead needs status update
export async function checkLeadStatus(lead: Lead): Promise<{ shouldUpdate: boolean; newStatus?: LeadStatus; reason?: string }> {
  const now = new Date();
  const lastActivity = lead.updated_at ? new Date(lead.updated_at) : new Date(lead.created_at);
  const hoursSinceActivity = (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60);

  // Get recent activity
  const activities = await db.activityLog.getByLead(lead.id, 10);
  const recentEmails = await db.emailLogs.getByLead(lead.id);

  for (const rule of STATUS_RULES) {
    // Check if rule applies to current status
    const fromStatuses = Array.isArray(rule.from) ? rule.from : [rule.from];
    if (!fromStatuses.includes(lead.status)) continue;

    // Check condition
    switch (rule.condition) {
      case 'email_opened':
        if (recentEmails.some(e => e.status === 'opened' || e.status === 'clicked')) {
          return { shouldUpdate: true, newStatus: rule.to, reason: rule.description };
        }
        break;

      case 'email_clicked':
        if (recentEmails.some(e => e.status === 'clicked')) {
          return { shouldUpdate: true, newStatus: rule.to, reason: rule.description };
        }
        break;

      case 'no_activity':
        if (rule.delayHours && hoursSinceActivity >= rule.delayHours) {
          return { shouldUpdate: true, newStatus: rule.to, reason: rule.description };
        }
        break;

      case 'time_based':
        if (rule.delayHours !== undefined && hoursSinceActivity >= rule.delayHours) {
          return { shouldUpdate: true, newStatus: rule.to, reason: rule.description };
        }
        break;

      case 'meeting_booked':
      case 'meeting_completed':
      case 'quote_viewed':
      case 'quote_approved':
      case 'contract_signed':
        // These are triggered by specific events, checked elsewhere
        break;
    }
  }

  return { shouldUpdate: false };
}

// Process a single lead's status
export async function processLeadStatus(leadId: string): Promise<boolean> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return false;

    const check = await checkLeadStatus(lead);
    
    if (check.shouldUpdate && check.newStatus) {
      await db.leads.updateStatus(lead.id, check.newStatus);
      
      await db.activityLog.logLeadEvent(lead.id, 'status_changed', {
        from: lead.status,
        to: check.newStatus,
        reason: check.reason,
        automated: true,
      });

      // Trigger actions based on new status
      await triggerStatusActions(lead, check.newStatus);
      
      return true;
    }

    return false;
  } catch (error) {
    console.error('Process lead status error:', error);
    return false;
  }
}

// Process all leads that need status updates
export async function processAllLeadStatuses(): Promise<{ processed: number; updated: number; details: Array<{ leadId: string; email: string; from?: LeadStatus; to?: LeadStatus }> }> {
  const leads = await db.leads.list({ limit: 500 });
  const details = [];
  let updated = 0;

  for (const lead of leads) {
    try {
      const wasUpdated = await processLeadStatus(lead.id);
      if (wasUpdated) {
        updated++;
        details.push({ 
          leadId: lead.id, 
          email: lead.email, 
          from: lead.status,
          to: await db.leads.getById(lead.id).then(l => l?.status)
        });
      }
    } catch (error) {
      console.error(`Failed to process lead ${lead.id}:`, error);
    }
  }

  return { processed: leads.length, updated, details };
}

// Trigger actions when status changes
async function triggerStatusActions(lead: Lead, newStatus: LeadStatus): Promise<void> {
  switch (newStatus) {
    case 'meeting_complete':
      // Trigger quote generation
      console.log(`Meeting completed for ${lead.email} - should trigger quote generation`);
      break;

    case 'quote_reviewed':
      // Schedule contract generation
      console.log(`Quote reviewed by ${lead.email} - should trigger contract generation`);
      break;

    case 'signed':
      // Welcome new customer
      console.log(`Contract signed by ${lead.email} - welcome sequence`);
      break;

    case 'lost':
      // Log lost lead
      console.log(`Lead ${lead.email} marked as lost`);
      break;
  }
}

// Manual status transition (for webhooks/events)
export async function transitionLeadStatus(
  leadId: string,
  trigger: 'meeting_booked' | 'meeting_completed' | 'quote_viewed' | 'quote_approved' | 'contract_signed' | 'email_clicked' | 'email_opened'
): Promise<boolean> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return false;

    // Find matching rule
    const rule = STATUS_RULES.find(r => {
      const fromStatuses = Array.isArray(r.from) ? r.from : [r.from];
      return fromStatuses.includes(lead.status) && r.condition === trigger;
    });

    if (rule) {
      await db.leads.updateStatus(lead.id, rule.to);
      
      await db.activityLog.logLeadEvent(lead.id, 'status_changed', {
        from: lead.status,
        to: rule.to,
        trigger,
        automated: true,
      });

      await triggerStatusActions(lead, rule.to);
      return true;
    }

    return false;
  } catch (error) {
    console.error('Transition lead status error:', error);
    return false;
  }
}

// Get status summary for dashboard
export async function getStatusSummary(): Promise<Record<LeadStatus, number>> {
  const summary: Partial<Record<LeadStatus, number>> = {};
  
  for (const status of ['new', 'nurturing', 'engaged', 'meeting_booked', 'meeting_complete', 'quote_sent', 'quote_reviewed', 'contract_sent', 'signed', 'customer', 'lost'] as LeadStatus[]) {
    summary[status] = await db.leads.count({ status });
  }

  return summary as Record<LeadStatus, number>;
}

// Get leads stuck in a status (for manual review)
export async function getStuckLeads(status: LeadStatus, hoursStuck: number): Promise<Lead[]> {
  const leads = await db.leads.list({ status, limit: 100 });
  const now = new Date();
  
  return leads.filter(lead => {
    const lastUpdate = new Date(lead.updated_at || lead.created_at);
    const hoursSince = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60);
    return hoursSince >= hoursStuck;
  });
}
