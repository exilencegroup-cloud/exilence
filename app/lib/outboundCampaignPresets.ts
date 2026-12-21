export interface OutboundCampaignPreset {
  id: string;
  name: string;
  industry: string;
  audience: string;
  offer: string;
  targetRoles: string[];
  painPoints: string[];
  messageAngle: string;
  defaultSearchTerms: string[];
  targetMarkets?: string[];
  companySize?: string;
}

export const OUTBOUND_CAMPAIGN_PRESETS: OutboundCampaignPreset[] = [
  {
    id: 'saas',
    name: 'AI Sales Funnel Automation Audit - SaaS',
    industry: 'SaaS / Software',
    audience: 'SaaS founders, CEOs, CTOs, RevOps leaders, and growth operators',
    offer: 'AI sales funnel automation audit for lead capture, qualification, proposal approval, contract flow, and onboarding.',
    targetRoles: ['Founder', 'CEO', 'CTO', 'Head of Revenue', 'RevOps Lead'],
    painPoints: ['slow lead follow-up', 'manual qualification', 'proposal delays', 'sales handoff leakage'],
    messageAngle: 'Spot the sales funnel work that AI agents can automate before qualified leads go cold.',
    defaultSearchTerms: ['saas', 'software', 'b2b software', 'cloud platform'],
  },
  {
    id: 'ecommerce',
    name: 'AI Revenue Automation Audit - Ecommerce',
    industry: 'Ecommerce / DTC',
    audience: 'Ecommerce founders, DTC operators, heads of growth, and customer experience leaders',
    offer: 'AI revenue automation audit for support, retention, abandoned cart recovery, product recommendations, and post-purchase follow-up.',
    targetRoles: ['Founder', 'Head of Growth', 'Ecommerce Manager', 'CX Lead', 'Operations Manager'],
    painPoints: ['cart abandonment', 'support overload', 'low retention', 'manual campaign follow-up'],
    messageAngle: 'Find the revenue leaks where AI agents can recover carts, answer customers, and improve repeat purchases.',
    defaultSearchTerms: ['ecommerce', 'dtc brand', 'shopify', 'online store'],
  },
  {
    id: 'agency',
    name: 'AI Delivery Automation Audit - Agencies',
    industry: 'Agencies',
    audience: 'Agency owners, account directors, operations leads, and delivery managers',
    offer: 'AI delivery automation audit for lead qualification, proposal generation, account handoff, reporting, and client onboarding.',
    targetRoles: ['Agency Owner', 'Managing Director', 'Account Director', 'Operations Lead', 'Delivery Manager'],
    painPoints: ['proposal bottlenecks', 'manual reporting', 'client onboarding delays', 'delivery coordination overload'],
    messageAngle: 'Show where AI agents can remove repetitive agency ops work and speed up client delivery.',
    defaultSearchTerms: ['digital agency', 'marketing agency', 'creative agency', 'growth agency'],
  },
  {
    id: 'real_estate',
    name: 'AI Lead Response Automation Audit - Real Estate',
    industry: 'Real Estate',
    audience: 'Real estate brokers, property firms, agency owners, and sales managers',
    offer: 'AI lead response automation audit for inquiry response, listing follow-up, viewing scheduling, and buyer/seller qualification.',
    targetRoles: ['Broker Owner', 'Sales Manager', 'Agency Owner', 'Managing Director', 'Operations Manager'],
    painPoints: ['missed inquiries', 'slow listing follow-up', 'manual appointment booking', 'low lead qualification'],
    messageAngle: 'Recover property inquiries faster with AI agents that respond, qualify, and book appointments.',
    defaultSearchTerms: ['real estate agency', 'property broker', 'realtor office', 'property management'],
  },
  {
    id: 'healthcare_clinic',
    name: 'AI Client Intake Automation Audit - Clinics',
    industry: 'Healthcare / Clinics',
    audience: 'Clinic owners, practice managers, healthcare operators, and patient experience leaders',
    offer: 'AI client intake automation audit for inquiries, appointment scheduling, patient follow-up, and document collection.',
    targetRoles: ['Clinic Owner', 'Practice Manager', 'Operations Manager', 'Patient Experience Lead', 'Director'],
    painPoints: ['missed calls', 'appointment scheduling load', 'patient follow-up gaps', 'intake paperwork delays'],
    messageAngle: 'Improve appointment conversion and patient follow-up with AI intake and scheduling agents.',
    defaultSearchTerms: ['clinic', 'medical practice', 'dental clinic', 'healthcare provider'],
  },
  {
    id: 'education_coaching',
    name: 'AI Enrollment Automation Audit - Education',
    industry: 'Education / Coaching',
    audience: 'Course creators, coaching businesses, institutes, and enrollment teams',
    offer: 'AI enrollment automation audit for inquiry qualification, course recommendations, enrollment follow-up, and onboarding.',
    targetRoles: ['Founder', 'Program Director', 'Enrollment Manager', 'Operations Manager', 'Coach'],
    painPoints: ['slow inquiry follow-up', 'manual enrollment calls', 'low show-up rates', 'student onboarding gaps'],
    messageAngle: 'Use AI agents to qualify learners, follow up quickly, and guide prospects into the right program.',
    defaultSearchTerms: ['coaching business', 'online course', 'training institute', 'education provider'],
  },
  {
    id: 'finance_insurance',
    name: 'AI Lead Qualification Audit - Finance',
    industry: 'Finance / Insurance',
    audience: 'Finance advisors, insurance brokers, agencies, and client acquisition teams',
    offer: 'AI lead qualification audit for client intake, document collection, meeting scheduling, and follow-up workflows.',
    targetRoles: ['Broker Owner', 'Financial Advisor', 'Agency Owner', 'Operations Manager', 'Client Success Lead'],
    painPoints: ['manual intake', 'document chasing', 'slow appointment booking', 'compliance-sensitive follow-up'],
    messageAngle: 'Reduce intake friction with AI agents that qualify, collect documents, and route prospects safely.',
    defaultSearchTerms: ['insurance agency', 'financial advisor', 'mortgage broker', 'wealth management'],
  },
  {
    id: 'home_services',
    name: 'AI Quote Follow-Up Automation Audit - Home Services',
    industry: 'Home Services',
    audience: 'HVAC, solar, roofing, renovation, cleaning, and local service operators',
    offer: 'AI quote follow-up automation audit for missed-call recovery, estimate follow-up, scheduling, and review requests.',
    targetRoles: ['Owner', 'General Manager', 'Operations Manager', 'Sales Manager', 'Dispatcher'],
    painPoints: ['missed calls', 'unfollowed quotes', 'manual scheduling', 'slow customer response'],
    messageAngle: 'Capture more booked jobs with AI agents that respond quickly and follow up on every quote.',
    defaultSearchTerms: ['hvac company', 'roofing company', 'solar installer', 'cleaning service'],
  },
  {
    id: 'recruitment_staffing',
    name: 'Free Recruitment Workflow Audit',
    industry: 'Recruitment / Staffing',
    audience: 'Owner-led recruitment agencies and staffing firms with 10–100 employees',
    offer: 'Free Recruitment Workflow Audit: identify where slow inquiry response and manual follow-up are costing the agency time and opportunities.',
    targetRoles: ['Founder', 'Agency Owner', 'Managing Director', 'Recruitment Director', 'Head of Recruitment', 'Operations Manager', 'Recruitment Operations Manager'],
    painPoints: ['slow inquiry response', 'manual follow-up', 'candidate and client qualification delays', 'interview scheduling load'],
    messageAngle: 'Find the first recruitment workflow Exilence can automate so candidates and clients receive faster follow-up without adding administrative staff.',
    defaultSearchTerms: ['recruitment agency', 'staffing agency', 'staffing firm', 'talent agency', 'executive search', 'IT recruitment agency'],
    targetMarkets: ['United Kingdom', 'United States', 'Canada', 'Australia'],
    companySize: '10–100 employees',
  },
  {
    id: 'b2b_services',
    name: 'AI Client Intake Automation Audit - B2B Services',
    industry: 'B2B Services',
    audience: 'Consultants, legal firms, accounting firms, MSPs, and professional service operators',
    offer: 'AI client intake automation audit for qualification, proposal workflows, document collection, and onboarding.',
    targetRoles: ['Founder', 'Managing Partner', 'Operations Manager', 'Practice Manager', 'Business Development Lead'],
    painPoints: ['manual intake', 'proposal delays', 'document collection friction', 'client onboarding gaps'],
    messageAngle: 'Make service sales and onboarding smoother with AI agents that qualify, follow up, and prepare handoffs.',
    defaultSearchTerms: ['consulting firm', 'accounting firm', 'law firm', 'managed service provider'],
  },
];

export function listOutboundCampaignPresets() {
  return OUTBOUND_CAMPAIGN_PRESETS;
}

export function getOutboundCampaignPreset(id?: string) {
  if (!id) return undefined;
  return OUTBOUND_CAMPAIGN_PRESETS.find((preset) => preset.id === id);
}

export function buildCampaignNameFromPreset(id?: string) {
  return getOutboundCampaignPreset(id)?.name || 'Skrapp Outbound Campaign';
}
