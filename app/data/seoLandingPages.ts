import {
  enhanceAiGuidePage,
  newAiGuidePages,
  newAiGuideRelatedResources,
} from "./aiGuideEnhancements";

export type IndustrySolutionPage = {
  slug: string;
  keyword: string;
  description: string;
  audience: string;
  intro: string;
  painPoints: string[];
  systems: Array<{
    title: string;
    description: string;
  }>;
  outcomes: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
};

export type AiGuidePage = {
  slug: string;
  question: string;
  title: string;
  description: string;
  summary: string;
  sections: Array<{
    heading: string;
    body: string;
  }>;
  actionSteps: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
};

export const industrySolutionPages: IndustrySolutionPage[] = [
  {
    slug: "healthcare",
    keyword: "AI Solutions for Healthcare",
    description:
      "AI Solutions for Healthcare focused on patient intake, support operations, appointment workflows, reporting, and compliant internal automation.",
    audience: "Clinics, healthcare groups, wellness providers, and patient service teams",
    intro:
      "Healthcare teams need AI that reduces administrative load without replacing clinical judgement. Exilence builds operational AI systems for intake, scheduling, patient communication, document processing, and internal reporting.",
    painPoints: [
      "Manual intake slows down front-desk teams",
      "Appointment requests and follow-ups fall through gaps",
      "Support teams repeat the same answers every day",
      "Operational data lives across disconnected systems",
    ],
    systems: [
      {
        title: "Patient intake automation",
        description:
          "Structured intake flows that collect patient context, route requests, and prepare staff before the first conversation.",
      },
      {
        title: "Appointment and support agents",
        description:
          "AI assistants for scheduling requests, reminders, FAQs, care instructions, and handoffs to human staff when needed.",
      },
      {
        title: "Healthcare operations intelligence",
        description:
          "Dashboards and summaries that help managers monitor demand, response times, bottlenecks, and staffing needs.",
      },
    ],
    outcomes: [
      "Lower front-desk workload",
      "Faster response times",
      "Cleaner patient communication",
      "Better operational visibility",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Healthcare work with existing systems?",
        answer:
          "Yes. We design integrations around your current forms, CRM, scheduling software, helpdesk, and reporting tools so AI supports the workflow you already run.",
      },
      {
        question: "Do healthcare AI systems make medical decisions?",
        answer:
          "No. Our healthcare AI work focuses on operations, communication, documentation, and staff productivity. Clinical decisions stay with qualified professionals.",
      },
    ],
  },
  {
    slug: "real-estate",
    keyword: "AI Solutions for Real Estate",
    description:
      "AI Solutions for Real Estate that automate lead capture, property matching, appointment booking, follow-up, CRM updates, and market intelligence.",
    audience: "Real estate agencies, brokerages, property teams, and lead generation teams",
    intro:
      "Real estate teams lose deals when leads wait, follow-up is inconsistent, and CRM data stays incomplete. Exilence builds AI systems that qualify buyers, match properties, book meetings, and keep sales teams focused on high-intent opportunities.",
    painPoints: [
      "Slow lead response reduces conversion",
      "Agents spend hours qualifying low-fit prospects",
      "Property inquiries are scattered across channels",
      "CRM updates depend on manual discipline",
    ],
    systems: [
      {
        title: "AI lead qualification",
        description:
          "Conversational workflows that capture budget, location, timeline, financing status, and buying intent before routing leads.",
      },
      {
        title: "Property matching engine",
        description:
          "AI matching logic that recommends properties based on preferences, constraints, and real-time inventory.",
      },
      {
        title: "Appointment booking and CRM automation",
        description:
          "Scheduling, follow-up, pipeline notes, and CRM updates handled automatically after every qualified interaction.",
      },
    ],
    outcomes: [
      "Faster speed to lead",
      "Higher appointment rates",
      "Cleaner CRM data",
      "More time for agents to close",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Real Estate qualify leads automatically?",
        answer:
          "Yes. We build AI workflows that ask the right questions, score intent, capture buying criteria, and route qualified leads to agents.",
      },
      {
        question: "Can real estate AI book appointments?",
        answer:
          "Yes. AI can connect with calendars, suggest available times, send reminders, and update the CRM after the appointment is booked.",
      },
    ],
  },
  {
    slug: "e-commerce",
    keyword: "AI Solutions for E-commerce",
    description:
      "AI Solutions for E-commerce that improve conversion, customer support, retention, product recommendations, marketing automation, and revenue growth.",
    audience: "E-commerce brands, DTC teams, marketplaces, and online retailers",
    intro:
      "E-commerce growth depends on personalization, fast support, strong retention, and efficient acquisition. Exilence builds AI systems that connect customer data, product behavior, support tickets, and marketing workflows into one revenue engine.",
    painPoints: [
      "High acquisition costs reduce margin",
      "Generic shopping journeys lower conversion",
      "Support teams repeat order and return answers",
      "Retention campaigns are not personalized enough",
    ],
    systems: [
      {
        title: "AI revenue optimization",
        description:
          "Recommendation, bundle, offer, and conversion workflows that personalize the buying journey.",
      },
      {
        title: "AI customer support agents",
        description:
          "Support automation for order status, returns, refunds, product questions, and escalation rules.",
      },
      {
        title: "Lifecycle marketing automation",
        description:
          "Email, SMS, WhatsApp, and ad audience workflows informed by behavior, intent, and customer value.",
      },
    ],
    outcomes: [
      "Higher conversion rates",
      "Lower support load",
      "Better repeat purchase rates",
      "More efficient marketing spend",
    ],
    faqs: [
      {
        question: "What are the best AI Solutions for E-commerce?",
        answer:
          "The highest impact systems are usually product recommendations, AI customer support, retention automation, revenue dashboards, and ad optimization workflows.",
      },
      {
        question: "Can e-commerce AI connect with Shopify or WooCommerce?",
        answer:
          "Yes. We design AI integrations around storefronts, CRMs, helpdesks, analytics tools, and marketing platforms.",
      },
    ],
  },
  {
    slug: "fitness",
    keyword: "AI Solutions for Fitness Industry",
    description:
      "AI Solutions for Fitness Industry businesses including lead follow-up, appointment booking, member support, retention workflows, and performance dashboards.",
    audience: "Gyms, fitness studios, personal training brands, wellness clubs, and online coaching teams",
    intro:
      "Fitness businesses need fast follow-up, personalized member journeys, and consistent retention. Exilence builds AI systems that help teams convert trial leads, book consultations, support members, and reduce churn.",
    painPoints: [
      "Trial leads do not receive fast follow-up",
      "Membership questions consume staff time",
      "Retention depends on manual outreach",
      "Performance reporting is scattered across tools",
    ],
    systems: [
      {
        title: "Fitness lead conversion agent",
        description:
          "AI follow-up that qualifies prospects, answers membership questions, and books trial sessions or consultations.",
      },
      {
        title: "Member support automation",
        description:
          "Support workflows for schedules, membership options, class FAQs, policies, reminders, and staff handoffs.",
      },
      {
        title: "Retention intelligence",
        description:
          "Signals and workflows that identify inactive members, trigger outreach, and help teams reduce cancellations.",
      },
    ],
    outcomes: [
      "More trial bookings",
      "Lower admin work",
      "Improved member retention",
      "Clearer growth reporting",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Fitness Industry teams improve lead follow-up?",
        answer:
          "Yes. AI can respond instantly, ask qualification questions, send booking links, and remind prospects until a consultation or trial is confirmed.",
      },
      {
        question: "Can fitness AI reduce member churn?",
        answer:
          "Yes. Retention workflows can flag inactivity, trigger personalized outreach, and help staff intervene before members cancel.",
      },
    ],
  },
  {
    slug: "logistics",
    keyword: "AI Solutions for Logistics",
    description:
      "AI Solutions for Logistics that improve dispatch workflows, customer updates, shipment visibility, document processing, and operations reporting.",
    audience: "Logistics providers, freight teams, courier companies, warehouses, and operations leaders",
    intro:
      "Logistics teams manage constant requests, status updates, documents, and exceptions. Exilence builds AI systems that reduce manual coordination and give teams clearer operational intelligence.",
    painPoints: [
      "Teams spend too much time answering status requests",
      "Documents and shipment data require manual processing",
      "Exceptions are hard to prioritize quickly",
      "Operations reporting lags behind reality",
    ],
    systems: [
      {
        title: "Shipment support automation",
        description:
          "AI support for delivery status, ETA communication, exception routing, and customer updates.",
      },
      {
        title: "Document intelligence",
        description:
          "Extraction and validation workflows for invoices, bills of lading, proof of delivery, and internal records.",
      },
      {
        title: "Operations command dashboard",
        description:
          "Business intelligence for delays, capacity, service levels, and team performance.",
      },
    ],
    outcomes: [
      "Fewer repetitive status tickets",
      "Faster document handling",
      "Better exception management",
      "Cleaner operational reporting",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Logistics automate customer updates?",
        answer:
          "Yes. AI can provide shipment updates, send proactive notifications, route exceptions, and create internal notes for operations teams.",
      },
      {
        question: "Can logistics AI process documents?",
        answer:
          "Yes. AI workflows can extract fields, validate data, and move documents into the right systems for review or approval.",
      },
    ],
  },
  {
    slug: "education",
    keyword: "AI Solutions for Education",
    description:
      "AI Solutions for Education that automate admissions support, student communication, learning operations, reporting, and internal workflows.",
    audience: "Schools, academies, edtech companies, coaching businesses, and training providers",
    intro:
      "Education teams need to support students, parents, applicants, instructors, and administrators without creating more manual work. Exilence builds AI systems for communication, operations, and learning support workflows.",
    painPoints: [
      "Admissions teams answer repetitive questions",
      "Student support response times are inconsistent",
      "Manual reporting slows down administrators",
      "Learning operations depend on scattered data",
    ],
    systems: [
      {
        title: "Admissions and inquiry agent",
        description:
          "AI communication for course questions, eligibility, fees, timelines, and enrollment handoffs.",
      },
      {
        title: "Student support automation",
        description:
          "AI workflows for schedules, policies, resources, reminders, and routing complex issues to staff.",
      },
      {
        title: "Education operations dashboards",
        description:
          "Reporting that connects enrollment, engagement, completion, and support metrics.",
      },
    ],
    outcomes: [
      "Faster inquiry response",
      "More consistent student support",
      "Lower administrative workload",
      "Better visibility into learning operations",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Education support admissions?",
        answer:
          "Yes. AI can answer common questions, qualify inquiries, collect required information, and route applicants to the right admissions team.",
      },
      {
        question: "Can education AI help students directly?",
        answer:
          "Yes, for operational support such as schedules, resources, reminders, and FAQs. Academic or sensitive decisions should remain supervised by qualified staff.",
      },
    ],
  },
  {
    slug: "manufacturing",
    keyword: "AI Solutions for Manufacturing",
    description:
      "AI Solutions for Manufacturing that automate quality workflows, maintenance signals, production reporting, document processing, and supply chain intelligence.",
    audience: "Manufacturers, production teams, plant operators, supply chain teams, and operations leaders",
    intro:
      "Manufacturing teams need better visibility across production, maintenance, quality, and supply chain operations. Exilence builds AI systems that connect data and automate the repetitive work around decisions.",
    painPoints: [
      "Production reporting is delayed or manual",
      "Quality issues are hard to track across shifts",
      "Maintenance signals are not connected to workflows",
      "Supply chain decisions rely on fragmented data",
    ],
    systems: [
      {
        title: "Production intelligence dashboard",
        description:
          "Operational visibility across output, downtime, quality signals, and team performance.",
      },
      {
        title: "Quality and maintenance workflows",
        description:
          "AI-assisted triage, alerts, documentation, and task routing around equipment and quality events.",
      },
      {
        title: "Supply chain automation",
        description:
          "Forecasting, inventory signals, vendor communication, and process automation connected to your systems.",
      },
    ],
    outcomes: [
      "Faster operational decisions",
      "Improved quality visibility",
      "Less manual reporting",
      "Better supply chain coordination",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Manufacturing improve reporting?",
        answer:
          "Yes. AI can connect production data, summarize operational patterns, and produce dashboards that help managers act faster.",
      },
      {
        question: "Can manufacturing AI help with quality workflows?",
        answer:
          "Yes. AI can organize quality signals, route issues, prepare reports, and help teams respond faster to recurring problems.",
      },
    ],
  },
  {
    slug: "professional-services",
    keyword: "AI Solutions for Professional Services",
    description:
      "AI Solutions for Professional Services firms that automate client intake, document workflows, research, reporting, CRM updates, and delivery operations.",
    audience: "Consultants, agencies, accounting firms, legal operations teams, advisory firms, and B2B service providers",
    intro:
      "Professional services teams grow by selling expertise, not by spending hours on intake, research, documentation, and reporting. Exilence builds AI systems that make delivery faster and more consistent.",
    painPoints: [
      "Client intake requires repeated manual collection",
      "Research and reporting consume senior team time",
      "CRM and project updates are inconsistent",
      "Delivery quality depends too much on manual process",
    ],
    systems: [
      {
        title: "Client intake automation",
        description:
          "Structured workflows that gather context, classify requests, and prepare project teams before kickoff.",
      },
      {
        title: "Research and reporting agents",
        description:
          "AI-assisted research, summaries, drafts, dashboards, and delivery documentation for client work.",
      },
      {
        title: "CRM and workflow automation",
        description:
          "Pipeline updates, task creation, follow-up reminders, and operational dashboards connected across tools.",
      },
    ],
    outcomes: [
      "Faster client onboarding",
      "Reduced delivery admin",
      "More consistent reporting",
      "Higher team leverage",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Professional Services automate client intake?",
        answer:
          "Yes. AI can collect structured context, classify the request, create tasks, and brief the delivery team before the first meeting.",
      },
      {
        question: "Can professional services AI improve delivery quality?",
        answer:
          "Yes. AI can standardize research, reporting, documentation, and handoffs while keeping final review with your team.",
      },
    ],
  },
];

const baseAiGuidePages: AiGuidePage[] = [
  {
    slug: "how-can-ai-automate-my-business",
    question: "How can AI automate my business?",
    title: "How AI Can Automate Your Business",
    description:
      "A practical guide to business AI automation across sales, support, operations, reporting, CRM, and customer workflows.",
    summary:
      "AI can automate your business by taking repeatable decisions, messages, data movement, reporting, and workflow handoffs out of manual queues while keeping humans in control of sensitive judgement.",
    sections: [
      {
        heading: "Start with repeatable workflows",
        body:
          "The best first AI opportunities are tasks that happen often, follow a clear pattern, and depend on structured information: lead qualification, customer support, reporting, appointment booking, CRM updates, and document review.",
      },
      {
        heading: "Connect AI to the tools you already use",
        body:
          "Useful AI automation connects to your CRM, inbox, helpdesk, calendar, website, forms, analytics, and internal databases. That is how AI moves from answering questions to completing real operational work.",
      },
      {
        heading: "Keep humans in the right places",
        body:
          "Strong AI systems include approval rules, escalation paths, audit trails, and dashboards so your team can monitor performance and step in when needed.",
      },
    ],
    actionSteps: [
      "List the five most repetitive workflows in your business",
      "Score each workflow by volume, revenue impact, and risk",
      "Choose one workflow where automation can create measurable ROI in 30 to 60 days",
      "Build a small pilot before expanding into a full operating system",
    ],
    faqs: [
      {
        question: "How can AI automate my business without replacing my team?",
        answer:
          "AI should remove repetitive work and help your team move faster. Humans should still own strategy, approvals, relationships, and exceptions.",
      },
      {
        question: "What is the easiest AI automation to start with?",
        answer:
          "Lead qualification, customer support, appointment booking, reporting, and CRM automation are usually the fastest places to prove value.",
      },
    ],
  },
  {
    slug: "how-much-does-ai-automation-cost",
    question: "How much does AI automation cost?",
    title: "How Much AI Automation Costs",
    description:
      "A clear explanation of AI automation cost ranges, pricing factors, and how to estimate ROI before building an AI system.",
    summary:
      "AI automation cost depends on scope, integrations, workflow complexity, data quality, security needs, and the level of human approval required.",
    sections: [
      {
        heading: "Simple automation costs less",
        body:
          "A focused workflow like inquiry routing or appointment reminders can be small. Multi-system automation with CRM, analytics, support, and payment data costs more because it requires deeper architecture.",
      },
      {
        heading: "Custom systems cost more than templates",
        body:
          "Template tools can be useful, but custom AI automation is built around your data, operations, brand voice, and business rules. That is where stronger ROI usually comes from.",
      },
      {
        heading: "ROI should guide scope",
        body:
          "Cost should be compared against hours saved, revenue gained, conversion lift, reduced churn, and operational errors prevented.",
      },
    ],
    actionSteps: [
      "Estimate the monthly hours spent on the workflow",
      "Estimate the revenue or cost impact of improving it",
      "Identify all tools and data sources that must connect",
      "Prioritize a pilot with clear success metrics",
    ],
    faqs: [
      {
        question: "How much does AI automation cost?",
        answer:
          "Small workflow automations may start in the low thousands, while deeper business systems can require a larger custom build. The right number depends on scope, integrations, and ROI.",
      },
      {
        question: "Is AI automation worth it for small businesses?",
        answer:
          "Yes, when the workflow is repetitive and tied to revenue, cost reduction, response speed, or customer experience.",
      },
    ],
  },
  {
    slug: "what-business-processes-should-be-automated",
    question: "What business processes should be automated?",
    title: "What Business Processes Should Be Automated with AI",
    description:
      "A decision framework for choosing which business processes to automate with AI first.",
    summary:
      "The best processes to automate are frequent, rule-guided, measurable, and expensive when handled manually.",
    sections: [
      {
        heading: "Automate where volume is high",
        body:
          "Customer inquiries, lead qualification, onboarding steps, reporting, document processing, and CRM updates usually create strong automation opportunities because they happen repeatedly.",
      },
      {
        heading: "Automate where handoffs break",
        body:
          "AI is valuable when work moves between sales, support, operations, finance, and leadership because it can route, summarize, and update systems automatically.",
      },
      {
        heading: "Avoid automating unclear processes first",
        body:
          "If a process is inconsistent or strategic, document it before automating it. AI works best when the business logic is understood.",
      },
    ],
    actionSteps: [
      "Map your daily operational workflows",
      "Mark repeatable tasks with clear inputs and outputs",
      "Calculate time spent and error cost",
      "Automate one high-volume workflow first",
    ],
    faqs: [
      {
        question: "What business processes should be automated?",
        answer:
          "Start with sales follow-up, customer support, appointment booking, reporting, CRM updates, document processing, and internal workflow routing.",
      },
      {
        question: "Should every business process be automated?",
        answer:
          "No. Automate repeatable work first and keep strategic, creative, sensitive, or high-risk decisions under human ownership.",
      },
    ],
  },
  {
    slug: "how-do-ai-agents-work",
    question: "How do AI agents work?",
    title: "How AI Agents Work",
    description:
      "A plain-English guide to AI agents, tools, memory, instructions, workflows, approvals, and business use cases.",
    summary:
      "AI agents work by combining instructions, business context, tools, memory, workflow rules, and approvals so they can complete tasks instead of only producing text.",
    sections: [
      {
        heading: "Agents need clear goals",
        body:
          "An AI agent is given a role, rules, data access, and a goal. For example, a sales agent can qualify leads, update CRM fields, and book appointments.",
      },
      {
        heading: "Agents use tools",
        body:
          "Agents become useful when connected to calendars, CRMs, email, forms, databases, helpdesks, analytics, and APIs.",
      },
      {
        heading: "Agents need guardrails",
        body:
          "Business-ready agents include approvals, fallback messages, escalation paths, logging, permission limits, and performance monitoring.",
      },
    ],
    actionSteps: [
      "Define the agent role and success metric",
      "Choose the tools the agent can access",
      "Write escalation and approval rules",
      "Test the agent with real edge cases before launch",
    ],
    faqs: [
      {
        question: "How do AI agents work?",
        answer:
          "AI agents interpret goals, use connected tools, follow rules, and perform multi-step tasks with monitoring and human handoff when needed.",
      },
      {
        question: "Can AI agents work inside a CRM?",
        answer:
          "Yes. AI agents can qualify leads, summarize conversations, update fields, create tasks, and trigger follow-up workflows inside CRM systems.",
      },
    ],
  },
  {
    slug: "what-is-agentic-ai",
    question: "What is Agentic AI?",
    title: "What Agentic AI Means for Business",
    description:
      "A practical explanation of Agentic AI Development, AI agents, autonomous workflows, and where agentic systems create business value.",
    summary:
      "Agentic AI is AI that can pursue a goal through multiple steps, use tools, reason over context, and take action within defined business rules.",
    sections: [
      {
        heading: "Agentic AI goes beyond chat",
        body:
          "A chatbot answers. An agentic system can qualify, summarize, update, schedule, escalate, and report based on the outcome of a conversation or workflow.",
      },
      {
        heading: "Agentic systems still need control",
        body:
          "The strongest systems define permissions, approvals, confidence thresholds, and escalation paths before giving AI access to business tools.",
      },
      {
        heading: "Agentic AI Development is workflow design",
        body:
          "Agentic AI Development is not only prompt writing. It requires systems architecture, data access, tool integration, evaluation, and ongoing optimization.",
      },
    ],
    actionSteps: [
      "Choose one business goal for an agentic workflow",
      "Define allowed tools and forbidden actions",
      "Create test cases for success, failure, and escalation",
      "Measure the system weekly after launch",
    ],
    faqs: [
      {
        question: "What is Agentic AI?",
        answer:
          "Agentic AI is AI designed to take goal-directed actions across tools and workflows, while following business rules and escalation limits.",
      },
      {
        question: "Is agentic AI safe for business use?",
        answer:
          "It can be safe when designed with permissions, monitoring, human approvals, audit trails, and limited access to sensitive actions.",
      },
    ],
  },
  {
    slug: "how-can-ai-increase-sales",
    question: "How can AI increase sales?",
    title: "How AI Can Increase Sales",
    description:
      "How AI improves sales through lead scoring, follow-up, CRM automation, appointment booking, personalization, and revenue intelligence.",
    summary:
      "AI can increase sales by responding faster, qualifying better leads, personalizing outreach, booking more calls, improving CRM data, and showing revenue teams where to focus.",
    sections: [
      {
        heading: "AI improves speed to lead",
        body:
          "When a prospect submits a form, AI can respond instantly, ask qualification questions, score intent, and route the lead to the right person.",
      },
      {
        heading: "AI improves follow-up quality",
        body:
          "Sales automation can write context-aware follow-ups, schedule reminders, update CRM fields, and keep prospects moving through the pipeline.",
      },
      {
        heading: "AI improves revenue visibility",
        body:
          "Dashboards can combine lead source, conversion, sales activity, and customer behavior to reveal which actions increase revenue.",
      },
    ],
    actionSteps: [
      "Audit lead response time",
      "Score leads by fit and intent",
      "Automate follow-up sequences",
      "Connect CRM data to a revenue dashboard",
    ],
    faqs: [
      {
        question: "How can AI increase sales?",
        answer:
          "AI increases sales by improving speed to lead, qualification, personalization, follow-up, CRM hygiene, and sales intelligence.",
      },
      {
        question: "Can AI replace a salesperson?",
        answer:
          "AI is best used to support sales teams by handling repetitive steps, preparing context, and helping people spend more time closing.",
      },
    ],
  },
  {
    slug: "how-can-ai-reduce-operational-costs",
    question: "How can AI reduce operational costs?",
    title: "Reduce Operational Costs Using AI",
    description:
      "How to Reduce Operational Costs Using AI through workflow automation, customer support automation, reporting systems, and process intelligence.",
    summary:
      "AI reduces operational costs by removing repetitive manual work, improving response speed, reducing errors, and giving managers better visibility into process bottlenecks.",
    sections: [
      {
        heading: "Reduce manual workload",
        body:
          "AI Workflow Automation can handle repetitive tasks across forms, email, CRM, documents, reports, and support queues.",
      },
      {
        heading: "Reduce support pressure",
        body:
          "AI for Customer Support can answer common questions, collect context, route issues, and escalate only the conversations that require human attention.",
      },
      {
        heading: "Reduce operational errors",
        body:
          "AI can validate data, summarize records, check missing fields, and create structured handoffs between departments.",
      },
    ],
    actionSteps: [
      "Measure manual hours by workflow",
      "Identify the cost of delays and errors",
      "Automate repetitive communication and data entry first",
      "Track savings through a business intelligence dashboard",
    ],
    faqs: [
      {
        question: "How can AI reduce operational costs?",
        answer:
          "AI reduces costs by automating repetitive work, improving support efficiency, reducing errors, and giving teams real-time visibility into bottlenecks.",
      },
      {
        question: "What is the fastest way to reduce costs with AI?",
        answer:
          "Start with customer support, CRM updates, document processing, reporting, and internal workflow automation because these areas usually have measurable manual workload.",
      },
    ],
  },
  {
    slug: "best-ai-solutions-for-small-businesses",
    question: "Best AI solutions for small businesses",
    title: "Best AI Solutions for Small Businesses",
    description:
      "The best AI solutions for small businesses across leads, sales, support, CRM, reporting, marketing automation, and cost reduction.",
    summary:
      "The best AI solutions for small businesses are focused systems that save time or create revenue quickly: lead qualification, appointment booking, customer support, CRM automation, marketing automation, and dashboards.",
    sections: [
      {
        heading: "Start close to revenue",
        body:
          "Small businesses often get the fastest return from an AI Sales Agent, AI Lead Qualification System, AI Appointment Booking System, and AI CRM Automation.",
      },
      {
        heading: "Automate customer communication",
        body:
          "An AI Customer Service Agent can answer common questions, collect context, route requests, and improve response speed without adding headcount.",
      },
      {
        heading: "Measure everything",
        body:
          "An AI Business Intelligence Dashboard helps owners see leads, revenue, conversion, workload, and bottlenecks in one place.",
      },
    ],
    actionSteps: [
      "Pick one revenue workflow and one cost-saving workflow",
      "Connect AI to your CRM, calendar, inbox, and website forms",
      "Launch a focused pilot with weekly reporting",
      "Scale only after the first workflow proves ROI",
    ],
    faqs: [
      {
        question: "What are the Best AI solutions for small businesses?",
        answer:
          "Lead qualification, appointment booking, customer support, CRM automation, marketing automation, and business intelligence dashboards are usually the strongest first investments.",
      },
      {
        question: "Can small businesses afford custom AI?",
        answer:
          "Yes, when the first project is scoped tightly around measurable savings or revenue growth instead of trying to automate everything at once.",
      },
    ],
  },
];

// Base guides plus AEO answer content and new question guides (see aiGuideEnhancements.ts).
export const aiGuidePages: AiGuidePage[] = [
  ...baseAiGuidePages.map(enhanceAiGuidePage),
  ...newAiGuidePages,
];

export function getIndustrySolutionPage(slug: string) {
  return industrySolutionPages.find((page) => page.slug === slug);
}

export function getAiGuidePage(slug: string) {
  return aiGuidePages.find((page) => page.slug === slug);
}

export const additionalIndustrySolutionPages: IndustrySolutionPage[] = [
  {
    slug: "saas",
    keyword: "AI Solutions for SaaS",
    description:
      "AI Solutions for SaaS teams focused on lead qualification, onboarding, support automation, churn reduction, and product-driven customer workflows.",
    audience:
      "SaaS founders, revenue teams, product teams, and customer success operations",
    intro:
      "SaaS teams need AI that improves qualification, onboarding, support, and retention without creating another disconnected tool layer.",
    painPoints: [
      "Low-fit leads consume sales time",
      "Onboarding questions create repetitive support work",
      "Churn signals arrive too late",
      "Customer context is scattered across tools",
    ],
    systems: [
      {
        title: "AI lead qualification and routing",
        description:
          "Capture fit, urgency, use case, and buyer context before routing leads to sales.",
      },
      {
        title: "Onboarding and support automation",
        description:
          "Answer setup questions, handle FAQs, and route issues with shared context.",
      },
      {
        title: "Churn and lifecycle intelligence",
        description:
          "Summarize product signals and trigger retention workflows earlier.",
      },
    ],
    outcomes: [
      "Higher demo quality",
      "Faster onboarding support",
      "Lower support load",
      "Better retention visibility",
    ],
    faqs: [
      {
        question: "What AI Solutions for SaaS create the fastest ROI?",
        answer:
          "Lead qualification, onboarding support, AI helpdesk workflows, and churn detection are usually the strongest first investments.",
      },
      {
        question: "Can AI Solutions for SaaS work with existing tools?",
        answer:
          "Yes. We design around your CRM, helpdesk, analytics, product data, and customer success stack.",
      },
    ],
  },
  {
    slug: "agencies",
    keyword: "AI Solutions for Agencies",
    description:
      "AI Solutions for Agencies that automate qualification, proposal support, reporting, client updates, and delivery coordination.",
    audience:
      "Marketing agencies, creative agencies, web agencies, and client service teams",
    intro:
      "Agencies gain leverage when AI reduces repetitive proposal, reporting, and communication work while leaving strategy and creativity with the team.",
    painPoints: [
      "Proposal work consumes senior time",
      "Reporting creates delivery drag",
      "Client updates are inconsistent",
      "Inbound leads are not qualified cleanly",
    ],
    systems: [
      {
        title: "Lead qualification and discovery support",
        description:
          "Capture fit, budget, timeline, and scope before the first strategy call.",
      },
      {
        title: "Proposal and reporting assistance",
        description:
          "Accelerate scope drafts, summaries, and recurring reporting tasks.",
      },
      {
        title: "Client service automation",
        description:
          "Reduce repetitive updates and workflow-routing overhead.",
      },
    ],
    outcomes: [
      "Faster proposal turnaround",
      "Lower delivery admin",
      "More consistent client communication",
      "Higher team leverage",
    ],
    faqs: [
      {
        question: "What AI Solutions for Agencies create the fastest ROI?",
        answer:
          "Lead qualification, proposal support, reporting automation, and client communication workflows usually create the fastest return.",
      },
      {
        question: "Can agencies use AI without making delivery generic?",
        answer:
          "Yes. AI should remove repetitive operational work while keeping strategy and creative judgement with your team.",
      },
    ],
  },
  {
    slug: "staffing-recruitment",
    keyword: "AI Solutions for Staffing and Recruitment",
    description:
      "AI Solutions for Staffing and Recruitment that automate intake, qualification, candidate follow-up, scheduling, CRM hygiene, and reporting.",
    audience:
      "Staffing agencies, recruiting firms, and high-volume hiring operations",
    intro:
      "Staffing teams lose time on repetitive intake and inconsistent follow-up. Exilence builds AI systems that streamline candidate and client workflows while preserving recruiter judgement.",
    painPoints: [
      "Recruiters spend too much time on early qualification",
      "Candidate follow-up is inconsistent",
      "CRM hygiene depends on manual work",
      "Pipeline visibility is weak",
    ],
    systems: [
      {
        title: "Recruitment lead qualification",
        description:
          "Capture role requirements, urgency, budget, and fit signals before routing.",
      },
      {
        title: "Candidate intake support",
        description:
          "Automate screening questions, summaries, and follow-up workflows.",
      },
      {
        title: "Pipeline automation and reporting",
        description:
          "Handle reminders, updates, and reporting across stages.",
      },
    ],
    outcomes: [
      "Faster qualification",
      "Better response consistency",
      "Cleaner CRM data",
      "Higher recruiter leverage",
    ],
    faqs: [
      {
        question: "How can AI Solutions for Staffing and Recruitment help?",
        answer:
          "AI can automate early qualification, candidate follow-up, scheduling, and system updates so recruiters spend more time on relationships and placement decisions.",
      },
      {
        question: "Can AI replace recruiters?",
        answer:
          "No. It works best removing repetitive admin while recruiters keep ownership of evaluation and hiring judgement.",
      },
    ],
  },
  {
    slug: "legal-services",
    keyword: "AI Solutions for Legal Services",
    description:
      "AI Solutions for Legal Services that automate intake, document workflows, matter updates, research support, and legal operations reporting.",
    audience:
      "Law firms, legal operations teams, and compliance-focused service organizations",
    intro:
      "Legal teams need operational leverage without compromising quality or trust. Exilence builds AI systems for intake, workflow support, and communication while leaving legal judgement with qualified professionals.",
    painPoints: [
      "Client intake is slow",
      "Admin work reduces billable capacity",
      "Status updates consume senior time",
      "Document workflows are inconsistent",
    ],
    systems: [
      {
        title: "Legal intake automation",
        description:
          "Collect matter context, documents, and urgency before routing.",
      },
      {
        title: "Document and matter workflow support",
        description:
          "Assist with summaries, notes, and communication workflows.",
      },
      {
        title: "Legal operations dashboards",
        description:
          "Track intake speed, workload, and matter flow.",
      },
    ],
    outcomes: [
      "Faster intake",
      "Lower admin load",
      "More consistent communication",
      "Clearer operational visibility",
    ],
    faqs: [
      {
        question: "Can AI Solutions for Legal Services make legal decisions?",
        answer:
          "No. Exilence focuses on operations, intake, workflow support, and documentation assistance while legal advice stays with licensed professionals.",
      },
      {
        question: "What legal workflows are best to automate first?",
        answer:
          "Intake, document collection, internal updates, and operational reporting are usually the strongest first workflows.",
      },
    ],
  },
];

export const allIndustrySolutionPages: IndustrySolutionPage[] = [
  ...industrySolutionPages,
  ...additionalIndustrySolutionPages,
];

export function getAllIndustrySolutionPage(slug: string) {
  return allIndustrySolutionPages.find((page) => page.slug === slug);
}

export type AiGuideRelatedResource = {
  label: string;
  href: string;
};

export const aiGuideRelatedResources: Record<string, AiGuideRelatedResource[]> = {
  ...newAiGuideRelatedResources,
  "how-can-ai-automate-my-business": [
    { label: "AI Automation Services", href: "/services/ai-automation" },
    { label: "AI Automation Opportunity Finder", href: "/ai-automation-opportunity-finder" },
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
  ],
  "how-much-does-ai-automation-cost": [
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
    { label: "n8n Automation Services", href: "/services/n8n-automation" },
    { label: "AI Integration Services", href: "/services/ai-integration" },
  ],
  "what-business-processes-should-be-automated": [
    { label: "AI Automation Services", href: "/services/ai-automation" },
    { label: "AI Agent Development", href: "/services/autonomous-agent-systems" },
    { label: "Case Studies", href: "/work" },
  ],
  "how-do-ai-agents-work": [
    { label: "AI Agent Development", href: "/services/autonomous-agent-systems" },
    { label: "AI Integration Services", href: "/services/ai-integration" },
    { label: "AI Automation Services", href: "/services/ai-automation" },
  ],
  "what-is-agentic-ai": [
    { label: "AI Agent Development", href: "/services/autonomous-agent-systems" },
    { label: "Custom AI Software Development", href: "/services/ai-product-architecture" },
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
  ],
  "how-can-ai-increase-sales": [
    { label: "AI Sales & Marketing Automation", href: "/services/autonomous-growth-systems" },
    { label: "AI Automation Services", href: "/services/ai-automation" },
    { label: "AI Opportunity Finder", href: "/ai-automation-opportunity-finder" },
  ],
  "how-can-ai-reduce-operational-costs": [
    { label: "AI Automation Services", href: "/services/ai-automation" },
    { label: "n8n Automation Services", href: "/services/n8n-automation" },
    { label: "AI Analytics & Decision Intelligence", href: "/services/intelligence-decision-systems" },
  ],
  "best-ai-solutions-for-small-businesses": [
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
    { label: "AI Automation Opportunity Finder", href: "/ai-automation-opportunity-finder" },
    { label: "AI Automation Services", href: "/services/ai-automation" },
  ],
};
