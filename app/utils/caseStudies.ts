import { workFeaturedData, workAllCasesData } from "../data/workData";

const allCaseStudies = [...workFeaturedData.caseStudies, ...workAllCasesData.caseStudies];

export function getDetailedCaseStudies(industry: string): Array<{title: string, description: string, result: string}> {
  const lowerIndustry = industry.toLowerCase();
  const detailedStudies: Array<{title: string, description: string, result: string}> = [];

  // Map case studies to industries
  for (const study of allCaseStudies) {
    const title = study.title.toLowerCase();
    const description = study.description.toLowerCase();

    // Ecommerce
    if (lowerIndustry.includes("ecommerce") || lowerIndustry.includes("retail") || lowerIndustry.includes("fashion")) {
      if (title.includes("ecommerce") || description.includes("ecommerce") ||
          title.includes("product") || description.includes("product")) {
        detailedStudies.push({
          title: study.title,
          description: study.description,
          result: study.result
        });
      }
    }

    // SaaS
    if (lowerIndustry.includes("saas") || lowerIndustry.includes("software") || lowerIndustry.includes("subscription")) {
      if (title.includes("saas") || description.includes("saas") ||
          title.includes("churn") || description.includes("churn") ||
          title.includes("cac") || description.includes("cac")) {
        detailedStudies.push({
          title: study.title,
          description: study.description,
          result: study.result
        });
      }
    }

    // Startups
    if (lowerIndustry.includes("startup") || lowerIndustry.includes("early stage")) {
      if (title.includes("product") || description.includes("product") ||
          title.includes("days") || description.includes("days")) {
        detailedStudies.push({
          title: study.title,
          description: study.description,
          result: study.result
        });
      }
    }

    // Agencies
    if (lowerIndustry.includes("agency") || lowerIndustry.includes("consulting")) {
      if (title.includes("manual") || description.includes("manual") ||
          title.includes("support") || description.includes("support")) {
        detailedStudies.push({
          title: study.title,
          description: study.description,
          result: study.result
        });
      }
    }

    // Enterprise
    if (lowerIndustry.includes("enterprise") || lowerIndustry.includes("corporate")) {
      if (title.includes("forecasting") || description.includes("forecasting") ||
          title.includes("inventory") || description.includes("inventory")) {
        detailedStudies.push({
          title: study.title,
          description: study.description,
          result: study.result
        });
      }
    }
  }

  return detailedStudies.slice(0, 2); // Return max 2 case studies
}

export function getRelevantCaseStudies(industry: string): string[] {
  const lowerIndustry = industry.toLowerCase();
  const relevantStudies: string[] = [];

  // Map case studies to industries
  for (const study of allCaseStudies) {
    const title = study.title.toLowerCase();
    const description = study.description.toLowerCase();

    // Ecommerce
    if (lowerIndustry.includes("ecommerce") || lowerIndustry.includes("retail") || lowerIndustry.includes("fashion")) {
      if (title.includes("ecommerce") || description.includes("ecommerce") || 
          title.includes("product") || description.includes("product")) {
        relevantStudies.push(`We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`);
      }
    }

    // SaaS
    if (lowerIndustry.includes("saas") || lowerIndustry.includes("software") || lowerIndustry.includes("subscription")) {
      if (title.includes("saas") || description.includes("saas") ||
          title.includes("churn") || description.includes("churn") ||
          title.includes("cac") || description.includes("cac")) {
        relevantStudies.push(`We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`);
      }
    }

    // Startups
    if (lowerIndustry.includes("startup") || lowerIndustry.includes("early stage")) {
      if (title.includes("product") || description.includes("product") ||
          title.includes("days") || description.includes("days")) {
        relevantStudies.push(`We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`);
      }
    }

    // Agencies
    if (lowerIndustry.includes("agency") || lowerIndustry.includes("consulting")) {
      if (title.includes("manual") || description.includes("manual") ||
          title.includes("support") || description.includes("support")) {
        relevantStudies.push(`We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`);
      }
    }

    // Enterprise
    if (lowerIndustry.includes("enterprise") || lowerIndustry.includes("corporate")) {
      if (title.includes("forecasting") || description.includes("forecasting") ||
          title.includes("inventory") || description.includes("inventory")) {
        relevantStudies.push(`We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`);
      }
    }
  }

  // If no industry-specific studies, return generic ones
  if (relevantStudies.length === 0) {
    const genericStudies = allCaseStudies.slice(0, 3);
    return genericStudies.map(study => 
      `We ${study.title.replace("How We ", "").replace("How ", "")} (${study.result})`
    );
  }

  return relevantStudies.slice(0, 3); // Return top 3
}

export function getIndustryInsights(industry: string): string {
  const lowerIndustry = industry.toLowerCase();

  if (lowerIndustry.includes("ecommerce") || lowerIndustry.includes("retail")) {
    return `
Ecommerce-specific insights:
- Focus on conversion optimization, cart abandonment, personalization
- AI opportunities: AI Product Recommendations, Dynamic Pricing, Inventory Forecasting

AI Product Recommendations Implementation Plan:
Phase 1 - Data Foundation (Week 1-2):
- Integrate with your product catalog and user behavior data
- Set up event tracking for views, clicks, purchases, cart adds
- Build user preference profiles based on browsing history

Phase 2 - Model Development (Week 3-4):
- Train recommendation engine on your historical data
- Implement collaborative filtering (users like you bought this)
- Add content-based filtering (similar products to what you viewed)
- Test and validate recommendation accuracy

Phase 3 - Integration & Launch (Week 5-6):
- Deploy recommendations on product pages, cart, and checkout
- A/B test different recommendation placements
- Monitor click-through and conversion rates

Phase 4 - Optimization (Ongoing):
- Continuously retrain models with new data
- Personalize based on real-time user behavior
- Optimize for revenue per session

Expected Results:
- 15-25% increase in average order value
- 10-20% improvement in conversion rates
- 30-40% higher engagement with recommended products

- Typical ROI: 30-50% revenue increase within 3-6 months
- Common challenges: high CAC, low conversion rates, inventory management
`;
  }

  if (lowerIndustry.includes("saas") || lowerIndustry.includes("software") || lowerIndustry.includes("subscription")) {
    return `
SaaS-specific insights:
- Focus on user onboarding, activation rates, churn reduction, LTV optimization
- AI opportunities: Predictive Churn Scoring, Intelligent Support, Personalized Onboarding

Predictive Churn Scoring Implementation Plan:
Phase 1 - Data Integration (Week 1-2):
- Connect to your user activity data (login frequency, feature usage, engagement)
- Integrate subscription and billing data
- Set up user behavior tracking across key features

Phase 2 - Model Development (Week 3-4):
- Train churn prediction model on historical user data
- Identify leading indicators of churn (decreased usage, support tickets, etc.)
- Build risk scoring system (0-100 churn probability)
- Validate model accuracy against past churn events

Phase 3 - Alert System (Week 5-6):
- Create dashboard showing at-risk users
- Set up automated alerts for high-risk accounts
- Integrate with your CRM/CS tools for intervention
- Build playbooks for different risk levels

Phase 4 - Intervention & Optimization (Ongoing):
- Automated email campaigns for at-risk users
- Proactive outreach from customer success team
- Track intervention effectiveness
- Continuously improve model accuracy

Expected Results:
- 20-40% reduction in churn rate
- 25-50% increase in customer lifetime value
- Early warning for 80%+ of churn events

- Typical ROI: 3-5x ROI within 6-12 months
- Common challenges: high churn, long sales cycles, support ticket volume
`;
  }

  if (lowerIndustry.includes("startup") || lowerIndustry.includes("early stage")) {
    return `
Startup-specific insights:
- Focus on MVP speed, user acquisition, product-market fit
- AI opportunities: Rapid MVP Development, Automated Workflows, Growth Automation

Rapid MVP Development Implementation Plan:
Phase 1 - Requirements & Architecture (Week 1):
- Define core features for MVP (80/20 rule)
- Design system architecture with AI components
- Select tech stack optimized for speed
- Create development roadmap

Phase 2 - Core Development (Week 2-3):
- Build authentication and user management
- Implement core product features
- Integrate AI capabilities (if applicable)
- Set up database and APIs

Phase 3 - AI Integration (Week 4):
- Add AI-powered features (recommendations, automation, insights)
- Implement basic analytics and tracking
- Set up user onboarding flow
- Build admin dashboard

Phase 4 - Testing & Launch (Week 5-6):
- Perform end-to-end testing
- Conduct beta testing with early users
- Fix critical bugs
- Deploy to production and monitor

Phase 5 - Iteration (Ongoing):
- Gather user feedback and analytics
- Prioritize features based on usage
- Rapid iteration cycles (1-2 weeks)
- Scale infrastructure as needed

Expected Results:
- MVP launch in 5-6 weeks
- 50% faster than traditional development
- Ready for user validation and iteration
- Built-in AI capabilities from day one

- Typical ROI: Faster time-to-market, reduced development costs
- Common challenges: limited resources, need for speed, market validation
`;
  }

  if (lowerIndustry.includes("agency") || lowerIndustry.includes("consulting")) {
    return `
Agency-specific insights:
- Focus on client acquisition, service delivery, scalability
- AI opportunities: Automated Reporting, Lead Qualification, Client Communication

Automated Reporting Implementation Plan:
Phase 1 - Data Sources (Week 1-2):
- Connect to your marketing tools (GA, Ads, Social, CRM)
- Integrate client project management systems
- Set up data pipeline for automated collection
- Define KPIs and reporting templates

Phase 2 - Report Generation (Week 3-4):
- Build automated report generation engine
- Create customizable dashboards for each client
- Implement scheduled reports (weekly, monthly)
- Add anomaly detection for key metrics

Phase 3 - AI Insights (Week 5-6):
- Add AI-powered recommendations based on data
- Generate narrative summaries of performance
- Identify opportunities and risks automatically
- Create action items from insights

Phase 4 - Client Delivery (Week 7-8):
- Set up automated client email delivery
- Build client portal for self-service access
- Implement real-time dashboard sharing
- Add commentary and explanation features

Phase 5 - Optimization (Ongoing):
- Refine report templates based on feedback
- Add more data sources and integrations
- Improve AI accuracy with more data
- Scale to more clients automatically

Expected Results:
- 80% reduction in manual reporting time
- Faster report delivery (hours to minutes)
- Better insights with AI analysis
- Higher client satisfaction

- Typical ROI: 60-80% reduction in manual work, faster client onboarding
- Common challenges: scaling services, maintaining quality, time management
`;
  }

  if (lowerIndustry.includes("enterprise") || lowerIndustry.includes("corporate")) {
    return `
Enterprise-specific insights:
- Focus on process optimization, compliance, legacy system integration
- AI opportunities: Workflow Automation, Document Processing, Predictive Analytics

Workflow Automation Implementation Plan:
Phase 1 - Process Mapping (Week 1-2):
- Map current business processes and bottlenecks
- Identify automation opportunities
- Document approval workflows and decision points
- Assess legacy system integrations

Phase 2 - Automation Design (Week 3-4):
- Design automated workflow architecture
- Define business rules and logic
- Plan integration with existing systems
- Create user stories and requirements

Phase 3 - Development (Week 5-8):
- Build workflow automation engine
- Integrate with ERP, CRM, and other systems
- Implement approval routing and notifications
- Add compliance and audit trails

Phase 4 - Testing & Rollout (Week 9-10):
- Conduct UAT with business users
- Test edge cases and error handling
- Roll out in phases by department
- Train users on new workflows

Phase 5 - Monitoring & Optimization (Ongoing):
- Monitor workflow performance and bottlenecks
- Continuously optimize based on usage data
- Add new processes to automation
- Scale across organization

Expected Results:
- 40-60% reduction in manual processing time
- 80% faster approval cycles
- Reduced human error and compliance issues
- Better visibility into process status

- Typical ROI: Significant cost savings, efficiency gains, risk reduction
- Common challenges: complex systems, long implementation cycles, stakeholder alignment
`;
  }

  return "";
}

export function getCompetitiveDifferentiation(): string {
  return `
Exilence's Competitive Advantages:
- AI-first approach: We build AI systems from the ground up, not as an add-on
- Full-stack team: Design, development, AI, automation under one roof
- Speed: Typical projects 50% faster than traditional agencies
- Deep AI expertise: We don't just use AI tools - we engineer custom AI solutions
- End-to-end ownership: From strategy to implementation to optimization
- Results-driven: Focus on measurable ROI, not just delivery
`;
}

export function getROIEstimates(industry: string, revenue?: string): string {
  const lowerIndustry = industry.toLowerCase();

  if (lowerIndustry.includes("ecommerce") || lowerIndustry.includes("retail")) {
    return `
Ecommerce ROI Estimates:
- Revenue increase: 30-50% within 3-6 months
- Conversion rate improvement: 2-3x
- Cart abandonment reduction: 20-30%
- Typical ROI: 3-5x within 6 months
${revenue ? `- For your revenue level, expect ₹${parseInt(revenue) * 0.3} to ₹${parseInt(revenue) * 0.5} additional revenue annually` : ""}
`;
  }

  if (lowerIndustry.includes("saas") || lowerIndustry.includes("software") || lowerIndustry.includes("subscription")) {
    return `
SaaS ROI Estimates:
- Churn reduction: 20-40%
- LTV increase: 25-50%
- Support ticket reduction: 50-70%
- Typical ROI: 3-5x within 6-12 months
${revenue ? `- For your revenue level, expect ₹${parseInt(revenue) * 0.2} to ₹${parseInt(revenue) * 0.4} savings from churn reduction annually` : ""}
`;
  }

  if (lowerIndustry.includes("startup") || lowerIndustry.includes("early stage")) {
    return `
Startup ROI Estimates:
- Time-to-market: 50% faster
- Development cost savings: 30-40%
- MVP completion: 30-45 days
- Typical ROI: Faster market entry, reduced burn rate
`;
  }

  if (lowerIndustry.includes("agency") || lowerIndustry.includes("consulting")) {
    return `
Agency ROI Estimates:
- Manual work reduction: 60-80%
- Client onboarding: 50% faster
- Reporting automation: 80% time saved
- Typical ROI: 2-3x through efficiency gains
`;
  }

  if (lowerIndustry.includes("enterprise") || lowerIndustry.includes("corporate")) {
    return `
Enterprise ROI Estimates:
- Process efficiency: 40-60% improvement
- Cost savings: 20-30% annually
- Risk reduction: Significant
- Typical ROI: 2-4x through operational efficiency
`;
  }

  return `
General AI Implementation Plan:
Phase 1 - Discovery (Week 1):
- Assess your business processes and data
- Identify AI opportunities with highest ROI
- Define success metrics and KPIs
- Create implementation roadmap

Phase 2 - Foundation (Week 2-3):
- Set up data infrastructure and pipelines
- Integrate with existing systems
- Build AI models based on your data
- Create testing environment

Phase 3 - Development (Week 4-6):
- Develop AI-powered features
- Implement automation workflows
- Build dashboards and analytics
- Integrate with user-facing systems

Phase 4 - Launch (Week 7-8):
- Deploy to production
- Monitor performance and accuracy
- Train users on new systems
- Collect feedback and iterate

Phase 5 - Optimization (Ongoing):
- Continuously improve AI models
- Add new capabilities based on usage
- Scale to more use cases
- Measure and report ROI

Expected Results:
- 30-50% average revenue growth
- 60-80% manual work reduction
- 2-3x faster execution
- 3-5x ROI within 6-12 months
`;
}

export function getObjectionHandling(): string {
  return `
Common Objections & How to Handle Them:

Timeline Objection:
User says: "This will take too long"
Response: "Most projects complete in 4-8 weeks. We've built full AI systems in 30 days for startups. What's your timeline expectation?"

Budget Objection:
User says: "This is expensive"
Response: "We offer flexible engagement models starting from ₹10L for MVP projects. Typical ROI is 3-5x within 6 months, so the system pays for itself quickly. What's your budget range?"

Risk Objection:
User says: "What if it doesn't work?"
Response: "We offer pilot engagements so you can see results before full commitment. We also provide ongoing optimization to ensure success. What concerns do you have?"

Vendor Comparison:
User says: "We're working with another agency"
Response: "Great. Most of our clients come from agencies that couldn't deliver AI-first solutions. We can complement your current setup or take over specific AI components. What's your current setup?"

Internal Buy-in:
User says: "I need to convince my team/boss"
Response: "I can provide a detailed ROI analysis and case studies relevant to your industry to help you build the business case. Who else needs to be involved?"

Technical Concerns:
User says: "Will this integrate with our current systems?"
Response: "We specialize in integration. We work with your existing tech stack and build custom APIs as needed. What systems are you currently using?"

When the user raises an objection:
1. Acknowledge it empathetically
2. Provide the relevant response above
3. Ask a follow-up question to keep the conversation going
`;
}

export function getTimelineAndAvailability(): string {
  return `
Exilence Timeline & Availability:

Project Timelines:
- MVP projects: 4-6 weeks
- Growth projects: 6-10 weeks
- Enterprise projects: 8-12 weeks
- AI system add-ons: 2-4 weeks

Typical Process:
1. Discovery & Strategy (1 week)
2. Design & Planning (1-2 weeks)
3. Development (2-6 weeks)
4. Testing & Launch (1-2 weeks)
5. Optimization (ongoing)

Current Availability:
- Q2 2026: Limited slots (2-3 available)
- Q3 2026: More availability
- Priority given to qualified leads

Speed Advantage:
- 50% faster than traditional agencies
- Parallel development streams
- AI-accelerated development
- Pre-built AI components

Mention timeline when:
- User asks about timeline
- User seems hesitant about commitment
- Closing the conversation
`;
}
