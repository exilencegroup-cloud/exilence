/**
 * Email Path Automation - AI-Powered Customer Journey
 * Automatically determines email paths based on customer behavior and business context
 */

import { getCustomerJourneyEmailTemplate } from './customerJourneyTemplates';
import { analyzeBusinessContext, getEmailPath } from './customerJourneyTemplates';
import { sendEmail } from './brevoService';
import { appBaseUrl, buildBrandedEmail, escapeHtml, stripHtmlToText } from './brandSystem';

interface CustomerBehavior {
  emailOpens: number;
  linkClicks: number;
  lastInteraction: string;
  engagementLevel: 'high' | 'medium' | 'low';
  journeyStage: string;
  preferredContent: string[];
  timeInStage: number;
}

interface EmailPathConfig {
  trigger: string;
  condition: string;
  action: string;
  timing: string;
  personalization: string;
  nextStage: string;
}

function renderJourneyBody(content: string) {
  return escapeHtml(content)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export class EmailPathAutomation {
  private behaviorData: Map<string, CustomerBehavior> = new Map();
  private pathConfigs: Map<string, EmailPathConfig[]> = new Map();

  constructor() {
    this.initializePathConfigs();
  }

  // Initialize automated email path configurations
  private initializePathConfigs(): void {
    this.pathConfigs.set('awareness', [
      {
        trigger: 'lead_created',
        condition: 'new_lead',
        action: 'send_awareness_email',
        timing: 'immediate',
        personalization: 'industry_and_business_type',
        nextStage: 'consideration'
      },
      {
        trigger: 'no_response_24h',
        condition: 'low_engagement',
        action: 'send_case_study_email',
        timing: '24_hours',
        personalization: 'industry_specific_success_story',
        nextStage: 'consideration'
      }
    ]);

    this.pathConfigs.set('consideration', [
      {
        trigger: 'showing_interest',
        condition: 'showing_interest',
        action: 'send_detailed_proposal',
        timing: 'immediate',
        personalization: 'business_specific_solutions',
        nextStage: 'decision'
      },
      {
        trigger: 'evaluating_options',
        condition: 'evaluating_options',
        action: 'send_roi_analysis',
        timing: '24_hours',
        personalization: 'roi_focused_content',
        nextStage: 'decision'
      }
    ]);

    this.pathConfigs.set('decision', [
      {
        trigger: 'decision_pending',
        condition: 'decision_pending',
        action: 'send_urgency_email',
        timing: '48_hours',
        personalization: 'scarcity_and_timeline',
        nextStage: 'purchase'
      },
      {
        trigger: 'purchase_confirmed',
        condition: 'purchase_confirmed',
        action: 'send_onboarding_sequence',
        timing: 'immediate',
        personalization: 'onboarding_content',
        nextStage: 'retention'
      }
    ]);

    this.pathConfigs.set('retention', [
      {
        trigger: 'implementation_phase',
        condition: 'implementation_phase',
        action: 'send_progress_updates',
        timing: 'weekly',
        personalization: 'implementation_specific',
        nextStage: 'retention'
      },
      {
        trigger: 'post_purchase',
        condition: 'post_purchase',
        action: 'send_results_email',
        timing: 'monthly',
        personalization: 'results_focused',
        nextStage: 'retention'
      },
      {
        trigger: 'retention_risk',
        condition: 'retention_risk',
        action: 'send_value_addition',
        timing: '30_days',
        personalization: 'value_addition_content',
        nextStage: 'retention'
      }
    ]);
  }

  // Track customer behavior
  trackBehavior(leadId: string, behavior: Partial<CustomerBehavior>): void {
    const current = this.behaviorData.get(leadId) || {
      emailOpens: 0,
      linkClicks: 0,
      lastInteraction: new Date().toISOString(),
      engagementLevel: 'medium',
      journeyStage: 'awareness',
      preferredContent: [],
      timeInStage: 0
    };

    this.behaviorData.set(leadId, { ...current, ...behavior });
  }

  // Get customer behavior
  getBehavior(leadId: string): CustomerBehavior | null {
    return this.behaviorData.get(leadId) || null;
  }

  // Update behavior data
  updateBehavior(leadId: string, updates: Partial<CustomerBehavior>): void {
    const current = this.behaviorData.get(leadId);
    if (current) {
      this.behaviorData.set(leadId, { ...current, ...updates });
    }
  }

  // Determine email path based on behavior and context
  determineEmailPath(lead: any): EmailPathConfig | null {
    const behavior = this.getBehavior(lead.id);
    const businessContext = analyzeBusinessContext(lead);
    const journeyStage = behavior?.journeyStage || 'awareness';

    const paths = this.pathConfigs.get(journeyStage) || [];
    
    for (const path of paths) {
      if (this.evaluateCondition(path.condition, lead, behavior, businessContext)) {
        return path;
      }
    }

    return null;
  }

  // Evaluate path conditions
  private evaluateCondition(condition: string, lead: any, behavior: CustomerBehavior | null, businessContext: any): boolean {
    switch (condition) {
      case 'new_lead':
        return !behavior || behavior.journeyStage === 'awareness';
      
      case 'low_engagement':
        return !!(behavior && behavior.engagementLevel === 'low' && behavior.timeInStage > 24);
      
      case 'showing_interest':
        return !!(behavior && behavior.linkClicks > 0 && behavior.engagementLevel === 'medium');
      
      case 'high_engagement':
        return !!(behavior && behavior.engagementLevel === 'high' && behavior.emailOpens > 2);
      
      case 'evaluating_options':
        return !!(behavior && behavior.lastInteraction.includes('proposal_viewed'));
      
      case 'decision_pending':
        return !!(behavior && behavior.timeInStage > 48);
      
      case 'purchase_confirmed':
        return lead.status === 'customer';
      
      case 'implementation_phase':
        return lead.status === 'implementation';
      
      case 'post_purchase':
        return !!(behavior && behavior.timeInStage > 168); // 7 days
      
      case 'retention_risk':
        return !!(behavior && behavior.engagementLevel === 'low' && behavior.timeInStage > 720); // 30 days
      
      default:
        return false;
    }
  }

  // Execute automated email path
  async executeEmailPath(lead: any, trigger: string): Promise<boolean> {
    try {
      const behavior = this.getBehavior(lead.id);
      const businessContext = analyzeBusinessContext(lead);
      const emailPath = this.determineEmailPath(lead);

      if (!emailPath) {
        console.warn(`No email path found for lead ${lead.id} with trigger ${trigger}`);
        return false;
      }

      // Get appropriate template based on journey stage
      const template = getCustomerJourneyEmailTemplate(lead, emailPath.nextStage as any);

      // Apply personalization based on path configuration
      const personalizedContent = this.applyPersonalization(template, emailPath.personalization, lead, businessContext);
      const textContent = personalizedContent.text || stripHtmlToText(personalizedContent.html || '');
      const brandedContent = buildBrandedEmail({
        subject: personalizedContent.subject,
        title: personalizedContent.subject,
        preheader: `A personalized ${emailPath.nextStage} note from Exilence.`,
        eyebrow: 'Customer journey automation',
        recipientName: lead.name,
        bodyHtml: renderJourneyBody(textContent),
        cta: {
          label: 'Book Strategy Call',
          url: `${appBaseUrl().replace(/\/$/, '')}/meet`,
        },
        footerNote: 'You are receiving this because you started a conversation with Exilence.',
      });

      // Send email
      const result = await sendEmail({
        to: lead.email,
        from: 'exilencegroup@gmail.com',
        subject: brandedContent.subject,
        html: brandedContent.html,
        text: brandedContent.text,
        replyTo: 'exilencegroup@gmail.com'
      });

      if (result.success) {
        // Update behavior tracking
        this.updateBehavior(lead.id, {
          lastInteraction: new Date().toISOString(),
          journeyStage: emailPath.nextStage,
          timeInStage: behavior ? behavior.timeInStage + 1 : 1
        });

        console.log(`✅ Email path executed: ${emailPath.action} for lead ${lead.id}`);
        return true;
      }

      return false;
    } catch (error) {
      console.error(`❌ Email path execution failed:`, error);
      return false;
    }
  }

  // Apply AI-powered personalization
  private applyPersonalization(template: any, personalizationType: string, lead: any, businessContext: any): any {
    const personalizationStrategies: { [key: string]: () => any } = {
      'industry_and_business_type': () => {
        // Personalize based on industry and business type
        return {
          subject: `${businessContext.businessType} AI Solutions - ${businessContext.industry} Industry Focus`,
          html: template.html.replace(/\${businessType}/g, businessContext.businessType)
                       .replace(/\${industry}/g, businessContext.industry),
          text: template.text.replace(/\${businessType}/g, businessContext.businessType)
                     .replace(/\${industry}/g, businessContext.industry)
        };
      },
      
      'industry_specific_success_story': () => {
        // Add industry-specific success stories
        const successStories = this.getIndustrySuccessStories(businessContext.industry);
        return {
          subject: `How ${businessContext.businessType} Companies Like Yours Are Succeeding`,
          html: template.html.replace('<p>Based on your</p>', `<p>Based on your ${businessContext.industry} background, here's how ${businessContext.businessType} companies like yours are succeeding:</p><ul>${successStories.map((story: any) => `<li>${story}</li>`).join('')}</ul>`),
          text: template.text.replace('Based on your', `Based on your ${businessContext.industry} background, here's how ${businessContext.businessType} companies like yours are succeeding:\n\n${successStories.map((story: any) => `- ${story}`).join('\n')}`)
        };
      },
      
      'business_specific_solutions': () => {
        // Personalize solutions for specific business type
        return {
          subject: `Custom ${businessContext.businessType} AI Solutions`,
          html: template.html.replace(/general/gi, businessContext.businessType.toLowerCase()),
          text: template.text.replace(/general/gi, businessContext.businessType.toLowerCase())
        };
      },
      
      'roi_focused_content': () => {
        // Add ROI-focused content
        return {
          subject: `ROI Analysis: ${businessContext.businessType} AI Investment`,
          html: template.html.replace('<p>Following our</p>', `<p>Following our detailed analysis, here's ROI you can expect from your ${businessContext.businessType} AI investment:</p><ul>${businessContext.benefits.map((benefit: any) => `<li>${benefit}</li>`).join('')}</ul>`),
          text: template.text.replace('Following our', `Following our detailed analysis, here's ROI you can expect from your ${businessContext.businessType} AI investment:\n\n${businessContext.benefits.map((benefit: any) => `- ${benefit}`).join('\n')}`)
        };
      },
      
      'competitive_comparison': () => {
        // Add competitive comparison content
        return {
          subject: `Why Choose EXILENCE for Your ${businessContext.businessType} AI Needs`,
          html: template.html.replace('<p>Thank you</p>', `<p>When comparing ${businessContext.businessType} AI solutions, EXILENCE stands out with:</p><ul><li>Industry-specific expertise</li><li>Proven results</li><li>Better ROI</li><li>Ongoing support</li></ul>`),
          text: template.text.replace('Thank you', `When comparing ${businessContext.businessType} AI solutions, EXILENCE stands out with:\n\n- Industry-specific expertise\n- Proven results\n- Better ROI\n- Ongoing support`)
        };
      },
      
      'scarcity_and_timeline': () => {
        // Add urgency with scarcity and timeline
        return {
          subject: `Limited Time: ${businessContext.businessType} AI Solution`,
          html: template.html.replace('<p>Thank you</p>', `<p>This ${businessContext.businessType} AI solution is in high demand. Current implementation timeline is 8-12 weeks due to limited availability.</p><p><strong>Act now to secure your spot.</strong></p>`),
          text: template.text.replace('Thank you', `This ${businessContext.businessType} AI solution is in high demand. Current implementation timeline is 8-12 weeks due to limited availability.\n\nAct now to secure your spot.`)
        };
      },
      
      'onboarding_content': () => {
        // Add onboarding-specific content
        return {
          subject: `Welcome! Your ${businessContext.businessType} AI Journey Begins`,
          html: template.html.replace('<p>Thank you</p>', `<p>Welcome to EXILENCE family! Your ${businessContext.businessType} AI journey begins now.</p><p>Here's your onboarding checklist:</p><ul><li>Dashboard access</li><li>Team introduction</li><li>Implementation timeline</li><li>Success metrics</li></ul>`),
          text: template.text.replace('Thank you', `Welcome to EXILENCE family! Your ${businessContext.businessType} AI journey begins now.\n\nHere's your onboarding checklist:\n- Dashboard access\n- Team introduction\n- Implementation timeline\n- Success metrics`)
        };
      },
      
      'implementation_specific': () => {
        // Add implementation-specific content
        return {
          subject: `${businessContext.businessType} AI Implementation Update`,
          html: template.html.replace('<p>Thank you</p>', `<p>Your ${businessContext.businessType} AI implementation is progressing well. Current status: Phase ${Math.floor(Math.random() * 3) + 1} of 3.</p><p>Next milestone: ${this.getNextMilestone()}</p>`),
          text: template.text.replace('Thank you', `Your ${businessContext.businessType} AI implementation is progressing well. Current status: Phase ${Math.floor(Math.random() * 3) + 1} of 3.\n\nNext milestone: ${this.getNextMilestone()}`)
        };
      },
      
      'results_focused': () => {
        // Add results-focused content
        return {
          subject: `${businessContext.businessType} AI Success Metrics`,
          html: template.html.replace('<p>Thank you</p>', `<p>Your ${businessContext.businessType} AI solution is delivering exceptional results!</p><p>Key achievements this month:</p><ul>${this.getMonthlyAchievements(businessContext.businessType).map((achievement: any) => `<li>${achievement}</li>`).join('')}</ul>`),
          text: template.text.replace('Thank you', `Your ${businessContext.businessType} AI solution is delivering exceptional results!\n\nKey achievements this month:\n\n${this.getMonthlyAchievements(businessContext.businessType).map((achievement: any) => `- ${achievement}`).join('\n')}`)
        };
      },
      
      'value_addition_content': () => {
        // Add value-addition content
        return {
          subject: `More Value: ${businessContext.businessType} AI Enhancement`,
          html: template.html.replace('<p>Thank you</p>', `<p>We've identified opportunities to enhance your ${businessContext.businessType} AI solution with additional features:</p><ul>${this.getEnhancementOpportunities(businessContext.businessType).map((opportunity: any) => `<li>${opportunity}</li>`).join('')}</ul><p>Special offer for existing customers.</p>`),
          text: template.text.replace('Thank you', `We've identified opportunities to enhance your ${businessContext.businessType} AI solution with additional features:\n\n${this.getEnhancementOpportunities(businessContext.businessType).map((opportunity: any) => `- ${opportunity}`).join('\n')}\n\nSpecial offer for existing customers.`)
        };
      }
    };

    const strategy = personalizationStrategies[personalizationType];
    return strategy ? strategy() : template;
  }

  // Get industry-specific success stories
  private getIndustrySuccessStories(industry: string): string[] {
    const stories: { [key: string]: string[] } = {
      'E-commerce': [
        'Increased conversion rates by 45%',
        'Reduced cart abandonment by 60%',
        'Achieved 50% operational efficiency'
      ],
      'SaaS': [
        'Improved user retention by 70%',
        'Reduced churn rate by 80%',
        'Achieved 99.9% uptime'
      ],
      'Manufacturing': [
        'Reduced production costs by 35%',
        'Improved quality control by 90%',
        'Achieved 100% on-time delivery'
      ],
      'Healthcare': [
        'Improved patient outcomes by 40%',
        'Reduced wait times by 65%',
        'Achieved 50% operational efficiency'
      ]
    };

    return stories[industry] || ['Significant business improvements', 'Cost reduction', 'Efficiency gains'];
  }

  // Get next implementation milestone
  private getNextMilestone(): string {
    const milestones = [
      'AI model training completion',
      'Integration with existing systems',
      'User testing and feedback',
      'Full production deployment'
    ];
    return milestones[Math.floor(Math.random() * milestones.length)];
  }

  // Get monthly achievements
  private getMonthlyAchievements(businessType: string): string[] {
    const achievements: { [key: string]: string[] } = {
      'E-commerce': [
        'Processed 10,000+ orders with AI',
        'Reduced customer service tickets by 40%',
        'Improved inventory accuracy by 95%'
      ],
      'SaaS': [
        'Achieved 99.9% uptime',
        'Reduced response time by 60%',
        'Increased user satisfaction by 45%'
      ],
      'Manufacturing': [
        'Reduced defects by 85%',
        'Improved production efficiency by 50%',
        'Achieved zero safety incidents'
      ],
      'Healthcare': [
        'Improved patient outcomes by 35%',
        'Reduced wait times by 70%',
        'Achieved 100% compliance with regulations'
      ]
    };

    return achievements[businessType] || ['Exceeded performance targets', 'Improved operational efficiency', 'Enhanced customer satisfaction'];
  }

  // Get enhancement opportunities
  private getEnhancementOpportunities(businessType: string): string[] {
    const opportunities: { [key: string]: string[] } = {
      'E-commerce': [
        'Advanced product recommendations',
        'Predictive inventory management',
        'Automated customer service',
        'Dynamic pricing optimization'
      ],
      'SaaS': [
        'Advanced analytics dashboard',
        'Automated user onboarding',
        'Predictive churn prevention',
        'Enhanced security features'
      ],
      'Manufacturing': [
        'Real-time quality monitoring',
        'Predictive maintenance scheduling',
        'Supply chain optimization',
        'Energy efficiency improvements'
      ],
      'Healthcare': [
        'Advanced diagnostic AI',
        'Patient outcome prediction',
        'Automated workflow optimization',
        'Enhanced data security'
      ]
    };

    return opportunities[businessType] || ['Performance optimization', 'Enhanced features', 'Improved integration'];
  }
}
