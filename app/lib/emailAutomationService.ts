// Email Automation Service - Clean working version

interface Lead {
  id: string;
  email: string;
  name: string;
  company?: string;
  projectType?: string;
  budget?: string;
  timeline?: string;
  score?: number;
  status: 'new' | 'qualified' | 'hot' | 'cold';
}

interface EmailSequence {
  id: string;
  name: string;
  subject: string;
  template: string;
  delayHours: number;
  conditions?: {
    leadScore?: { min?: number; max?: number };
    status?: string[];
    industry?: string[];
  };
}

interface EmailTemplate {
  subject: string;
  body: string;
}

// Email sequences for automated follow-up
const EMAIL_SEQUENCES: EmailSequence[] = [
  {
    id: 'welcome',
    name: 'Welcome Email',
    subject: 'Welcome to Exilence - Let\'s Build Your AI Solution',
    template: 'welcome',
    delayHours: 0,
    conditions: {
      status: ['new', 'qualified'],
      leadScore: { min: 3, max: 10 }
    }
  },
  {
    id: 'qualification',
    name: 'Project Qualification',
    subject: 'Project Details - Next Steps for Your Project',
    template: 'qualification',
    delayHours: 2,
    conditions: {
      status: ['qualified', 'hot'],
      leadScore: { min: 5, max: 10 }
    }
  },
  {
    id: 'proposal',
    name: 'Proposal & Pricing',
    subject: 'Your Custom Solution - Proposal & Pricing',
    template: 'proposal',
    delayHours: 24,
    conditions: {
      status: ['qualified', 'hot'],
      leadScore: { min: 5, max: 10 }
    }
  },
  {
    id: 'followup',
    name: 'Follow-up',
    subject: 'Following Up - Your Project',
    template: 'followup',
    delayHours: 72,
    conditions: {
      status: ['qualified', 'hot'],
      leadScore: { min: 5, max: 10 }
    }
  },
  {
    id: 'nurture',
    name: 'AI Insights & Industry Trends',
    subject: 'AI Insights & Industry Trends',
    template: 'nurture',
    delayHours: 168,
    conditions: {
      status: ['qualified', 'hot'],
      leadScore: { min: 5, max: 10 }
    }
  }
];

// Get email template by type
const getEmailTemplate = (template: string, leadData: Lead): EmailTemplate => {
  const templates: Record<string, EmailTemplate> = {
    welcome: {
      subject: 'Welcome to Exilence - Let\'s Build Your AI Solution',
      body: `Hi ${leadData.name},

Welcome to Exilence! I'm excited to help you build your AI-powered solution.

I've reviewed your initial inquiry and I'm confident we can create something exceptional together. Our team specializes in:

🤖 AI Systems Development
- Custom AI agents and automation
- Machine learning models
- Natural language processing
- Decision intelligence systems

🚀 Proven Results
- 35-50% revenue increase for ecommerce clients
- 40-60% operational cost reduction
- 2-3x lead conversion improvements

Next Steps:
1. Strategy Call - Deep dive into your requirements
2. Solution Design - Technical architecture discussion
3. Proposal Review - Detailed scope and pricing
4. Project Kickoff - Begin development

Would you like to schedule a strategy call to discuss your ${leadData.projectType || 'project'}?

Best regards,
AI Consultant

Exilence Team
https://exilence.tech`
    },
    qualification: {
      subject: 'Project Details - Next Steps for Your Project',
      body: `Hi ${leadData.name},

Great! Based on our conversation, I've qualified your project for our AI solutions pipeline.

Project Analysis:
- Type: ${leadData.projectType || 'AI Solution'}
- Timeline: ${leadData.timeline || 'To be determined'}
- Budget: ${leadData.budget || 'To be discussed'}
- Industry: ${leadData.company || 'Your Industry'}
- Lead Score: ${leadData.score || 5}/10

Qualification Status: ${leadData.score && leadData.score >= 8 ? 'HIGH PRIORITY LEAD' : leadData.score && leadData.score >= 5 ? 'QUALIFIED LEAD' : 'NEW LEAD'}

Recommended Next Steps:
${leadData.score && leadData.score >= 5 ? `
1. Strategy Call (45-60 minutes)
   - Technical requirements deep-dive
   - Solution architecture discussion
   - Success criteria definition

2. Solution Design
   - Technical specifications
   - Implementation timeline
   - Resource allocation

3. Proposal Review
   - Detailed scope document
   - Pricing breakdown
   - Delivery milestones` : `
1. Initial Consultation (30 minutes)
   - Requirements clarification
   - Feasibility assessment
   - Budget alignment`}

Would you like to schedule a strategy call to discuss your ${leadData.projectType || 'project'}?

Best regards,
AI Consultant

Exilence Team
https://exilence.tech`
    },
    proposal: {
      subject: 'Your Custom Solution - Proposal & Pricing',
      body: `Hi ${leadData.name},

Following our strategy call and analysis, I'm pleased to present your custom ${leadData.projectType || 'AI solution'} proposal.

Executive Summary:
Based on our requirements analysis, we recommend a comprehensive ${leadData.projectType || 'AI solution'} system that will:

- Automate critical business processes
- Enhance decision-making with AI-powered insights
- Integrate seamlessly with existing systems
- Scale efficiently with your growth

Proposed Solution:
${leadData.projectType?.includes('ai system') ? `
🤖 AI System Components:
- Intelligent Agents for task automation
- Machine Learning for predictive analytics
- Natural Language Processing for customer interactions
- Decision Engine for smart recommendations` : leadData.projectType?.includes('app') ? `
📱 Application Features:
- AI-Powered user personalization
- Real-time analytics and insights
- Automated workflow management
- Smart notifications and alerts` : `
🚀 Custom Solution:
- Tailored to your specific requirements
- Scalable architecture
- Modern technology stack
- ROI-focused implementation`}

Implementation Timeline: ${leadData.timeline === 'immediately' ? '4-6 weeks' : leadData.timeline === 'month' ? '6-8 weeks' : '8-12 weeks'}

Investment: Starting from ${leadData.budget === 'high' ? '$25,000' : leadData.budget === 'medium' ? '$15,000' : '$10,000'}

Expected Outcomes:
- 35-50% efficiency improvement
- 40-60% cost reduction
- 2x better decision-making speed
- ROI within 6-12 months

Next Steps:
1. Accept Proposal - Confirm scope and timeline
2. Project Kickoff - Begin development
3. Regular Updates - Weekly progress reports
4. Successful Launch - Deployment and training

Ready to transform your business with AI?

Best regards,
AI Consultant

Exilence Team
https://exilence.tech`
    },
    followup: {
      subject: 'Following Up - Your Project',
      body: `Hi ${leadData.name},

Just following up on your ${leadData.projectType || 'project'} inquiry from earlier this week.

I wanted to check if you've had a chance to review our proposal and if you have any questions about moving forward.

Quick Recap:
- Project: Custom ${leadData.projectType || 'solution'}
- Timeline: ${leadData.timeline || 'To be determined'}
- Investment: Starting from ${leadData.budget || '$10,000'}

Current Status:
Our team is ready to begin as soon as you give the green light. We have technical resources and expertise allocated to ensure successful delivery.

Special Offer:
If you're ready to move forward this week, we can include:
- Free 30-minute technical consultation
- Priority development slot
- Extended support period (3 months)

Questions to consider:
- Have you reviewed the proposed solution?
- Does the timeline align with your goals?
- Are there any concerns about the investment?
- Would you like to schedule a call to discuss details?

I'm here to address any questions or concerns you might have. Your success is our priority.

Looking forward to hearing from you!

Best regards,
AI Consultant

Exilence Team
https://exilence.tech`
    },
    nurture: {
      subject: 'AI Insights & Industry Trends',
      body: `Hi ${leadData.name},

I hope this email finds you well. I wanted to share some valuable AI insights and trends specific to your industry that might benefit your business.

Industry Focus: ${leadData.company || 'Your Industry'}

🔍 Key AI Trends for ${new Date().getFullYear()}:

1. **General AI & Automation**
   - 70% of businesses report efficiency gains
   - Average 40% reduction in operational costs
   - 2-3x improvement in decision-making speed

2. **Natural Language Processing**
   - Customer service automation
   - Sentiment analysis for market insights
   - Automated content generation

3. **Computer Vision & Quality Control**
   - Automated quality inspection
   - Real-time monitoring systems
   - Predictive maintenance alerts

4. **Predictive Analytics**
   - Business intelligence forecasting
   - Customer behavior prediction
   - Market trend analysis

Case Study: This Month
We helped a similar business achieve:
- 45% revenue growth through AI automation
- 60% reduction in manual processes
- 3x improvement in customer satisfaction

Free Expert Consultation:
If you're available for a complimentary 15-minute consultation, I'd be happy to discuss:
- How AI could specifically benefit your operations
- Implementation strategies for your industry
- ROI expectations and timeline
- Common challenges and solutions

Would you be interested in scheduling a brief call to explore how AI could transform your business?

Best regards,
AI Consultant

Exilence Team
https://exilence.tech`
    }
  };

  return templates[template] || templates.welcome;
};

// Check if lead qualifies for email sequence
export function qualifiesForSequence(lead: Lead, sequence: EmailSequence): boolean {
  if (!sequence.conditions) return true;
  
  // Check status conditions
  if (sequence.conditions.status && !sequence.conditions.status.includes(lead.status)) {
    return false;
  }
  
  // Check lead score conditions
  if (sequence.conditions.leadScore) {
    const { min, max } = sequence.conditions.leadScore;
    if (lead.score !== undefined && (lead.score < min! || lead.score > max!)) {
      return false;
    }
  }
  
  // Check industry conditions
  if (sequence.conditions.industry && lead.company) {
    if (!sequence.conditions.industry.includes(lead.company)) {
      return false;
    }
  }
  
  return true;
}

// Get next email sequence for lead
export function getNextSequence(lead: Lead): EmailSequence | null {
  for (const sequence of EMAIL_SEQUENCES) {
    if (qualifiesForSequence(lead, sequence)) {
      return sequence;
    }
  }
  return null;
}

// Send email (mock implementation)
async function sendEmail(to: string, subject: string, body: string): Promise<boolean> {
  try {
    console.log('📧 Sending email:', { to, subject });
    console.log('📧 Email body length:', body.length);
    
    // Mock email sending
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    console.log('✅ Email sent successfully');
    return true;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return false;
  }
}

// Process lead through automated email sequence
export async function processLeadSequence(lead: Lead): Promise<void> {
  console.log('🔄 Processing email sequence for lead:', lead.id);
  
  let currentLead = { ...lead };
  let sequenceIndex = 0;
  
  const processSequence = async () => {
    const sequence = EMAIL_SEQUENCES[sequenceIndex];
    if (!sequence || !qualifiesForSequence(currentLead, sequence)) {
      // Try next sequence
      sequenceIndex++;
      const nextSequence = getNextSequence(currentLead);
      if (nextSequence) {
        const template = getEmailTemplate(nextSequence.template, currentLead);
        await sendEmail(currentLead.email, template.subject, template.body);
        
        // Add delay before next sequence
        if (nextSequence.delayHours > 0) {
          setTimeout(processSequence, nextSequence.delayHours * 60 * 60 * 1000);
        } else {
          processSequence(); // Process immediately
        }
      } else {
        console.log('📋 Lead qualifies for no further sequences');
        return;
      }
    }
  };
  
  // Start with welcome email immediately
  const welcomeTemplate = getEmailTemplate('welcome', currentLead);
  await sendEmail(currentLead.email, welcomeTemplate.subject, welcomeTemplate.body);
  
  // Start qualification sequence after delay
  setTimeout(processSequence, EMAIL_SEQUENCES[1].delayHours * 60 * 60 * 1000);
}

// Update lead status and data
export async function updateLeadStatus(
  leadId: string,
  status: Lead['status'],
  data?: Partial<Lead>
): Promise<boolean> {
  try {
    console.log('🔄 Updating lead status:', { leadId, status, data });
    
    // In development, log update instead of database operation
    // TODO: Integrate with database
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    console.log('✅ Lead status updated:', { leadId, status });
    return true;
  } catch (error) {
    console.error('❌ Lead status update failed:', error);
    return false;
  }
}

// Get all available sequences
export function getAllSequences(): EmailSequence[] {
  return EMAIL_SEQUENCES;
}

// Get sequence by ID
export function getSequenceById(id: string): EmailSequence | null {
  return EMAIL_SEQUENCES.find(seq => seq.id === id) || null;
}

// Create custom sequence
export function createCustomSequence(sequence: Omit<EmailSequence, 'id'>): EmailSequence {
  const newSequence: EmailSequence = {
    ...sequence,
    id: `custom-${Date.now()}`
  };
  
  console.log('📝 Created custom sequence:', newSequence.id);
  return newSequence;
}

export default {
  processLeadSequence,
  updateLeadStatus,
  qualifiesForSequence,
  getNextSequence,
  getAllSequences,
  getSequenceById,
  createCustomSequence
};
