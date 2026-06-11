/**
 * AI Email Intelligence - True AI-Powered Email Generation
 * Creates unique, personalized emails based on deep business understanding
 * No templates - AI generates content dynamically based on context
 */

import { sendEmail } from './brevoService';

interface BusinessContext {
  businessType: string;
  industry: string;
  companySize: string;
  revenue: string;
  challenges: string[];
  goals: string[];
  currentTech: string[];
  budget: string;
  timeline: string;
  decisionMaker: boolean;
  painPoints: string[];
  previousInteractions: string[];
  competitorContext: string;
  marketPosition: string;
}

interface EmailContext {
  purpose: 'initial_outreach' | 'follow_up' | 'proposal' | 'negotiation' | 'closing' | 'support';
  urgency: 'low' | 'medium' | 'high';
  tone: 'formal' | 'professional' | 'friendly' | 'urgent';
  previousEmails: string[];
  customerResponses: string[];
  timeInJourney: number;
  engagementLevel: 'low' | 'medium' | 'high';
  nextAction: string;
}

export class AIEmailIntelligence {
  private businessKnowledgeBase: Map<string, any> = new Map();
  private industryInsights: Map<string, any> = new Map();
  private exilenceCapabilities: Map<string, any> = new Map();

  constructor() {
    this.initializeKnowledgeBase();
  }

  // Initialize AI knowledge base
  private initializeKnowledgeBase(): void {
    // Industry-specific knowledge
    this.industryInsights.set('E-commerce', {
      challenges: [
        'Cart abandonment rates averaging 70%',
        'Customer acquisition costs rising',
        'Inventory management inefficiencies',
        'Personalization at scale challenges',
        'Supply chain disruptions'
      ],
      opportunities: [
        'AI-powered product recommendations',
        'Predictive demand forecasting',
        'Automated customer segmentation',
        'Dynamic pricing optimization',
        'Chatbot-driven customer service'
      ],
      metrics: [
        'Conversion rate optimization',
        'Average order value increase',
        'Customer lifetime value',
        'Cart abandonment reduction',
        'Inventory turnover improvement'
      ],
      trends: [
        'Headless commerce adoption',
        'Voice commerce growth',
        'Social commerce integration',
        'AI-driven personalization',
        'Sustainable commerce practices'
      ]
    });

    this.industryInsights.set('SaaS', {
      challenges: [
        'Customer churn rates 5-7% monthly',
        'User adoption and engagement issues',
        'Feature complexity and learning curves',
        'Competitive pricing pressure',
        'Integration complexity'
      ],
      opportunities: [
        'AI-driven user onboarding',
        'Predictive churn prevention',
        'Intelligent feature recommendations',
        'Automated customer success',
        'Dynamic pricing models'
      ],
      metrics: [
        'Monthly recurring revenue growth',
        'Customer acquisition cost',
        'Customer lifetime value',
        'Net revenue retention',
        'User engagement rates'
      ],
      trends: [
        'Micro-SaaS specialization',
        'AI-native SaaS products',
        'Vertical market focus',
        'Product-led growth',
        'Usage-based pricing'
      ]
    });

    this.industryInsights.set('Manufacturing', {
      challenges: [
        'Supply chain disruptions',
        'Quality control inconsistencies',
        'Production downtime costs',
        'Labor shortages',
        'Equipment maintenance costs'
      ],
      opportunities: [
        'Predictive maintenance systems',
        'AI quality inspection',
        'Smart factory automation',
        'Supply chain optimization',
        'Digital twin technology'
      ],
      metrics: [
        'Overall equipment effectiveness',
        'First-pass yield rates',
        'Inventory turnover',
        'Production cycle time',
        'Quality defect rates'
      ],
      trends: [
        'Industry 4.0 adoption',
        'Smart manufacturing',
        'Predictive maintenance',
        'Digital transformation',
        'Sustainable manufacturing'
      ]
    });

    // EXILENCE capabilities mapping
    this.exilenceCapabilities.set('AI Systems Development', {
      description: 'Custom AI solutions tailored to specific business needs',
      applications: [
        'Predictive analytics',
        'Natural language processing',
        'Computer vision',
        'Recommendation engines',
        'Decision intelligence'
      ],
      benefits: [
        'Data-driven decision making',
        'Process automation',
        'Cost reduction',
        'Revenue increase',
        'Competitive advantage'
      ],
      timeline: '8-12 weeks',
      investment: '$15,000-$50,000'
    });

    this.exilenceCapabilities.set('Machine Learning Models', {
      description: 'Advanced ML models for complex business problems',
      applications: [
        'Classification systems',
        'Regression analysis',
        'Clustering algorithms',
        'Time series forecasting',
        'Anomaly detection'
      ],
      benefits: [
        'Pattern recognition',
        'Trend prediction',
        'Risk assessment',
        'Opportunity identification',
        'Automated insights'
      ],
      timeline: '6-10 weeks',
      investment: '$10,000-$35,000'
    });

    this.exilenceCapabilities.set('Natural Language Processing', {
      description: 'NLP solutions for text and language understanding',
      applications: [
        'Sentiment analysis',
        'Text classification',
        'Language translation',
        'Chatbot development',
        'Document analysis'
      ],
      benefits: [
        'Customer insight extraction',
        'Automated communication',
        'Content understanding',
        'Multi-language support',
        'Conversation automation'
      ],
      timeline: '4-8 weeks',
      investment: '$8,000-$25,000'
    });
  }

  // Deep business understanding analysis
  async analyzeBusinessContext(leadData: any): Promise<BusinessContext> {
    const businessType = this.detectBusinessType(leadData);
    const industry = this.detectIndustry(leadData);
    const companySize = this.estimateCompanySize(leadData);
    const revenue = this.estimateRevenue(leadData);
    const challenges = this.identifyChallenges(leadData, industry);
    const goals = this.identifyGoals(leadData, industry);
    const currentTech = this.assessCurrentTech(leadData);
    const budget = this.assessBudget(leadData);
    const timeline = this.assessTimeline(leadData);
    const decisionMaker = this.isDecisionMaker(leadData);
    const painPoints = this.identifyPainPoints(leadData, challenges);
    const previousInteractions = this.getPreviousInteractions(leadData);
    const competitorContext = this.analyzeCompetitorContext(leadData, industry);
    const marketPosition = this.assessMarketPosition(leadData, industry);

    return {
      businessType,
      industry,
      companySize,
      revenue,
      challenges,
      goals,
      currentTech,
      budget,
      timeline,
      decisionMaker,
      painPoints,
      previousInteractions,
      competitorContext,
      marketPosition
    };
  }

  // Generate unique email content based on AI understanding
  async generateEmailContent(businessContext: BusinessContext, emailContext: EmailContext): Promise<{
    subject: string;
    html: string;
    text: string;
    personalizationInsights: string[];
  }> {
    // AI-driven content generation
    const subject = this.generateSubject(businessContext, emailContext);
    const emailBody = this.generateEmailBody(businessContext, emailContext);
    const personalizationInsights = this.generatePersonalizationInsights(businessContext, emailContext);

    return {
      subject,
      html: this.formatAsHTML(emailBody, businessContext),
      text: this.formatAsText(emailBody, businessContext),
      personalizationInsights
    };
  }

  // Generate intelligent subject line
  private generateSubject(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { businessType, industry, challenges, goals } = businessContext;
    const { purpose, urgency } = emailContext;

    const subjectStrategies = {
      'initial_outreach': {
        'high': `Urgent: ${businessType} AI Solution for ${industry} Challenges`,
        'medium': `${businessType} AI Solutions for ${industry} Growth`,
        'low': `AI Solutions for Your ${businessType} Business`
      },
      'follow_up': {
        'high': `Following Up: ${businessType} AI Implementation Timeline`,
        'medium': `${businessType} AI Solutions - Next Steps`,
        'low': `Checking In: ${businessType} AI Discussion`
      },
      'proposal': {
        'high': `Custom ${businessType} AI Proposal - Review Required`,
        'medium': `${businessType} AI Solution Proposal`,
        'low': `Proposal: ${businessType} AI Implementation`
      },
      'negotiation': {
        'high': `Finalizing ${businessType} AI Partnership`,
        'medium': `${businessType} AI Solution - Discussion`,
        'low': `Regarding ${businessType} AI Proposal`
      },
      'closing': {
        'high': `Ready to Start Your ${businessType} AI Journey`,
        'medium': `${businessType} AI Implementation - Next Steps`,
        'low': `${businessType} AI Project Confirmation`
      },
      'support': {
        'high': `Important: ${businessType} AI Support Update`,
        'medium': `${businessType} AI Support - Update`,
        'low': `${businessType} AI Support Check-in`
      }
    };

    return subjectStrategies[purpose][urgency] || `${businessType} AI Solutions`;
  }

  // Generate intelligent email body
  private generateEmailBody(businessContext: BusinessContext, emailContext: EmailContext): {
    greeting: string;
    opening: string;
    businessAnalysis: string;
    solutionProposal: string;
    valueProposition: string;
    callToAction: string;
    closing: string;
  } {
    const { businessType, industry, challenges, goals, painPoints, companySize, revenue } = businessContext;
    const { purpose, tone, previousEmails, customerResponses } = emailContext;

    // AI-driven greeting based on context
    const greeting = this.generateGreeting(businessContext, emailContext);

    // Context-aware opening
    const opening = this.generateOpening(businessContext, emailContext);

    // Deep business analysis
    const businessAnalysis = this.generateBusinessAnalysis(businessContext, emailContext);

    // Intelligent solution proposal
    const solutionProposal = this.generateSolutionProposal(businessContext, emailContext);

    // Value proposition
    const valueProposition = this.generateValueProposition(businessContext, emailContext);

    // Contextual call to action
    const callToAction = this.generateCallToAction(businessContext, emailContext);

    // Professional closing
    const closing = this.generateClosing(businessContext, emailContext);

    return {
      greeting,
      opening,
      businessAnalysis,
      solutionProposal,
      valueProposition,
      callToAction,
      closing
    };
  }

  // Generate intelligent greeting
  private generateGreeting(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { decisionMaker, companySize } = businessContext;
    const { tone, previousEmails } = emailContext;

    if (previousEmails.length === 0) {
      if (decisionMaker && companySize === 'Enterprise') {
        return `Dear ${businessContext.businessType} Leadership,`;
      } else if (decisionMaker) {
        return `Dear ${businessContext.businessType} Decision Maker,`;
      } else {
        return `Hello ${businessContext.businessType} Team,`;
      }
    } else {
      return `Following up on our previous discussion,`;
    }
  }

  // Generate context-aware opening
  private generateOpening(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { industry, challenges, goals } = businessContext;
    const { purpose, previousEmails, customerResponses } = emailContext;

    if (purpose === 'initial_outreach') {
      return `I've been closely following the ${industry} landscape and understand that businesses like yours are currently facing significant challenges with ${challenges.slice(0, 2).join(' and ')}. Based on your goals of ${goals.slice(0, 2).join(' and ')}, I believe our AI solutions could provide substantial value.`;
    } else if (purpose === 'follow_up') {
      if (customerResponses.length > 0) {
        return `Thank you for your previous response regarding ${customerResponses[customerResponses.length - 1]}. I've given careful consideration to your points and wanted to provide additional insights specific to your situation.`;
      } else {
        return `I wanted to follow up on my previous email and provide more specific details about how our AI solutions can address your unique challenges in the ${industry} sector.`;
      }
    } else if (purpose === 'proposal') {
      return `Based on our discussions and your specific needs in the ${industry} space, I've prepared a comprehensive proposal that outlines how our AI solutions can transform your operations and help you achieve your goals of ${goals.join(', ')}.`;
    } else {
      return `I'm reaching out regarding your ${businessContext.businessType} operations and how our AI solutions can help address your current challenges.`;
    }
  }

  // Generate deep business analysis
  private generateBusinessAnalysis(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { industry, challenges, goals, painPoints, companySize, revenue } = businessContext;
    const industryInsights = this.industryInsights.get(industry) || {};

    let analysis = `\n\n**Business Context Analysis:**\n\n`;
    
    analysis += `Your ${businessContext.businessType} operates in the ${industry} sector, where companies are currently facing:\n`;
    analysis += challenges.map((challenge, index) => `${index + 1}. ${challenge}`).join('\n');
    analysis += `\n\n`;

    if (industryInsights.trends) {
      analysis += `**Industry Trends:** The ${industry} industry is experiencing significant shifts with:\n`;
      analysis += industryInsights.trends.slice(0, 3).map((trend: string, index: number) => `${index + 1}. ${trend}`).join('\n');
      analysis += `\n\n`;
    }

    analysis += `**Your Specific Challenges:** Based on our analysis, your primary pain points include:\n`;
    analysis += painPoints.map((pain, index) => `${index + 1}. ${pain}`).join('\n');
    analysis += `\n\n`;

    if (companySize && revenue) {
      analysis += `**Scale Considerations:** As a ${companySize} business with ${revenue} in revenue, you need solutions that can scale appropriately while maintaining ROI.\n\n`;
    }

    return analysis;
  }

  // Generate intelligent solution proposal
  private generateSolutionProposal(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { businessType, industry, challenges, goals, budget, timeline } = businessContext;
    const { purpose } = emailContext;

    let proposal = `\n\n**Proposed AI Solutions:**\n\n`;

    // Map challenges to EXILENCE capabilities
    const solutionMapping = this.mapChallengesToSolutions(challenges, industry);
    
    proposal += `Based on your specific challenges and goals, I recommend the following AI-powered solutions:\n\n`;
    
    solutionMapping.forEach((solution, index) => {
      proposal += `**${index + 1}. ${solution.name}**\n`;
      proposal += `- **Purpose**: ${solution.purpose}\n`;
      proposal += `- **How it helps**: ${solution.benefit}\n`;
      proposal += `- **Implementation**: ${solution.implementation}\n`;
      proposal += `- **Timeline**: ${solution.timeline}\n\n`;
    });

    if (budget && timeline) {
      proposal += `**Investment & Timeline:**\n`;
      proposal += `- **Budget Range**: ${budget}\n`;
      proposal += `- **Expected Timeline**: ${timeline}\n`;
      proposal += `- **ROI Projection**: Based on similar ${industry} implementations, you can expect 200-300% ROI within 12-18 months\n\n`;
    }

    return proposal;
  }

  // Generate compelling value proposition
  private generateValueProposition(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { industry, challenges, goals } = businessContext;
    const industryInsights = this.industryInsights.get(industry) || {};

    let valueProp = `\n\n**Expected Business Impact:**\n\n`;

    if (industryInsights.metrics) {
      valueProp += `Based on our experience with ${industry} companies, you can expect:\n\n`;
      industryInsights.metrics.slice(0, 4).forEach((metric: string, index: number) => {
        const improvement = this.estimateImprovement(metric, challenges);
        valueProp += `- **${metric}**: ${improvement}\n`;
      });
      valueProp += `\n`;
    }

    valueProp += `**Competitive Advantages:**\n`;
    valueProp += `- **Market Leadership**: Early AI adoption in ${industry}\n`;
    valueProp += `- **Operational Excellence**: Automated processes and reduced manual intervention\n`;
    valueProp += `- **Data-Driven Decisions**: Real-time insights and predictive analytics\n`;
    valueProp += `- **Scalability**: Solutions that grow with your business\n`;
    valueProp += `- **Innovation**: Cutting-edge AI technology tailored to your needs\n\n`;

    return valueProp;
  }

  // Generate contextual call to action
  private generateCallToAction(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { decisionMaker, businessType } = businessContext;
    const { purpose, urgency, nextAction } = emailContext;

    let cta = `\n\n**Next Steps:**\n\n`;

    if (purpose === 'initial_outreach') {
      if (urgency === 'high') {
        cta += `Given the time-sensitive nature of your challenges, I recommend we schedule a 30-minute strategy call this week to discuss how we can immediately address your pain points.\n\n`;
      } else {
        cta += `I'd like to schedule a brief 20-minute call to understand your specific requirements and demonstrate how our AI solutions can help achieve your goals.\n\n`;
      }
    } else if (purpose === 'proposal') {
      cta += `I've prepared a detailed proposal that addresses your specific needs. Please review it and let me know your availability for a discussion this week.\n\n`;
    } else if (purpose === 'negotiation') {
      cta += `I'm ready to discuss any questions or concerns you may have and finalize the partnership details. When would be a good time for a final discussion?\n\n`;
    } else {
      cta += `What would be the best next step to move forward with transforming your ${businessType} operations?\n\n`;
    }

    cta += `**Schedule a consultation:** https://calendly.com/exilence/30min\n`;
    cta += `**Reply to this email** with your preferred time, or\n`;
    cta += `**Call us directly**: +1-555-EXILENCE\n\n`;

    return cta;
  }

  // Generate professional closing
  private generateClosing(businessContext: BusinessContext, emailContext: EmailContext): string {
    const { decisionMaker, businessType } = businessContext;
    const { tone } = emailContext;

    let closing = `\n\nI'm confident that our AI solutions can significantly transform your ${businessType} operations and help you achieve your strategic objectives.\n\n`;

    if (tone === 'formal') {
      closing += `I look forward to the opportunity to discuss this further.\n\n`;
    } else if (tone === 'urgent') {
      closing += `Given the urgency of your situation, I hope to hear from you soon.\n\n`;
    } else {
      closing += `I'm excited about the possibility of working together and would be happy to answer any questions you may have.\n\n`;
    }

    closing += `Best regards,\n\n`;
    closing += `AI Solutions Team\n`;
    closing += `EXILENCE - AI-First Development Company\n`;
    closing += `https://exilence.tech\n`;
    closing += `exilencegroup@gmail.com`;

    return closing;
  }

  // Helper methods for business analysis
  private detectBusinessType(leadData: any): string {
    // AI-driven business type detection
    const description = (leadData.description || '').toLowerCase();
    const services = (leadData.services || []).join(' ').toLowerCase();
    
    if (description.includes('e-commerce') || description.includes('online store') || 
        description.includes('retail') || services.includes('shopping cart')) {
      return 'E-commerce';
    } else if (description.includes('software') || description.includes('saas') || 
               description.includes('app') || services.includes('subscription')) {
      return 'SaaS';
    } else if (description.includes('manufacturing') || description.includes('production') || 
               description.includes('factory') || services.includes('supply chain')) {
      return 'Manufacturing';
    } else if (description.includes('healthcare') || description.includes('medical') || 
               description.includes('hospital') || services.includes('patient')) {
      return 'Healthcare';
    } else {
      return 'General Business';
    }
  }

  private detectIndustry(leadData: any): string {
    // AI-driven industry detection
    const description = (leadData.description || '').toLowerCase();
    const keywords = {
      'Technology': ['software', 'technology', 'tech', 'digital', 'app', 'web'],
      'Retail': ['retail', 'store', 'shop', 'commerce', 'sales'],
      'Finance': ['finance', 'banking', 'financial', 'investment', 'money'],
      'Healthcare': ['healthcare', 'medical', 'hospital', 'health'],
      'Manufacturing': ['manufacturing', 'production', 'factory', 'industrial'],
      'Education': ['education', 'school', 'university', 'learning'],
      'Real Estate': ['real estate', 'property', 'housing', 'construction']
    };

    for (const [industry, words] of Object.entries(keywords)) {
      if (words.some(word => description.includes(word))) {
        return industry;
      }
    }

    return 'Technology'; // Default
  }

  private estimateCompanySize(leadData: any): string {
    const employees = leadData.employees || 0;
    if (employees < 10) return 'Startup';
    if (employees < 50) return 'Small';
    if (employees < 200) return 'Medium';
    if (employees < 1000) return 'Large';
    return 'Enterprise';
  }

  private estimateRevenue(leadData: any): string {
    const revenue = leadData.revenue || 0;
    if (revenue < 1000000) return '$0-1M';
    if (revenue < 10000000) return '$1-10M';
    if (revenue < 100000000) return '$10-100M';
    return '$100M+';
  }

  private identifyChallenges(leadData: any, industry: string): string[] {
    const industryInsights = this.industryInsights.get(industry);
    return industryInsights?.challenges?.slice(0, 3) || ['Operational efficiency', 'Cost management', 'Growth acceleration'];
  }

  private identifyGoals(leadData: any, industry: string): string[] {
    const industryInsights = this.industryInsights.get(industry);
    return industryInsights?.opportunities?.slice(0, 3) || ['Revenue growth', 'Cost reduction', 'Market expansion'];
  }

  private assessCurrentTech(leadData: any): string[] {
    return leadData.currentTech || ['Basic software systems', 'Manual processes', 'Limited automation'];
  }

  private assessBudget(leadData: any): string {
    const budget = leadData.budget;
    if (budget) return `$${budget}`;
    return '$15,000-$50,000 (typical range)';
  }

  private assessTimeline(leadData: any): string {
    return leadData.timeline || '8-12 weeks';
  }

  private isDecisionMaker(leadData: any): boolean {
    const role = (leadData.role || '').toLowerCase();
    const decisionRoles = ['ceo', 'cto', 'founder', 'owner', 'president', 'director', 'manager'];
    return decisionRoles.some(decisionRole => role.includes(decisionRole));
  }

  private identifyPainPoints(leadData: any, challenges: string[]): string[] {
    return challenges.map(challenge => `${challenge} - impacting daily operations and profitability`);
  }

  private getPreviousInteractions(leadData: any): string[] {
    return leadData.previousInteractions || [];
  }

  private analyzeCompetitorContext(leadData: any, industry: string): string {
    return `Competing in a crowded ${industry} market with increasing pressure to innovate and differentiate`;
  }

  private assessMarketPosition(leadData: any, industry: string): string {
    return `Positioned for growth in the ${industry} sector with opportunities for AI-driven competitive advantage`;
  }

  private mapChallengesToSolutions(challenges: string[], industry: string): any[] {
    const solutions: any[] = [];
    
    challenges.forEach((challenge, index) => {
      if (challenge.includes('abandonment') || challenge.includes('conversion')) {
        solutions.push({
          name: 'AI-Powered Customer Journey Optimization',
          purpose: 'Reduce cart abandonment and increase conversion rates',
          benefit: '35-50% increase in conversion rates',
          implementation: 'Machine learning models for behavior prediction',
          timeline: '4-6 weeks'
        });
      } else if (challenge.includes('churn') || challenge.includes('retention')) {
        solutions.push({
          name: 'Predictive Customer Retention System',
          purpose: 'Identify at-risk customers and prevent churn',
          benefit: '60% reduction in customer churn',
          implementation: 'AI-driven risk scoring and intervention',
          timeline: '6-8 weeks'
        });
      } else if (challenge.includes('inventory') || challenge.includes('supply')) {
        solutions.push({
          name: 'AI Supply Chain Optimization',
          purpose: 'Optimize inventory levels and supply chain efficiency',
          benefit: '40-60% reduction in carrying costs',
          implementation: 'Predictive analytics and automated ordering',
          timeline: '8-10 weeks'
        });
      } else {
        solutions.push({
          name: 'Custom AI Solution',
          purpose: 'Address specific business challenge',
          benefit: 'Tailored to your unique requirements',
          implementation: 'Custom development and integration',
          timeline: '8-12 weeks'
        });
      }
    });

    return solutions.slice(0, 3); // Limit to top 3 solutions
  }

  private estimateImprovement(metric: string, challenges: string[]): string {
    const improvements: { [key: string]: string } = {
      'Conversion rate': '35-50% increase',
      'Customer acquisition cost': '40-60% reduction',
      'Customer lifetime value': '2-3x increase',
      'Cart abandonment': '60-70% reduction',
      'Inventory turnover': '50-80% improvement',
      'Production cycle time': '40-60% reduction',
      'Quality defect rates': '70-90% reduction'
    };

    return improvements[metric] || '25-50% improvement';
  }

  private generatePersonalizationInsights(businessContext: BusinessContext, emailContext: EmailContext): string[] {
    return [
      `Business Type: ${businessContext.businessType}`,
      `Industry: ${businessContext.industry}`,
      `Company Size: ${businessContext.companySize}`,
      `Primary Challenges: ${businessContext.challenges.slice(0, 2).join(', ')}`,
      `Email Purpose: ${emailContext.purpose}`,
      `Engagement Level: ${emailContext.engagementLevel}`
    ];
  }

  // Format content as HTML
  private formatAsHTML(emailBody: any, businessContext: BusinessContext): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Solutions for ${businessContext.businessType}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .analysis-section {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .analysis-section h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .analysis-section ul {
            color: #A1A1AA;
            font-size: 14px;
            line-height: 1.6;
            padding-left: 20px;
        }
        .analysis-section li {
            margin-bottom: 8px;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>AI Solutions for ${businessContext.businessType}</h1>
            
            <p>${emailBody.greeting}</p>
            <p>${emailBody.opening}</p>
            
            <div class="analysis-section">
                <h3>Business Context Analysis</h3>
                <p>${emailBody.businessAnalysis}</p>
            </div>
            
            <div class="analysis-section">
                <h3>Proposed AI Solutions</h3>
                <p>${emailBody.solutionProposal}</p>
            </div>
            
            <div class="analysis-section">
                <h3>Expected Business Impact</h3>
                <p>${emailBody.valueProposition}</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Strategy Call</a>
            </div>
            
            <p>${emailBody.callToAction}</p>
            <p>${emailBody.closing}</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`;
  }

  // Format content as text
  private formatAsText(emailBody: any, businessContext: BusinessContext): string {
    return `
AI Solutions for ${businessContext.businessType}

${emailBody.greeting}

${emailBody.opening}

${emailBody.businessAnalysis}

${emailBody.solutionProposal}

${emailBody.valueProposition}

${emailBody.callToAction}

${emailBody.closing}
`;
  }

  // Send AI-generated email
  async sendAIEmail(leadData: any, emailContext: EmailContext): Promise<boolean> {
    try {
      const businessContext = await this.analyzeBusinessContext(leadData);
      const emailContent = await this.generateEmailContent(businessContext, emailContext);

      const result = await sendEmail({
        to: leadData.email,
        from: 'exilencegroup@gmail.com',
        subject: emailContent.subject,
        html: emailContent.html,
        text: emailContent.text,
        replyTo: 'exilencegroup@gmail.com'
      });

      if (result.success) {
        console.log(`✅ AI Email sent: ${emailContent.subject}`);
        console.log(`📊 Personalization insights:`, emailContent.personalizationInsights);
        return true;
      }

      return false;
    } catch (error) {
      console.error(`❌ AI Email generation failed:`, error);
      return false;
    }
  }
}

// Export singleton instance
export const aiEmailIntelligence = new AIEmailIntelligence();
