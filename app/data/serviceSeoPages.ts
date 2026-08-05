export type ServiceSeoIcon =
  | "bot"
  | "workflow"
  | "message"
  | "chart"
  | "layers"
  | "plug"
  | "settings"
  | "shield";

export interface ServiceSeoPageConfig {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  title: string;
  description: string;
  heroPoints: string[];
  overviewTitle: string;
  overviewDescription: string;
  capabilities: Array<{
    title: string;
    description: string;
    icon: ServiceSeoIcon;
  }>;
  workflows: Array<{
    title: string;
    description: string;
  }>;
  deliverySteps: Array<{
    title: string;
    description: string;
  }>;
  integrations: string[];
  integrationGroups?: Array<{
    title: string;
    description: string;
    items: Array<{
      name: string;
      detail: string;
    }>;
  }>;
  visualMap?: {
    eyebrow: string;
    title: string;
    description: string;
    primaryLabel: string;
    supportingLabels: string[];
    layers: Array<{
      title: string;
      items: string[];
    }>;
  };
  outcomes: Array<{
    title: string;
    description: string;
  }>;
  fit: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
}

export const serviceSeoPages: Record<string, ServiceSeoPageConfig> = {
  "mobile-app-development-company": {
    slug: "mobile-app-development-company",
    metaTitle: "Mobile App Development Company for iOS, Android & AI Apps | Exilence",
    metaDescription:
      "Exilence is a mobile app development company building iOS, Android, cross-platform, and AI-powered mobile apps for startups, businesses, and growth teams.",
    keywords: [
      "mobile app development company",
      "mobile app development services",
      "app development company",
      "iOS app development company",
      "Android app development company",
      "AI mobile app development",
      "cross platform app development",
    ],
    eyebrow: "Mobile App Development Company",
    title: "Mobile App Development Company for AI-Powered Digital Products",
    description:
      "We design and build mobile apps for businesses that need polished user experiences, reliable product architecture, and intelligent features that can scale across iOS, Android, and the web.",
    heroPoints: [
      "iOS, Android, and cross-platform apps",
      "AI-powered product features and workflows",
      "Product strategy, UX, build, launch, and iteration",
    ],
    overviewTitle: "Mobile apps built around business outcomes",
    overviewDescription:
      "A strong mobile app is not only screens and code. It needs clear user journeys, stable architecture, fast performance, secure data flow, and a roadmap that connects product usage to revenue, retention, or operational leverage.",
    capabilities: [
      {
        title: "iOS and Android app development",
        description:
          "Build production-ready mobile applications with the right native or cross-platform approach for your budget, timeline, and product goals.",
        icon: "layers",
      },
      {
        title: "AI-powered mobile features",
        description:
          "Add AI chat, recommendations, summaries, image analysis, automation, or decision support directly into the mobile user experience.",
        icon: "bot",
      },
      {
        title: "UX and product design",
        description:
          "Shape onboarding, navigation, core flows, dashboards, and conversion moments so users understand the app quickly and keep coming back.",
        icon: "workflow",
      },
      {
        title: "Backend and API development",
        description:
          "Design the server logic, databases, authentication, integrations, and admin workflows that keep the app useful after launch.",
        icon: "plug",
      },
      {
        title: "MVP and product iteration",
        description:
          "Launch the first useful version fast, learn from real usage, and improve the app with clear product and engineering priorities.",
        icon: "settings",
      },
      {
        title: "Security and scalability",
        description:
          "Plan authentication, permissions, data protection, analytics, and infrastructure so the app can grow without fragile rewrites.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "Startup MVP app development",
        description:
          "Turn an idea into a usable app with focused scope, clean onboarding, core feature delivery, analytics, and a roadmap for the next version.",
      },
      {
        title: "Business mobile apps",
        description:
          "Build customer portals, booking apps, loyalty experiences, internal tools, field apps, and mobile workflows connected to real operations.",
      },
      {
        title: "AI mobile app experiences",
        description:
          "Use AI to personalize journeys, answer questions, summarize data, automate repetitive actions, and make the app more useful over time.",
      },
      {
        title: "Web and mobile product systems",
        description:
          "Create connected web dashboards, admin panels, APIs, and mobile apps so the product works as one system instead of isolated screens.",
      },
    ],
    deliverySteps: [
      {
        title: "Product discovery",
        description:
          "We define users, goals, core workflows, launch scope, technical risks, and the fastest path to a mobile product people can actually use.",
      },
      {
        title: "UX and architecture",
        description:
          "We map the app structure, data model, integrations, AI features, admin needs, and the technical architecture behind the experience.",
      },
      {
        title: "Design and development",
        description:
          "We build the app, backend, integrations, analytics, and AI features with iterative demos so the product stays aligned with business goals.",
      },
      {
        title: "Launch and optimization",
        description:
          "We prepare for store submission or web distribution, test important flows, monitor performance, and prioritize improvements after launch.",
      },
    ],
    integrations: [
      "React Native",
      "Next.js",
      "Node.js",
      "Supabase",
      "Firebase",
      "Stripe",
      "OpenAI",
      "Claude",
      "Gemini",
      "CRM systems",
      "Analytics tools",
      "Custom APIs",
    ],
    integrationGroups: [
      {
        title: "Mobile app layer",
        description: "The customer-facing app experience across iOS and Android.",
        items: [
          {
            name: "React Native",
            detail: "Cross-platform mobile app development for iOS and Android.",
          },
        ],
      },
      {
        title: "Product backend and web layer",
        description: "The API, admin, web, and server foundation behind the app.",
        items: [
          {
            name: "Next.js",
            detail: "Web app, admin dashboard, landing pages, and server-rendered product surfaces.",
          },
          {
            name: "Node.js",
            detail: "Backend logic, APIs, jobs, integrations, and secure service orchestration.",
          },
          {
            name: "Custom APIs",
            detail: "Purpose-built API connections for internal systems, partner tools, and app features.",
          },
        ],
      },
      {
        title: "Data, auth, and realtime foundation",
        description: "The layer that manages accounts, permissions, app data, and realtime behavior.",
        items: [
          {
            name: "Supabase",
            detail: "Postgres database, authentication, storage, realtime features, and admin workflows.",
          },
          {
            name: "Firebase",
            detail: "Mobile-friendly auth, notifications, analytics, and realtime app capabilities where useful.",
          },
        ],
      },
      {
        title: "Revenue and business operations",
        description: "The systems that connect the mobile app to business outcomes.",
        items: [
          {
            name: "Stripe",
            detail: "Payments, subscriptions, checkout flows, billing, and revenue events.",
          },
          {
            name: "CRM systems",
            detail: "Lead, customer, sales, support, and lifecycle data connected to the product.",
          },
          {
            name: "Analytics tools",
            detail: "User behavior, funnels, activation, retention, and product performance tracking.",
          },
        ],
      },
      {
        title: "AI intelligence layer",
        description: "The model layer for smarter app experiences and automated workflows.",
        items: [
          {
            name: "OpenAI",
            detail: "AI chat, assistants, summarization, classification, and workflow intelligence.",
          },
          {
            name: "Claude",
            detail: "Long-context reasoning, content workflows, support logic, and document-heavy use cases.",
          },
          {
            name: "Gemini",
            detail: "Multimodal AI features, Google ecosystem fit, and model routing options.",
          },
        ],
      },
    ],
    visualMap: {
      eyebrow: "Product Architecture",
      title: "A complete mobile app system, not just screens",
      description:
        "The mobile experience connects to secure data, payments, AI capabilities, analytics, and the admin tools your team needs to operate the product after launch.",
      primaryLabel: "Mobile App",
      supportingLabels: ["iOS", "Android", "AI features"],
      layers: [
        {
          title: "User experience",
          items: ["Onboarding", "Core app flows", "Push-ready journeys"],
        },
        {
          title: "Product backend",
          items: ["Authentication", "Database", "APIs"],
        },
        {
          title: "Business systems",
          items: ["Payments", "CRM", "Analytics"],
        },
        {
          title: "AI layer",
          items: ["Chat", "Recommendations", "Workflow automation"],
        },
      ],
    },
    outcomes: [
      {
        title: "Faster product launch",
        description:
          "Move from concept to a usable mobile app with a clear build plan and less wasted engineering effort.",
      },
      {
        title: "Better user adoption",
        description:
          "Give users a focused, polished experience that makes the core value clear from the first session.",
      },
      {
        title: "AI-enabled differentiation",
        description:
          "Use AI features where they make the app more useful, personal, or operationally valuable instead of adding AI as a gimmick.",
      },
      {
        title: "Scalable product foundation",
        description:
          "Build the backend, data flows, integrations, and app architecture in a way that can support future releases.",
      },
    ],
    fit: [
      "Startups building a mobile app MVP",
      "Businesses turning web workflows into mobile experiences",
      "Teams that want AI features inside a practical app",
      "Companies needing mobile, backend, and web systems built together",
    ],
    faqs: [
      {
        question: "What does a mobile app development company do?",
        answer:
          "A mobile app development company helps plan, design, build, launch, and improve mobile applications for iOS, Android, or cross-platform use. Exilence also connects apps with backend systems, AI features, APIs, and analytics.",
      },
      {
        question: "Can Exilence build AI-powered mobile apps?",
        answer:
          "Yes. We can add AI chat, recommendations, summarization, automation, image analysis, data-driven insights, and workflow intelligence inside mobile app experiences.",
      },
      {
        question: "Should we build native or cross-platform?",
        answer:
          "It depends on performance needs, product complexity, budget, and timeline. Many business apps can launch well with a cross-platform approach, while some products need native implementation for deeper device capabilities.",
      },
      {
        question: "Do you build the backend and admin dashboard too?",
        answer:
          "Yes. Most mobile apps need a backend, database, APIs, authentication, analytics, and admin workflows. We can build the full product system around the app.",
      },
    ],
  },
  "ai-automation": {
    slug: "ai-automation",
    metaTitle: "AI Automation Services & Workflow Automation Company | Exilence",
    metaDescription:
      "AI automation services for CRM, support, operations, reporting, and business process automation with AI. Exilence builds custom workflow automation systems for modern teams.",
    keywords: [
      "AI automation services",
      "AI automation company",
      "business process automation with AI",
      "AI workflow automation services",
      "custom AI automation",
      "enterprise AI automation",
    ],
    eyebrow: "AI Automation Services",
    title: "AI Automation Services for Revenue, Operations, and Support",
    description:
      "We design and deploy custom AI automation systems that remove repetitive work, speed up follow-up, and connect your business tools into one intelligent operating layer.",
    heroPoints: [
      "CRM and lead routing automation",
      "Customer support and inbox workflows",
      "Reporting, approvals, and ops handoffs",
    ],
    overviewTitle: "What AI automation means in practice",
    overviewDescription:
      "For most teams, AI automation is not a single chatbot. It is a connected system of workflows, AI decisions, and business logic that moves work forward across sales, support, marketing, and internal operations.",
    capabilities: [
      {
        title: "Lead capture and qualification",
        description:
          "Score inbound leads, route them to the right owner, and trigger fast follow-up based on urgency, fit, and buying stage.",
        icon: "bot",
      },
      {
        title: "Support and service workflows",
        description:
          "Deflect repetitive questions, summarize tickets, and push escalations into the right support or operations queue.",
        icon: "message",
      },
      {
        title: "Internal operations automation",
        description:
          "Automate approvals, onboarding, reporting, and handoffs between teams without adding more manual admin work.",
        icon: "workflow",
      },
      {
        title: "AI-assisted reporting",
        description:
          "Transform scattered activity across tools into usable summaries, alerts, and next-step recommendations.",
        icon: "chart",
      },
      {
        title: "Rules plus agentic logic",
        description:
          "Combine deterministic workflow rules with AI-driven reasoning where context, judgment, and routing matter.",
        icon: "layers",
      },
      {
        title: "Monitoring and optimization",
        description:
          "Track failures, tighten prompts, and refine workflow logic so the system improves instead of decaying over time.",
        icon: "settings",
      },
    ],
    workflows: [
      {
        title: "Sales follow-up automation",
        description:
          "When a lead submits a form or requests a demo, the system can qualify the inquiry, enrich the record, notify sales, and trigger tailored follow-up sequences.",
      },
      {
        title: "Customer support triage",
        description:
          "Incoming support requests can be categorized, summarized, answered when appropriate, and escalated with complete context when human review is needed.",
      },
      {
        title: "Operational reporting",
        description:
          "Instead of pulling data manually each week, teams can receive AI-generated summaries of pipeline movement, support trends, fulfillment issues, or campaign performance.",
      },
      {
        title: "Cross-functional handoffs",
        description:
          "Marketing, sales, delivery, and support can share the same operating logic so information does not get lost between tools or people.",
      },
    ],
    deliverySteps: [
      {
        title: "Workflow audit",
        description:
          "We identify the processes that are repetitive, slow, expensive, or inconsistent enough to benefit from AI automation.",
      },
      {
        title: "System design",
        description:
          "We map triggers, decisions, integrations, ownership rules, and the places where AI should reason versus where strict rules should apply.",
      },
      {
        title: "Build and integration",
        description:
          "We connect your CRM, forms, inboxes, docs, databases, and APIs into a working automation layer built around real operational needs.",
      },
      {
        title: "Launch and optimization",
        description:
          "We monitor outputs, refine prompts, handle edge cases, and make sure the system is dependable before scaling usage.",
      },
    ],
    integrations: [
      "HubSpot",
      "Salesforce",
      "Pipedrive",
      "Slack",
      "Gmail",
      "Google Sheets",
      "Notion",
      "Airtable",
      "Zapier",
      "n8n",
      "Custom APIs",
      "Internal dashboards",
    ],
    outcomes: [
      {
        title: "Less manual work",
        description:
          "Free up the team from repetitive routing, updating, and chasing so they can focus on judgment-heavy work.",
      },
      {
        title: "Faster response times",
        description:
          "Move faster on sales and support moments that directly affect conversion, retention, and customer satisfaction.",
      },
      {
        title: "Cleaner execution",
        description:
          "Standardize follow-up and operating logic so fewer tasks fall through gaps between teams and tools.",
      },
      {
        title: "Better decision support",
        description:
          "Give operators and leaders better visibility into what is happening now and where intervention matters most.",
      },
    ],
    fit: [
      "Teams handling recurring inbound leads or support volume",
      "Businesses with CRM, reporting, or handoff friction",
      "Operators who want AI embedded into actual workflows, not just chat interfaces",
      "Companies that need custom automation around their own stack and process design",
    ],
    faqs: [
      {
        question: "What is the difference between AI automation and workflow automation?",
        answer:
          "Workflow automation follows predefined rules, while AI automation can also interpret context, classify inputs, summarize information, and support decisions. The strongest systems often combine both.",
      },
      {
        question: "What business processes can AI automate?",
        answer:
          "Common examples include lead qualification, customer support triage, reporting, internal approvals, onboarding workflows, inbox handling, and operational follow-up across CRM and messaging systems.",
      },
      {
        question: "How much do AI automation services cost?",
        answer:
          "The right scope depends on workflow complexity, integration depth, and volume. Most projects start with one high-value workflow and expand after early wins are proven.",
      },
      {
        question: "How do you choose the first workflow to automate?",
        answer:
          "We look for processes that are repetitive, high-frequency, operationally important, and easy to measure. That usually creates the fastest path to visible ROI.",
      },
    ],
  },
  "n8n-automation": {
    slug: "n8n-automation",
    metaTitle: "n8n Automation Services & n8n Workflow Development | Exilence",
    metaDescription:
      "n8n automation services for workflow development, CRM automation, API integrations, self-hosted n8n setups, and AI-powered orchestration. Build reliable n8n systems with Exilence.",
    keywords: [
      "n8n automation services",
      "n8n automation agency",
      "n8n consultant",
      "n8n workflow automation",
      "n8n integration services",
      "n8n AI automation",
    ],
    eyebrow: "n8n Automation Services",
    title: "n8n Automation Services for Custom Workflow and AI Orchestration",
    description:
      "We build, repair, and scale n8n workflows for teams that need more control than Zapier-style automations and want AI woven directly into operational systems.",
    heroPoints: [
      "Custom workflow builds and workflow repair",
      "AI agents inside n8n orchestration",
      "Self-hosted and integration-heavy setups",
    ],
    overviewTitle: "Why teams choose n8n",
    overviewDescription:
      "n8n is a strong fit when workflows need custom logic, webhook control, API flexibility, or AI orchestration that is hard to manage inside lighter automation tools.",
    capabilities: [
      {
        title: "Workflow architecture",
        description:
          "Design reliable n8n workflows around real triggers, branching logic, retries, alerts, and system dependencies.",
        icon: "workflow",
      },
      {
        title: "CRM and pipeline automation",
        description:
          "Automate lead capture, qualification, updates, routing, follow-up triggers, and downstream delivery logic across your sales stack.",
        icon: "bot",
      },
      {
        title: "API and webhook integrations",
        description:
          "Connect custom applications, internal tools, third-party services, and data sources through robust webhook and API flows.",
        icon: "plug",
      },
      {
        title: "AI workflow orchestration",
        description:
          "Use n8n to coordinate prompts, tool use, summarization, classification, and multi-step business logic around AI outputs.",
        icon: "layers",
      },
      {
        title: "Error handling and monitoring",
        description:
          "Set up retries, fallbacks, alerting, and logs so important workflows stay dependable when systems fail or inputs change.",
        icon: "shield",
      },
      {
        title: "Migration and cleanup",
        description:
          "Rebuild brittle Zapier or Make automations into n8n when you need better visibility, cost control, and customization.",
        icon: "settings",
      },
    ],
    workflows: [
      {
        title: "Lead and CRM automation",
        description:
          "Capture website leads, validate and enrich data, push records into the CRM, notify owners, and start follow-up sequences across the stack.",
      },
      {
        title: "Gmail and Google Sheets automation",
        description:
          "Parse inbound emails, create structured records, update sheets or dashboards, and trigger downstream actions without manual copying.",
      },
      {
        title: "AI-assisted ops workflows",
        description:
          "Use AI inside n8n to classify requests, summarize information, generate responses, or recommend next actions before routing work.",
      },
      {
        title: "Internal system syncs",
        description:
          "Keep multiple tools aligned when sales, support, fulfillment, or finance depend on the same data moving across systems correctly.",
      },
    ],
    deliverySteps: [
      {
        title: "Workflow audit and mapping",
        description:
          "We review the current process, identify breakpoints, and define the business logic, owners, and integrations behind the workflow.",
      },
      {
        title: "n8n build and testing",
        description:
          "We build the workflow, handle authentication and edge cases, and test for both normal paths and failure scenarios.",
      },
      {
        title: "Deployment and monitoring",
        description:
          "We launch with logging, alerting, and retry logic so the workflow can run with confidence in production.",
      },
      {
        title: "Iteration and expansion",
        description:
          "Once the first workflow is stable, we expand the automation layer into adjacent processes with the same architecture discipline.",
      },
    ],
    integrations: [
      "n8n",
      "HubSpot",
      "Salesforce",
      "Gmail",
      "Google Sheets",
      "Slack",
      "Airtable",
      "Notion",
      "Stripe",
      "Webhook endpoints",
      "REST APIs",
      "Internal tools",
    ],
    outcomes: [
      {
        title: "More control",
        description:
          "Gain deeper visibility and customization than lighter automation tools usually allow.",
      },
      {
        title: "Better reliability",
        description:
          "Build workflows with stronger handling for retries, failures, branching, and operational edge cases.",
      },
      {
        title: "Cleaner AI orchestration",
        description:
          "Use n8n as the operational layer that connects AI outputs to real systems and next steps.",
      },
      {
        title: "Scalable workflow design",
        description:
          "Create automation that can expand across sales, support, operations, and reporting instead of staying trapped in one isolated use case.",
      },
    ],
    fit: [
      "Teams outgrowing Zapier or Make",
      "Companies with integration-heavy workflows and custom APIs",
      "Businesses that want AI logic inside operational automation",
      "Organizations considering self-hosted or more controlled automation infrastructure",
    ],
    faqs: [
      {
        question: "When should I use n8n instead of Zapier or Make?",
        answer:
          "n8n is often the better fit when you need deeper customization, webhook control, branching logic, API-heavy workflows, or tighter control over how automation is hosted and managed.",
      },
      {
        question: "Can n8n be used with AI agents?",
        answer:
          "Yes. n8n works well as an orchestration layer for AI-driven workflows, tool calling, routing logic, summarization, and multi-step business processes tied to real systems.",
      },
      {
        question: "Do you support existing n8n workflows?",
        answer:
          "Yes. We can audit, repair, optimize, and extend workflows that are already running or partially built.",
      },
      {
        question: "Do you handle self-hosted n8n environments?",
        answer:
          "Yes. When the project requires it, we can support self-hosted n8n setups, deployment planning, and monitoring considerations.",
      },
    ],
  },
  "ai-consulting": {
    slug: "ai-consulting",
    metaTitle: "AI Consulting Services & AI Implementation Roadmaps | Exilence",
    metaDescription:
      "AI consulting services for workflow audits, opportunity discovery, implementation roadmaps, AI automation strategy, data readiness, and build-versus-buy recommendations.",
    keywords: [
      "AI consulting services",
      "AI consulting company",
      "AI strategy consulting",
      "AI implementation consulting",
      "AI automation consulting",
      "AI transformation consulting",
    ],
    eyebrow: "AI Consulting Services",
    title: "AI Consulting Services for Opportunity Discovery and Implementation Roadmaps",
    description:
      "We help teams identify where AI will actually create leverage, prioritize the right opportunities, and turn vague AI ambition into a practical build roadmap.",
    heroPoints: [
      "Workflow and operations audit",
      "ROI and feasibility prioritization",
      "Architecture and implementation roadmap",
    ],
    overviewTitle: "This is not generic AI strategy",
    overviewDescription:
      "Our consulting offer is designed around operations, systems, data, and implementation readiness. The goal is to leave with a clear plan for what to automate, what to integrate, and what should wait.",
    capabilities: [
      {
        title: "Business workflow audit",
        description:
          "Review how work moves today across teams, tools, approvals, handoffs, and customer touchpoints.",
        icon: "workflow",
      },
      {
        title: "AI opportunity identification",
        description:
          "Find the processes where AI can reduce manual work, improve response speed, or raise decision quality.",
        icon: "chart",
      },
      {
        title: "Prioritization by ROI and feasibility",
        description:
          "Separate the high-impact near-term opportunities from the ideas that are expensive, unclear, or not ready yet.",
        icon: "layers",
      },
      {
        title: "Data and integration readiness",
        description:
          "Assess whether the business has the systems, structure, and access needed to support the proposed automation or AI workflow.",
        icon: "plug",
      },
      {
        title: "Architecture recommendations",
        description:
          "Map the right combination of AI models, workflow tools, databases, APIs, dashboards, and operational controls.",
        icon: "settings",
      },
      {
        title: "Risk and governance review",
        description:
          "Account for reliability, human review, security, failure modes, and rollout discipline before implementation begins.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "AI opportunity roadmap",
        description:
          "Useful for founders and operators who know AI matters but need clarity on where to start and what will create measurable business value first.",
      },
      {
        title: "Automation planning before implementation",
        description:
          "Helpful when teams are considering a build but want architecture, scope, cost drivers, and system priorities defined first.",
      },
      {
        title: "Build-versus-buy evaluation",
        description:
          "We assess whether an internal workflow needs custom development, vendor tooling, a lightweight automation layer, or no AI at all.",
      },
      {
        title: "Executive decision support",
        description:
          "Leadership teams can use the consulting process to align operations, data, and investment decisions before launching an AI program.",
      },
    ],
    deliverySteps: [
      {
        title: "Discovery",
        description:
          "We gather business context, current process details, systems in use, and the outcomes leadership is trying to improve.",
      },
      {
        title: "Audit and analysis",
        description:
          "We review workflows, friction points, data dependencies, and the best places to apply AI, automation, or better system design.",
      },
      {
        title: "Roadmap creation",
        description:
          "We package the findings into a practical implementation roadmap with priorities, architecture guidance, and rollout recommendations.",
      },
      {
        title: "Implementation planning",
        description:
          "If needed, we translate the roadmap into a scoped build sequence with timelines, ownership, and decision checkpoints.",
      },
    ],
    integrations: [
      "CRM systems",
      "Support platforms",
      "Data warehouses",
      "Internal tools",
      "Knowledge bases",
      "Automation layers",
      "OpenAI",
      "Claude",
      "Gemini",
      "n8n",
      "Reporting tools",
      "Custom APIs",
    ],
    outcomes: [
      {
        title: "Clearer priorities",
        description:
          "Know which AI opportunities deserve immediate investment and which ones should wait.",
      },
      {
        title: "Lower implementation risk",
        description:
          "Reduce false starts by defining architecture, rollout logic, and governance before building.",
      },
      {
        title: "Stronger ROI logic",
        description:
          "Tie AI initiatives to actual business workflows, costs, and measurable operational outcomes.",
      },
      {
        title: "Better executive alignment",
        description:
          "Create a shared view across leadership, operations, and technical stakeholders before committing build budget.",
      },
    ],
    fit: [
      "Companies exploring AI but unsure where to begin",
      "Teams choosing between automation, integration, and full custom builds",
      "Operators who need a roadmap before implementation starts",
      "Leaders who want practical AI strategy connected to real business systems",
    ],
    faqs: [
      {
        question: "What do AI consulting services include?",
        answer:
          "Our consulting work typically includes workflow audits, opportunity identification, ROI prioritization, integration and data review, architecture recommendations, and a practical implementation roadmap.",
      },
      {
        question: "Is this useful if we are not ready to build yet?",
        answer:
          "Yes. Consulting is often most valuable before implementation, because it helps teams avoid building the wrong thing or investing in workflows that are not ready.",
      },
      {
        question: "Do you also implement the roadmap?",
        answer:
          "Yes. We can deliver the roadmap as a standalone engagement or continue into design, automation, integration, and development once priorities are clear.",
      },
      {
        question: "Can AI consulting help small and mid-sized businesses?",
        answer:
          "Yes. Smaller teams often benefit the most from prioritization, because the right first automation can save time and create leverage without a large transformation program.",
      },
    ],
  },
  "ai-integration": {
    slug: "ai-integration",
    metaTitle: "AI Integration Services for CRM, Internal Tools, and Workflows | Exilence",
    metaDescription:
      "AI integration services for CRM systems, internal tools, support platforms, knowledge bases, and custom applications. Connect OpenAI, Claude, or Gemini to existing business systems.",
    keywords: [
      "AI integration services",
      "AI API integration",
      "OpenAI integration services",
      "LLM integration services",
      "AI integration company",
      "AI workflow integration",
    ],
    eyebrow: "AI Integration Services",
    title: "AI Integration Services for Existing Business Systems and Internal Tools",
    description:
      "We integrate AI into the systems you already run so teams can add automation, intelligence, and AI-assisted workflows without rebuilding the whole business stack.",
    heroPoints: [
      "CRM, support, and internal tool integrations",
      "Knowledge base and document workflows",
      "API, security, and access control planning",
    ],
    overviewTitle: "Build versus integrate",
    overviewDescription:
      "Not every company needs a net-new AI product. Many need AI integrated into the systems they already use so the business gains capability without adding disconnected software.",
    capabilities: [
      {
        title: "CRM AI integrations",
        description:
          "Add AI summarization, qualification, routing, enrichment, and follow-up logic directly into CRM-driven workflows.",
        icon: "plug",
      },
      {
        title: "Support system integrations",
        description:
          "Connect AI to ticketing, support inboxes, help content, and escalation paths so service teams work faster with better context.",
        icon: "message",
      },
      {
        title: "Knowledge and document integrations",
        description:
          "Connect internal docs, FAQs, knowledge bases, SOPs, and structured data so AI can answer, summarize, or guide work accurately.",
        icon: "layers",
      },
      {
        title: "Internal tool enhancement",
        description:
          "Embed AI capabilities into dashboards, portals, back-office tools, and operator interfaces your team already depends on.",
        icon: "bot",
      },
      {
        title: "API and orchestration design",
        description:
          "Handle authentication, model routing, webhooks, data flow, and operational logic across the full integration layer.",
        icon: "workflow",
      },
      {
        title: "Security and control",
        description:
          "Design access boundaries, review paths, testing, and monitoring so the integration is usable and safe in production.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "AI in CRM workflows",
        description:
          "Summarize calls, qualify leads, enrich records, recommend next actions, and automate follow-up in the systems sales already use.",
      },
      {
        title: "AI for internal support and ops",
        description:
          "Help teams search internal knowledge, draft responses, triage requests, and move work across operational queues faster.",
      },
      {
        title: "AI-powered knowledge access",
        description:
          "Turn fragmented documentation and content into a usable assistant layer that helps employees or customers find answers quickly.",
      },
      {
        title: "AI inside existing products",
        description:
          "Add AI features to software products or internal tools where users already work instead of forcing adoption of a separate experience.",
      },
    ],
    deliverySteps: [
      {
        title: "System discovery",
        description:
          "We map the current stack, user flows, permissions, data sources, and the places where AI can be introduced safely and usefully.",
      },
      {
        title: "Integration architecture",
        description:
          "We define the model layer, APIs, workflow orchestration, data retrieval, fallback logic, and human review points.",
      },
      {
        title: "Implementation",
        description:
          "We connect AI services to your applications, workflows, and data sources while keeping the experience aligned with how teams already work.",
      },
      {
        title: "Testing and monitoring",
        description:
          "We validate outputs, review edge cases, and add observability so the integration performs reliably after launch.",
      },
    ],
    integrations: [
      "OpenAI",
      "Claude",
      "Gemini",
      "HubSpot",
      "Salesforce",
      "Zendesk",
      "Intercom",
      "Slack",
      "Notion",
      "Google Drive",
      "Internal portals",
      "Custom databases",
    ],
    outcomes: [
      {
        title: "Faster adoption",
        description:
          "Teams can use AI inside familiar tools instead of switching to disconnected systems that never become part of daily work.",
      },
      {
        title: "More useful AI",
        description:
          "Integrations become more valuable when AI can access the right context, documents, systems, and business logic.",
      },
      {
        title: "Lower disruption",
        description:
          "Add capability to the current stack without forcing a full product rebuild or process reset.",
      },
      {
        title: "Better operational fit",
        description:
          "Keep AI tied to real tasks, permissions, workflows, and outcomes instead of treating it like a standalone novelty feature.",
      },
    ],
    fit: [
      "Businesses with existing CRM, support, or internal systems",
      "Teams that want AI inside current workflows rather than separate tools",
      "Companies needing AI API integration with real business data",
      "Operators who need secure, production-ready AI adoption across existing systems",
    ],
    faqs: [
      {
        question: "What are AI integration services?",
        answer:
          "AI integration services connect AI models and automation logic to your existing systems such as CRM tools, support platforms, internal apps, databases, and knowledge sources.",
      },
      {
        question: "Can you integrate OpenAI into our current software stack?",
        answer:
          "Yes. We can integrate OpenAI and other model providers into existing workflows, customer-facing experiences, internal tools, and business systems depending on the use case.",
      },
      {
        question: "Do we need a custom AI product to start?",
        answer:
          "Not always. Many companies get more value by integrating AI into the tools and workflows they already use before investing in a larger standalone product build.",
      },
      {
        question: "How do you handle security and access control?",
        answer:
          "We design around permissions, scoped data access, review points, logging, and operational safeguards so the integration fits production needs responsibly.",
      },
    ],
  },
};

export const serviceSeoPageOrder = [
  "mobile-app-development-company",
  "ai-automation",
  "n8n-automation",
  "ai-consulting",
  "ai-integration",
] as const;
