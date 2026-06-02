import type { Contract, Lead } from './database';

export interface DeliveryOwner {
  id: string;
  name: string;
  email?: string | null;
}

export interface ImplementationChecklistItem {
  id: string;
  title: string;
  category: string;
  status: 'pending' | 'ready' | 'complete';
  owner_id?: string;
  owner_name?: string;
  notes?: string;
  created_at: string;
  completed_at?: string;
}

function titleCase(value: string) {
  return value
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function deriveOwnerName(identifier: string) {
  const localPart = identifier.includes('@') ? identifier.split('@')[0] : identifier;
  return titleCase(localPart) || 'Exilence Delivery';
}

export function resolveImplementationOwner(input: {
  approvedBy: string;
  approverEmail?: string | null;
}): DeliveryOwner {
  const ownerId = process.env.DEFAULT_IMPLEMENTATION_OWNER_ID || input.approvedBy;
  const ownerEmail = process.env.DEFAULT_IMPLEMENTATION_OWNER_EMAIL || input.approverEmail || null;
  const ownerName = process.env.DEFAULT_IMPLEMENTATION_OWNER_NAME || deriveOwnerName(ownerEmail || ownerId);

  return {
    id: ownerId,
    name: ownerName,
    email: ownerEmail,
  };
}

export function resolveProvisionalImplementationOwner(): DeliveryOwner {
  const ownerId = process.env.DEFAULT_IMPLEMENTATION_OWNER_ID || 'exilence_delivery';
  const ownerEmail = process.env.DEFAULT_IMPLEMENTATION_OWNER_EMAIL || 'delivery@exilence.com';
  const ownerName = process.env.DEFAULT_IMPLEMENTATION_OWNER_NAME || 'Exilence Delivery';

  return {
    id: ownerId,
    name: ownerName,
    email: ownerEmail,
  };
}

function checklistItem(
  createdAt: string,
  owner: DeliveryOwner,
  id: string,
  title: string,
  category: string,
  notes?: string
): ImplementationChecklistItem {
  return {
    id,
    title,
    category,
    status: 'pending',
    owner_id: owner.id,
    owner_name: owner.name,
    notes,
    created_at: createdAt,
  };
}

export function buildImplementationChecklist(input: {
  contract: Contract;
  lead: Lead;
  owner: DeliveryOwner;
  createdAt?: string;
}): ImplementationChecklistItem[] {
  const createdAt = input.createdAt || new Date().toISOString();
  const summary = input.contract.onboarding_handoff_summary || 'Client onboarding handoff captured in contract history.';

  return [
    checklistItem(
      createdAt,
      input.owner,
      'owner-alignment',
      `Confirm ${input.owner.name} as internal delivery owner`,
      'ownership',
      `Primary client: ${input.lead.name}${input.lead.company ? ` (${input.lead.company})` : ''}.`
    ),
    checklistItem(
      createdAt,
      input.owner,
      'stakeholder-sync',
      'Validate client stakeholders and communication cadence',
      'stakeholders',
      summary
    ),
    checklistItem(
      createdAt,
      input.owner,
      'access-readiness',
      'Review access, credentials, and environment readiness',
      'access',
      'Confirm the tools, accounts, repos, and admin access needed before build work starts.'
    ),
    checklistItem(
      createdAt,
      input.owner,
      'kickoff-agenda',
      'Prepare kickoff agenda, success metrics, and scope boundaries',
      'kickoff',
      'Use the approved kickoff plan as the customer-facing source of truth.'
    ),
    checklistItem(
      createdAt,
      input.owner,
      'timeline-checkpoints',
      'Lock delivery timeline and post-kickoff milestones',
      'timeline',
      'Translate the client timing guidance into internal checkpoints after scheduling.'
    ),
  ];
}
