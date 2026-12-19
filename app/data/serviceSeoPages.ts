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
  "ai-mobile-app-development": {
    slug: "ai-mobile-app-development",
    metaTitle: "AI Mobile App Development Services for iOS & Android | Exilence",
    metaDescription:
      "AI mobile app development services for iOS, Android, React Native, Flutter, AI copilots, smart search, personalization, automation, and AI-powered mobile products.",
    keywords: [
      "AI mobile app development services",
      "AI mobile app development company",
      "AI app development services",
      "AI powered mobile app development",
      "custom mobile app development services",
      "mobile app development services",
      "iOS app development services",
      "Android app development services",
      "React Native app development",
      "Flutter app development",
      "mobile AI app development",
    ],
    eyebrow: "AI Mobile App Development Services",
    title: "AI Mobile App Development Services for Smarter iOS and Android Products",
    description:
      "We design and build AI-powered mobile apps that combine polished user experience, reliable product engineering, and practical intelligence such as copilots, smart search, personalization, automation, and data-driven workflows.",
    heroPoints: [
      "AI-native iOS, Android, React Native, and Flutter apps",
      "In-app copilots, chat, search, recommendations, and automation",
      "Backend, APIs, analytics, admin tools, and launch support",
    ],
    overviewTitle: "Mobile apps where AI improves the user journey",
    overviewDescription:
      "AI mobile app development is not just adding a chatbot to an app. The strongest products use AI to remove friction, personalize experiences, automate repetitive actions, summarize information, recommend the next step, and connect mobile usage to the business systems behind the product.",
    capabilities: [
      {
        title: "AI-native mobile product design",
        description:
          "Plan mobile journeys where AI has a clear role in onboarding, discovery, decision support, user actions, and retention.",
        icon: "layers",
      },
      {
        title: "In-app AI copilots",
        description:
          "Build assistants that guide users, answer questions, complete tasks, summarize activity, and surface the next best action inside the app.",
        icon: "bot",
      },
      {
        title: "Smart search and recommendations",
        description:
          "Help users find products, content, people, records, or actions faster with semantic search, ranking, personalization, and recommendation logic.",
        icon: "chart",
      },
      {
        title: "Mobile workflow automation",
        description:
          "Automate booking, approvals, reminders, support intake, lead capture, reporting, and other repeated workflows from the mobile experience.",
        icon: "workflow",
      },
      {
        title: "Backend and AI integrations",
        description:
          "Connect the app to APIs, databases, authentication, analytics, CRM systems, payment flows, model providers, and internal tools.",
        icon: "plug",
      },
      {
        title: "Security and production readiness",
        description:
          "Design permissions, privacy controls, latency strategy, fallback states, logging, testing, and monitoring for reliable AI-powered app launches.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "AI app MVP development",
        description:
          "Turn an app idea into a focused first release with the core user flow, backend foundation, AI feature, analytics, and launch roadmap.",
      },
      {
        title: "AI copilot inside an existing app",
        description:
          "Add a mobile assistant that helps users navigate tasks, answer questions, summarize information, and complete workflows without leaving the app.",
      },
      {
        title: "Mobile commerce and marketplace intelligence",
        description:
          "Use AI for personalized recommendations, product discovery, conversational search, support, loyalty flows, and seller or operator dashboards.",
      },
      {
        title: "Business and field operations apps",
        description:
          "Build mobile tools for sales teams, service teams, field teams, franchise operators, recruiters, consultants, or support staff with AI-assisted workflows.",
      },
    ],
    deliverySteps: [
      {
        title: "Product and AI opportunity discovery",
        description:
          "We define users, core jobs, business goals, data sources, AI use cases, privacy risks, and the smallest launch scope that can prove value.",
      },
      {
        title: "UX, architecture, and model strategy",
        description:
          "We map screens, backend services, integrations, prompt or model flows, cloud versus on-device decisions, and human review points.",
      },
      {
        title: "Mobile app and backend development",
        description:
          "We build the iOS, Android, or cross-platform app, connect APIs and databases, integrate AI providers, and create the admin tools needed to operate it.",
      },
      {
        title: "Testing, launch, and optimization",
        description:
          "We test flows, latency, AI output quality, edge cases, analytics, store readiness, and post-launch improvements so the app can keep getting better.",
      },
    ],
    integrations: [
      "React Native",
      "Flutter",
      "Swift",
      "Kotlin",
      "Next.js",
      "Node.js",
      "Supabase",
      "Firebase",
      "Postgres",
      "Stripe",
      "OpenAI",
      "Claude",
      "Gemini",
      "Push notifications",
      "CRM systems",
      "Analytics tools",
      "Custom APIs",
    ],
    integrationGroups: [
      {
        title: "Mobile experience",
        description:
          "The iOS, Android, or cross-platform app users interact with every day.",
        items: [
          {
            name: "React Native and Flutter",
            detail: "Efficient cross-platform app development for startups and business apps.",
          },
          {
            name: "Swift and Kotlin",
            detail: "Native app development where performance or platform depth matters.",
          },
          {
            name: "Push notifications",
            detail: "Lifecycle messaging, reminders, alerts, and engagement loops.",
          },
        ],
      },
      {
        title: "AI and data layer",
        description:
          "The intelligence layer that powers copilots, recommendations, search, and automation.",
        items: [
          {
            name: "OpenAI, Claude, and Gemini",
            detail: "Model routing for chat, reasoning, summaries, extraction, and multimodal features.",
          },
          {
            name: "Vector search",
            detail: "Semantic search across products, documents, knowledge bases, and user data.",
          },
          {
            name: "Business data",
            detail: "CRM, inventory, support, booking, billing, and analytics data connected to the app.",
          },
        ],
      },
      {
        title: "Product operations",
        description:
          "The systems that help your team manage users, content, payments, workflows, and performance.",
        items: [
          {
            name: "Admin dashboards",
            detail: "Manage app data, users, workflows, reviews, and operational settings.",
          },
          {
            name: "Payments and subscriptions",
            detail: "Stripe, checkout, plans, entitlements, and revenue events.",
          },
          {
            name: "Analytics",
            detail: "Track activation, retention, conversion, AI usage, and app performance.",
          },
        ],
      },
    ],
    visualMap: {
      eyebrow: "AI app architecture",
      title: "A mobile product connected to intelligence and operations",
      description:
        "The app experience, backend, AI layer, analytics, and business systems work together so users get a smarter product and your team gets cleaner execution.",
      primaryLabel: "AI Mobile App",
      supportingLabels: ["iOS", "Android", "Copilot", "Backend", "Analytics"],
      layers: [
        {
          title: "User journey",
          items: ["Onboarding", "Core actions", "Search", "Notifications"],
        },
        {
          title: "AI features",
          items: ["Copilot", "Recommendations", "Summaries", "Automation"],
        },
        {
          title: "Product backend",
          items: ["Auth", "Database", "APIs", "Admin"],
        },
        {
          title: "Business systems",
          items: ["CRM", "Payments", "Support", "Reporting"],
        },
      ],
    },
    outcomes: [
      {
        title: "More useful mobile experiences",
        description:
          "AI helps users find answers, complete actions, and get personalized guidance faster inside the app.",
      },
      {
        title: "Stronger product differentiation",
        description:
          "Build features competitors cannot easily copy when AI is connected to your product data and workflows.",
      },
      {
        title: "Better retention and engagement",
        description:
          "Use intelligent onboarding, recommendations, reminders, and next-action guidance to improve repeat usage.",
      },
      {
        title: "A scalable app foundation",
        description:
          "Launch with the mobile, backend, AI, analytics, and operations layers needed to support future growth.",
      },
    ],
    fit: [
      "Startups building an AI app MVP for iOS and Android",
      "Businesses adding AI features to an existing mobile product",
      "Ecommerce, marketplace, SaaS, fitness, education, staffing, healthcare, and professional service apps",
      "Teams that need the app, backend, AI layer, admin dashboard, and integrations built together",
      "Companies serving users across the United States, Canada, the United Kingdom, the UAE, India, and global mobile-first markets",
    ],
    faqs: [
      {
        question: "What are AI mobile app development services?",
        answer:
          "AI mobile app development services include planning, designing, building, and launching mobile apps with AI capabilities such as copilots, chat, smart search, recommendations, personalization, summarization, automation, and predictive workflows.",
      },
      {
        question: "Can Exilence build an AI app for both iOS and Android?",
        answer:
          "Yes. We can build cross-platform apps with React Native or Flutter, or native iOS and Android apps with Swift and Kotlin when the product needs deeper platform-specific capability.",
      },
      {
        question: "What AI features work best in mobile apps?",
        answer:
          "Useful AI mobile features include in-app copilots, conversational search, personalized recommendations, smart notifications, document or image analysis, support assistants, workflow automation, summaries, and next-best-action guidance.",
      },
      {
        question: "Should AI run on-device or in the cloud?",
        answer:
          "It depends on privacy, latency, cost, model capability, and the type of feature. Some mobile AI features can run on-device, while more advanced reasoning, large-context search, and integrations often use secure cloud services.",
      },
      {
        question: "How much does AI mobile app development cost?",
        answer:
          "Cost depends on scope, app complexity, design depth, backend requirements, AI features, integrations, user roles, and launch timeline. A focused MVP costs less than a full platform with multiple AI workflows and admin systems.",
      },
      {
        question: "How long does it take to build an AI-powered mobile app?",
        answer:
          "A focused AI mobile app MVP can move faster when the first release is scoped around one clear user journey and one or two high-value AI features. Larger products need more time for design, backend, testing, security, and integrations.",
      },
    ],
  },
  "dedicated-ai-software-development-team": {
    slug: "dedicated-ai-software-development-team",
    metaTitle: "Dedicated AI-First Software Development Team | Exilence",
    metaDescription:
      "Hire a dedicated AI-first software development team for SaaS, internal tools, AI agents, automation systems, portals, dashboards, and custom software delivery.",
    keywords: [
      "dedicated software development team",
      "dedicated development team",
      "hire dedicated software developers",
      "offshore software development services",
      "remote software development team",
      "AI software development team",
      "AI-first software development team",
      "software development outsourcing services",
      "custom software development team",
      "staff augmentation software development",
    ],
    eyebrow: "Dedicated AI-First Software Development Team",
    title: "Dedicated AI-First Software Development Team",
    description:
      "Extend your team with product-minded software engineers, AI builders, automation specialists, and delivery leadership who can design, build, and scale custom software faster without making Exilence look like a traditional outsourcing vendor.",
    heroPoints: [
      "Dedicated product pods and software teams",
      "AI engineers, full-stack developers, automation architects, QA, and delivery leads",
      "Remote delivery with transparent planning, demos, and ownership",
    ],
    overviewTitle: "A modern alternative to the traditional offshore development center",
    overviewDescription:
      "Many businesses search for offshore development centers, dedicated teams, or staff augmentation when they need more engineering capacity. Exilence answers that demand with an AI-first delivery model: senior software talent, clear product ownership, workflow automation expertise, and systems thinking built around measurable business outcomes.",
    capabilities: [
      {
        title: "Dedicated product pods",
        description:
          "Assemble a focused team around one product, platform, or workflow with the right mix of engineering, AI, automation, QA, and delivery ownership.",
        icon: "layers",
      },
      {
        title: "AI software engineering",
        description:
          "Build AI agents, copilots, model integrations, workflow intelligence, data-backed features, and AI-assisted product experiences.",
        icon: "bot",
      },
      {
        title: "Full-stack development capacity",
        description:
          "Add reliable Next.js, React, Node.js, API, database, dashboard, portal, and SaaS development capacity without restarting hiring cycles.",
        icon: "settings",
      },
      {
        title: "Automation architecture",
        description:
          "Use AI, n8n, APIs, CRMs, support tools, and internal systems to automate workflows instead of only adding more software screens.",
        icon: "workflow",
      },
      {
        title: "Team augmentation",
        description:
          "Add specialists to your existing team when you need delivery speed, AI capability, or technical ownership around a specific roadmap.",
        icon: "plug",
      },
      {
        title: "Quality and delivery governance",
        description:
          "Run sprint planning, demos, QA checks, code reviews, risk tracking, and release support so distributed delivery stays visible and accountable.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "SaaS product team",
        description:
          "A dedicated team for founders and product leaders building MVPs, SaaS platforms, dashboards, account systems, billing flows, and product iterations.",
      },
      {
        title: "AI automation pod",
        description:
          "A compact team focused on AI agents, lead qualification, support automation, reporting workflows, CRM automation, and internal operations systems.",
      },
      {
        title: "Internal software team",
        description:
          "A delivery pod for custom business software, portals, CRM-style systems, ERP-style tools, approval flows, data dashboards, and workflow modernization.",
      },
      {
        title: "Team extension for active roadmaps",
        description:
          "A flexible engineering extension for companies with a roadmap, product owner, or internal CTO who needs extra execution power without hiring delays.",
      },
      {
        title: "Legacy modernization and AI readiness",
        description:
          "A team to rebuild outdated software, remove fragile spreadsheets, modernize workflows, and prepare the stack for AI features and automation.",
      },
    ],
    deliverySteps: [
      {
        title: "Team and roadmap discovery",
        description:
          "We define the product goals, existing team structure, technical stack, delivery gaps, AI opportunities, and the team model that fits the work.",
      },
      {
        title: "Pod design and onboarding",
        description:
          "We define roles, sprint rhythm, communication channels, tools, responsibilities, access, quality standards, and the first delivery milestones.",
      },
      {
        title: "Execution and weekly demos",
        description:
          "The dedicated team ships in focused iterations with visible progress, working demos, technical reviews, QA checks, and practical decision logs.",
      },
      {
        title: "Scale, optimize, or transfer",
        description:
          "As the work matures, the team can expand, narrow into a specialist pod, support your internal team, or hand over documentation and ownership.",
      },
    ],
    integrations: [
      "Next.js",
      "React",
      "Node.js",
      "Supabase",
      "Postgres",
      "OpenAI",
      "Claude",
      "Gemini",
      "n8n",
      "HubSpot",
      "Salesforce",
      "Stripe",
      "Slack",
      "Google Workspace",
      "GitHub",
      "Custom APIs",
    ],
    integrationGroups: [
      {
        title: "Team roles",
        description: "The people and ownership structure behind the dedicated software team.",
        items: [
          {
            name: "Full-stack engineers",
            detail: "Build the application, backend, APIs, dashboards, portals, and product features.",
          },
          {
            name: "AI and automation specialists",
            detail: "Design agents, model integrations, workflow automation, and intelligent business logic.",
          },
          {
            name: "Delivery and QA ownership",
            detail: "Keep sprints, demos, testing, reviews, risks, and releases visible and accountable.",
          },
        ],
      },
      {
        title: "Engagement models",
        description: "Flexible team structures for different stages of software delivery.",
        items: [
          {
            name: "Dedicated product pod",
            detail: "A focused team that owns a product, module, or platform roadmap end to end.",
          },
          {
            name: "Staff augmentation",
            detail: "Add selected engineers or AI specialists to support your internal product team.",
          },
          {
            name: "AI automation pod",
            detail: "A specialist team for AI agents, workflows, integrations, dashboards, and operational automation.",
          },
        ],
      },
      {
        title: "Delivery stack",
        description: "Modern software engineering tools connected to AI-first product delivery.",
        items: [
          {
            name: "Next.js, React, Node.js",
            detail: "Production-ready web apps, SaaS systems, APIs, admin dashboards, and portals.",
          },
          {
            name: "OpenAI, Claude, Gemini",
            detail: "Model integrations, AI assistants, copilots, summaries, classification, and reasoning workflows.",
          },
          {
            name: "n8n, CRMs, and custom APIs",
            detail: "Workflow automation and business-system connections that turn software into an operating layer.",
          },
        ],
      },
      {
        title: "Governance",
        description: "The operating model that keeps remote delivery clear and controlled.",
        items: [
          {
            name: "Sprint planning and demos",
            detail: "Visible weekly progress with practical decision checkpoints and working software.",
          },
          {
            name: "Code review and QA",
            detail: "Technical quality controls before releases, not only after issues appear.",
          },
          {
            name: "Documentation and handoff",
            detail: "Clear system notes, architecture decisions, and release context so ownership stays portable.",
          },
        ],
      },
    ],
    visualMap: {
      eyebrow: "Team Operating Model",
      title: "A dedicated software team shaped around the system you need to build",
      description:
        "Instead of hiring isolated developers, Exilence combines product ownership, engineering, AI capability, automation, QA, and delivery governance into one practical team model.",
      primaryLabel: "Dedicated Team",
      supportingLabels: ["Product", "AI", "Delivery"],
      layers: [
        {
          title: "Product ownership",
          items: ["Roadmap", "UX decisions", "Release planning"],
        },
        {
          title: "Engineering execution",
          items: ["Frontend", "Backend", "APIs"],
        },
        {
          title: "AI and automation",
          items: ["Agents", "Integrations", "Workflow intelligence"],
        },
        {
          title: "Governance",
          items: ["QA", "Demos", "Documentation"],
        },
      ],
    },
    outcomes: [
      {
        title: "Faster delivery without hiring delays",
        description:
          "Add a ready delivery team around your roadmap instead of waiting through sourcing, interviews, onboarding, and team formation.",
      },
      {
        title: "AI capability built into the team",
        description:
          "Get engineers who understand software delivery and practical AI systems, not a separate AI experiment detached from the product.",
      },
      {
        title: "Clearer remote execution",
        description:
          "Keep offshore or remote delivery visible with sprint rhythm, demos, code reviews, QA, and clear ownership.",
      },
      {
        title: "Flexible scale",
        description:
          "Start with a compact pod, add specialist roles when needed, and adjust the team as the product or workflow matures.",
      },
    ],
    fit: [
      "Founders building SaaS or custom software with AI-first capabilities",
      "Companies that need a remote software development team without traditional outsourcing friction",
      "Internal teams that need extra engineering, AI, or automation capacity",
      "Businesses modernizing legacy workflows, dashboards, portals, and operations systems",
    ],
    faqs: [
      {
        question: "What is a dedicated software development team?",
        answer:
          "A dedicated software development team is a group of engineers and delivery specialists assigned to your product or business system for an ongoing roadmap. It can work as an extension of your internal team or as a focused product pod with defined ownership.",
      },
      {
        question: "How is this different from an offshore development center?",
        answer:
          "A traditional offshore development center usually focuses on lower-cost remote staffing. Exilence positions the model as an AI-first dedicated product team with software engineering, automation, AI capability, delivery governance, and product thinking built together.",
      },
      {
        question: "Can Exilence provide AI engineers and automation specialists?",
        answer:
          "Yes. A dedicated Exilence team can include full-stack developers, AI engineers, automation architects, QA, UI/UX support, and delivery leadership depending on the scope.",
      },
      {
        question: "When should we choose a dedicated team instead of a fixed-scope project?",
        answer:
          "Choose a dedicated team when the roadmap is ongoing, requirements will evolve, speed matters, or you need capacity across multiple releases. Choose a fixed-scope project when the outcome, scope, and timeline are already well defined.",
      },
      {
        question: "Can this team build SaaS, portals, dashboards, and AI agents?",
        answer:
          "Yes. The team can build SaaS platforms, internal tools, customer portals, business dashboards, AI agents, workflow automation, API integrations, and modernization projects.",
      },
      {
        question: "How do you manage quality with a remote software development team?",
        answer:
          "We use sprint planning, working demos, code reviews, QA checks, issue tracking, release discipline, documentation, and regular communication so remote delivery stays transparent and accountable.",
      },
    ],
  },
  "custom-software-development": {
    slug: "custom-software-development",
    metaTitle: "Custom Software Development Company for AI-First Businesses | Exilence",
    metaDescription:
      "Exilence is a custom software development company building SaaS platforms, internal business software, customer portals, dashboards, marketplaces, AI-powered software, workflow systems, API integrations, and legacy modernization.",
    keywords: [
      "custom software development company",
      "custom software development services",
      "custom software company",
      "software development company",
      "custom application development",
      "bespoke software development",
      "enterprise software development",
      "custom business software",
      "AI software development company",
    ],
    eyebrow: "Custom Software Development Company",
    title: "Custom Software Development Company for AI-First Businesses",
    description:
      "We build custom software with modern engineering and AI-first capabilities, helping teams launch SaaS products, business systems, dashboards, portals, marketplaces, and workflow platforms that fit how their business actually operates.",
    heroPoints: [
      "SaaS, portals, dashboards, and marketplaces",
      "AI-powered software and workflow systems",
      "Custom applications connected to your business stack",
    ],
    overviewTitle: "Custom software built for leverage, not just delivery",
    overviewDescription:
      "Exilence is not positioned like a traditional outsourcing company. We combine product thinking, modern full-stack engineering, and practical AI capabilities so the software becomes a business system that improves sales, operations, service, reporting, or customer experience.",
    capabilities: [
      {
        title: "SaaS development",
        description:
          "Design and build SaaS platforms with account flows, subscriptions, dashboards, admin panels, analytics, and scalable product architecture.",
        icon: "layers",
      },
      {
        title: "Internal business software",
        description:
          "Create custom business software for operations, approvals, project tracking, team workflows, reporting, and back-office execution.",
        icon: "workflow",
      },
      {
        title: "CRM and ERP-style systems",
        description:
          "Build tailored systems for leads, customers, inventory, fulfillment, finance, service workflows, and operational visibility.",
        icon: "settings",
      },
      {
        title: "Customer portals",
        description:
          "Develop secure customer portals for onboarding, support, documents, billing, order tracking, account management, and self-service.",
        icon: "shield",
      },
      {
        title: "Business dashboards",
        description:
          "Turn scattered data into role-based dashboards, decision views, performance reports, alerts, and executive summaries.",
        icon: "chart",
      },
      {
        title: "AI-powered software",
        description:
          "Add AI agents, copilots, recommendations, summaries, search, classification, automation, and decision support where they improve the product.",
        icon: "bot",
      },
      {
        title: "Marketplace platforms",
        description:
          "Build two-sided marketplace platforms with listings, profiles, search, booking, payments, messaging, moderation, and admin workflows.",
        icon: "layers",
      },
      {
        title: "API integrations",
        description:
          "Connect software to CRMs, payment systems, databases, automation tools, communication channels, analytics, and third-party platforms.",
        icon: "plug",
      },
      {
        title: "Legacy software modernization",
        description:
          "Modernize outdated tools, fragile spreadsheets, manual workflows, and older systems into cleaner web applications and AI-ready platforms.",
        icon: "settings",
      },
    ],
    workflows: [
      {
        title: "SaaS platform development",
        description:
          "For founders and product teams that need a production-ready SaaS product with onboarding, subscriptions, permissions, analytics, and an architecture that can grow after launch.",
      },
      {
        title: "Custom business application development",
        description:
          "For companies that have outgrown spreadsheets, disconnected tools, or manual workarounds and need software built around their actual process.",
      },
      {
        title: "AI-enabled internal tools",
        description:
          "For teams that want AI summaries, lead scoring, document handling, customer support assistance, reporting, or workflow automation inside the tools employees already use.",
      },
      {
        title: "Customer-facing portals and platforms",
        description:
          "For service businesses, agencies, marketplaces, and operators that need a secure customer experience connected to delivery, support, billing, and communication.",
      },
      {
        title: "Software modernization",
        description:
          "For businesses with older software, brittle workflows, or slow manual processes that need a cleaner, more scalable, and AI-ready system.",
      },
    ],
    deliverySteps: [
      {
        title: "Business and product discovery",
        description:
          "We define users, business goals, workflows, data, integrations, revenue model, risks, and the smallest useful version worth building first.",
      },
      {
        title: "UX, architecture, and roadmap",
        description:
          "We map user journeys, application structure, database design, API flows, AI opportunities, permissions, and release priorities before development begins.",
      },
      {
        title: "Design and engineering",
        description:
          "We build the application, backend, integrations, dashboards, admin tools, AI features, and workflow logic with regular demos and practical iteration.",
      },
      {
        title: "Testing, launch, and optimization",
        description:
          "We test core workflows, security, responsiveness, performance, and edge cases, then launch with monitoring and a clear post-launch improvement plan.",
      },
    ],
    integrations: [
      "Next.js",
      "React",
      "Node.js",
      "Supabase",
      "Postgres",
      "Stripe",
      "OpenAI",
      "Claude",
      "Gemini",
      "HubSpot",
      "Salesforce",
      "n8n",
      "Zapier",
      "Make",
      "Google Workspace",
      "Custom APIs",
    ],
    integrationGroups: [
      {
        title: "Product and application layer",
        description: "The user-facing web app, SaaS product, portal, marketplace, or internal tool.",
        items: [
          {
            name: "Next.js and React",
            detail: "Modern web application development with strong performance, SEO, and product UX.",
          },
          {
            name: "Node.js",
            detail: "Backend logic, APIs, jobs, business rules, and server-side orchestration.",
          },
          {
            name: "Custom application development",
            detail: "Purpose-built software shaped around your workflow, users, and business model.",
          },
        ],
      },
      {
        title: "Data and business systems",
        description: "The databases, records, permissions, and operational systems behind the product.",
        items: [
          {
            name: "Supabase and Postgres",
            detail: "Structured data, authentication, permissions, storage, and app foundations.",
          },
          {
            name: "CRM and ERP-style systems",
            detail: "Leads, customers, orders, operations, and internal records connected to one workflow.",
          },
          {
            name: "Business dashboards",
            detail: "Role-based reporting, KPIs, alerts, and decision support views.",
          },
        ],
      },
      {
        title: "Revenue and automation",
        description: "The systems that move users, payments, and tasks through the business.",
        items: [
          {
            name: "Stripe",
            detail: "Checkout, subscriptions, payments, billing, and revenue events.",
          },
          {
            name: "n8n, Zapier, and Make",
            detail: "Workflow automation, data movement, alerts, routing, and operations handoffs.",
          },
          {
            name: "Custom APIs",
            detail: "Direct integrations where off-the-shelf connectors are too limited.",
          },
        ],
      },
      {
        title: "AI capability layer",
        description: "The intelligence layer for smarter products and internal systems.",
        items: [
          {
            name: "OpenAI, Claude, and Gemini",
            detail: "AI agents, copilots, summaries, classification, search, recommendations, and automation.",
          },
          {
            name: "AI workflow systems",
            detail: "AI tied to real actions, approvals, data, and business rules instead of isolated chat.",
          },
          {
            name: "Knowledge and document intelligence",
            detail: "AI access to FAQs, SOPs, documents, records, and product knowledge with controlled outputs.",
          },
        ],
      },
    ],
    visualMap: {
      eyebrow: "AI-First Software Architecture",
      title: "A custom software system built around your business workflow",
      description:
        "The application layer, data model, integrations, dashboards, automation, and AI features are designed together so the product works as one operating system.",
      primaryLabel: "Custom Software",
      supportingLabels: ["Product", "Data", "AI"],
      layers: [
        {
          title: "User experience",
          items: ["SaaS", "Portals", "Marketplaces"],
        },
        {
          title: "Business operations",
          items: ["CRM-style flows", "Dashboards", "Internal tools"],
        },
        {
          title: "Integration layer",
          items: ["APIs", "Payments", "Automation"],
        },
        {
          title: "AI capability",
          items: ["Agents", "Copilots", "Workflow intelligence"],
        },
      ],
    },
    outcomes: [
      {
        title: "Software that fits the business",
        description:
          "Replace tool compromises and manual workarounds with software shaped around your actual users, workflows, and growth model.",
      },
      {
        title: "AI-ready product foundation",
        description:
          "Build the data structure, permissions, integrations, and interfaces needed to add AI capabilities responsibly.",
      },
      {
        title: "Better operational visibility",
        description:
          "Give leaders and teams dashboards, reports, and decision views instead of scattered information across disconnected tools.",
      },
      {
        title: "Lower long-term complexity",
        description:
          "Create a cleaner system architecture that is easier to extend, integrate, modernize, and maintain over time.",
      },
    ],
    fit: [
      "Startups building SaaS platforms or custom applications",
      "Businesses replacing spreadsheets, manual workflows, or disconnected tools",
      "Teams that need customer portals, dashboards, marketplaces, or internal systems",
      "Companies that want custom software with practical AI-first capabilities",
    ],
    faqs: [
      {
        question: "What does a custom software development company do?",
        answer:
          "A custom software development company plans, designs, builds, integrates, and improves software tailored to a business instead of forcing the business into a generic tool. Exilence focuses on custom software with AI-first capabilities, workflow automation, dashboards, portals, and business systems.",
      },
      {
        question: "How is Exilence different from a traditional software outsourcing company?",
        answer:
          "We do not position custom software as only engineering capacity. We combine product strategy, UX, full-stack development, integrations, automation, and AI capability design so the software supports measurable business outcomes.",
      },
      {
        question: "What types of custom software can Exilence build?",
        answer:
          "We build SaaS platforms, internal business software, CRM and ERP-style systems, customer portals, business dashboards, marketplace platforms, AI-powered software, workflow systems, API integrations, and modernization projects.",
      },
      {
        question: "Can you add AI features to custom software?",
        answer:
          "Yes. We can add AI agents, copilots, knowledge search, summaries, lead scoring, support assistance, recommendations, document intelligence, and workflow automation when those features improve the product or operation.",
      },
      {
        question: "How much do custom software development services cost?",
        answer:
          "Cost depends on scope, number of workflows, integrations, user roles, AI features, and launch timeline. A focused MVP is usually smaller than a full enterprise platform, so we scope the first release around the highest-value business outcome.",
      },
      {
        question: "Should we build custom software or use an off-the-shelf tool?",
        answer:
          "Use an off-the-shelf tool when the workflow is standard and the tool fits well. Build custom software when the workflow is core to the business, current tools create friction, integrations are complex, or AI capability needs to be embedded into your own process.",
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
  "ai-sales-automation": {
    slug: "ai-sales-automation",
    metaTitle: "AI Sales Automation Services & AI Sales Agent Development | Exilence",
    metaDescription:
      "AI sales automation services for lead qualification, CRM automation, appointment booking, follow-up, pipeline handoffs, and AI sales agent development.",
    keywords: [
      "AI sales automation services",
      "AI sales automation agency",
      "AI sales agent development",
      "AI lead qualification agent",
      "AI appointment booking system",
      "AI CRM automation",
      "AI follow up automation",
      "sales process automation with AI",
    ],
    eyebrow: "AI Sales Automation Services",
    title: "AI Sales Automation Services for Faster Follow-Up and Better Pipeline Conversion",
    description:
      "We build AI sales agents and automation systems that qualify inbound leads, update CRM records, trigger personalized follow-up, and help sales teams move faster without adding manual admin work.",
    heroPoints: [
      "AI lead qualification and scoring",
      "CRM updates, routing, and follow-up automation",
      "Appointment booking and sales handoff workflows",
    ],
    overviewTitle: "Sales automation built around real buyer movement",
    overviewDescription:
      "AI sales automation works best when it supports the entire lead journey: capture, qualification, enrichment, CRM updates, follow-up, booking, reminders, and handoff to the right person. Exilence designs these systems around your sales process instead of forcing your team into a generic automation template.",
    capabilities: [
      {
        title: "AI lead qualification agents",
        description:
          "Ask the right questions, identify fit, budget, urgency, buying stage, and route qualified prospects to the correct sales path.",
        icon: "bot",
      },
      {
        title: "CRM automation",
        description:
          "Create, enrich, update, and segment CRM records across HubSpot, Salesforce, Pipedrive, Zoho, or custom sales systems.",
        icon: "plug",
      },
      {
        title: "Follow-up automation",
        description:
          "Send timely, context-aware follow-ups after form submissions, calls, missed replies, proposal reviews, or inactive pipeline stages.",
        icon: "message",
      },
      {
        title: "Appointment booking systems",
        description:
          "Qualify leads before booking, route them to the right calendar, reduce no-shows, and summarize context before the call.",
        icon: "workflow",
      },
      {
        title: "Pipeline intelligence",
        description:
          "Surface stuck deals, missing next steps, response gaps, and sales activity patterns that deserve human attention.",
        icon: "chart",
      },
      {
        title: "Governed AI outreach",
        description:
          "Keep approvals, brand voice, opt-out logic, data access, and escalation rules clear so automation supports trust.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "Website lead to qualified sales call",
        description:
          "A prospect submits a form, the AI asks follow-up questions, scores fit, updates the CRM, books the right meeting, and sends a sales summary to the owner.",
      },
      {
        title: "Inbound inquiry follow-up",
        description:
          "If a lead does not respond, the system sends useful follow-ups based on the original need, service interest, industry, and urgency.",
      },
      {
        title: "Sales inbox and CRM sync",
        description:
          "Important email replies, meeting notes, and prospect signals can be summarized and synced into the CRM without manual copy-paste.",
      },
      {
        title: "Proposal and quote handoff",
        description:
          "AI can collect missing requirements, prepare a structured brief, and move qualified opportunities into proposal or estimation workflows.",
      },
    ],
    deliverySteps: [
      {
        title: "Sales process audit",
        description:
          "We map how leads arrive, how they are qualified, where follow-up slows down, and which CRM or inbox tasks create leakage.",
      },
      {
        title: "Automation opportunity design",
        description:
          "We prioritize use cases by revenue impact, implementation effort, risk, and how clearly the workflow can be measured.",
      },
      {
        title: "Agent and workflow build",
        description:
          "We build the AI agent, qualification logic, CRM integrations, follow-up sequences, booking flow, and internal notifications.",
      },
      {
        title: "Launch, monitor, and improve",
        description:
          "We test edge cases, tune prompts, monitor conversion points, and improve the system as real sales conversations reveal new patterns.",
      },
    ],
    integrations: [
      "HubSpot",
      "Salesforce",
      "Pipedrive",
      "Zoho CRM",
      "Calendly",
      "Google Calendar",
      "Gmail",
      "Outlook",
      "Slack",
      "WhatsApp",
      "LinkedIn lead forms",
      "Website forms",
      "n8n",
      "Zapier",
      "Custom APIs",
    ],
    integrationGroups: [
      {
        title: "Lead capture",
        description:
          "Connect website forms, landing pages, chat, lead magnets, LinkedIn lead forms, and inbound email into one qualification flow.",
        items: [
          {
            name: "Website and landing pages",
            detail: "Capture visitor intent and trigger qualification instantly.",
          },
          {
            name: "Chat and inquiry forms",
            detail: "Turn vague inquiries into structured sales context.",
          },
          {
            name: "Lead magnets",
            detail: "Route downloaded-resource leads by fit and interest.",
          },
        ],
      },
      {
        title: "Sales execution",
        description:
          "Move qualified leads into CRM, calendars, internal alerts, proposal workflows, and follow-up sequences.",
        items: [
          {
            name: "CRM systems",
            detail: "Update records, owners, lifecycle stages, and notes.",
          },
          {
            name: "Calendars",
            detail: "Book meetings with routing and no-show reduction logic.",
          },
          {
            name: "Internal channels",
            detail: "Notify the right team with lead summary and next action.",
          },
        ],
      },
    ],
    visualMap: {
      eyebrow: "Sales automation architecture",
      title: "From inbound interest to qualified pipeline",
      description:
        "A strong AI sales automation system connects buyer intent, qualification logic, CRM data, follow-up, and sales visibility into one dependable operating layer.",
      primaryLabel: "AI sales agent",
      supportingLabels: [
        "Forms",
        "CRM",
        "Calendar",
        "Inbox",
        "Pipeline",
      ],
      layers: [
        {
          title: "Capture",
          items: ["Website form", "Landing page", "Inbound email", "Chat"],
        },
        {
          title: "Qualify",
          items: ["Fit", "Budget", "Urgency", "Need", "Decision stage"],
        },
        {
          title: "Convert",
          items: ["Book call", "Send follow-up", "Update CRM", "Alert sales"],
        },
      ],
    },
    outcomes: [
      {
        title: "Faster speed to lead",
        description:
          "Respond while buyer intent is fresh instead of waiting for manual triage or delayed handoffs.",
      },
      {
        title: "Higher quality sales calls",
        description:
          "Give sales teams context before the meeting so calls start with the right problem, urgency, and fit.",
      },
      {
        title: "Less CRM admin",
        description:
          "Reduce repetitive updates, reminders, routing, and note entry that distract sales teams from active selling.",
      },
      {
        title: "Cleaner pipeline visibility",
        description:
          "Make follow-up gaps, inactive leads, and missing next steps easier to spot and act on.",
      },
    ],
    fit: [
      "B2B companies that depend on inbound leads, demos, consultations, or quote requests",
      "Sales teams losing time to manual CRM updates, lead routing, and repeated follow-up",
      "Agencies, SaaS companies, staffing firms, professional services, and local service businesses",
      "Teams that want AI automation connected to revenue operations, not a disconnected chatbot",
      "Businesses serving customers across the United States, Canada, the United Kingdom, the UAE, India, and other remote-first markets",
    ],
    faqs: [
      {
        question: "What are AI sales automation services?",
        answer:
          "AI sales automation services use AI agents, workflow automation, CRM integrations, and sales process design to qualify leads, update records, trigger follow-up, book calls, and improve pipeline execution.",
      },
      {
        question: "Can AI qualify leads before a sales call?",
        answer:
          "Yes. An AI lead qualification agent can collect requirements, identify budget, urgency, decision stage, industry, company size, and service fit before routing the lead to a sales call or nurture flow.",
      },
      {
        question: "Can AI update our CRM and send follow-ups?",
        answer:
          "Yes. We can connect AI sales automation to CRM platforms, inboxes, forms, calendars, and messaging tools so lead records, notes, tasks, follow-ups, and owner assignments update automatically.",
      },
      {
        question: "How much does AI sales automation cost?",
        answer:
          "Cost depends on CRM complexity, number of workflows, channels, data quality, and approval requirements. Most teams start with one high-value workflow such as lead qualification or follow-up automation before expanding.",
      },
      {
        question: "How long does AI sales automation implementation take?",
        answer:
          "A focused first workflow can usually be planned and launched faster than a full sales operations rebuild. Timeline depends on integrations, approval rules, data access, and how much customization the sales process needs.",
      },
      {
        question: "Is AI sales automation safe for customer communication?",
        answer:
          "It can be designed safely with brand voice rules, approval points, opt-out handling, access controls, logging, fallback paths, and clear escalation to human sales teams when needed.",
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
  "ai-development-company": {
    slug: "ai-development-company",
    metaTitle: "AI Development Company for Custom AI Software & Agents | Exilence",
    metaDescription:
      "Exilence is an AI development company building custom AI software, AI agents, automation systems, AI integrations, and AI-first products for growing businesses.",
    keywords: [
      "AI development company",
      "AI software development company",
      "custom AI development company",
      "AI application development company",
      "AI product development company",
      "AI agent development company",
      "custom AI software development",
      "AI automation development",
    ],
    eyebrow: "AI Development Company",
    title: "AI Development Company for Custom AI Software, Agents, and Automation",
    description:
      "We design and build practical AI systems for businesses that need more than a chatbot: custom AI software, AI agents, workflow automation, integrations, and intelligent product features connected to real operations.",
    heroPoints: [
      "Custom AI software and AI product development",
      "AI agents for sales, support, operations, and internal teams",
      "LLM integrations, workflow automation, and production-ready architecture",
    ],
    overviewTitle: "AI development built around business workflows",
    overviewDescription:
      "The best AI development work starts with the workflow, not the model. Exilence maps the task, data, decision points, integrations, and human review path before building the AI layer that improves speed, accuracy, or capacity.",
    capabilities: [
      {
        title: "Custom AI software development",
        description:
          "Build AI-powered platforms, internal tools, SaaS features, dashboards, and business systems tailored to your process and data.",
        icon: "bot",
      },
      {
        title: "AI agent development",
        description:
          "Create agents that qualify leads, answer support questions, summarize work, route requests, draft follow-ups, and execute repeatable tasks.",
        icon: "workflow",
      },
      {
        title: "LLM and model integration",
        description:
          "Integrate OpenAI, Claude, Gemini, retrieval, prompts, tools, memory, and workflow logic into secure production systems.",
        icon: "plug",
      },
      {
        title: "AI automation development",
        description:
          "Connect AI outputs to CRMs, forms, inboxes, support platforms, reporting systems, and internal tools so work moves automatically.",
        icon: "settings",
      },
      {
        title: "AI product architecture",
        description:
          "Define the data model, UX, backend, APIs, model layer, monitoring, and review controls needed for reliable AI products.",
        icon: "layers",
      },
      {
        title: "Security and human review",
        description:
          "Design permission boundaries, fallback behavior, QA flows, logs, and human approval where AI output affects customers or operations.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "AI customer support systems",
        description:
          "Use AI to answer common questions, triage tickets, summarize context, draft replies, and escalate complex cases to the right person.",
      },
      {
        title: "AI sales and lead systems",
        description:
          "Qualify inbound leads, enrich records, recommend next steps, prepare sales notes, and automate follow-up across the CRM.",
      },
      {
        title: "AI internal operations tools",
        description:
          "Build assistants and workflow systems for reporting, document handling, approvals, research, SOP access, and repetitive back-office tasks.",
      },
      {
        title: "AI product features",
        description:
          "Add summaries, recommendations, search, copilots, content generation, analysis, and decision support inside existing products.",
      },
    ],
    deliverySteps: [
      {
        title: "Workflow and use-case discovery",
        description:
          "We define the real user, business process, inputs, outputs, edge cases, risk level, and measurable outcome before choosing technology.",
      },
      {
        title: "Architecture and prototype",
        description:
          "We map the AI layer, integrations, data access, prompts, retrieval, UI, review paths, and build a focused prototype for validation.",
      },
      {
        title: "Production development",
        description:
          "We build the application, APIs, model orchestration, automation flows, dashboards, monitoring, and QA needed for live usage.",
      },
      {
        title: "Launch and optimization",
        description:
          "We launch with observability, feedback loops, accuracy checks, and improvement cycles so the AI system gets more useful over time.",
      },
    ],
    integrations: [
      "OpenAI",
      "Claude",
      "Gemini",
      "LangChain",
      "Vector databases",
      "Next.js",
      "React",
      "Node.js",
      "Supabase",
      "HubSpot",
      "Salesforce",
      "Zendesk",
      "Slack",
      "n8n",
      "Custom APIs",
    ],
    outcomes: [
      {
        title: "Useful AI adoption",
        description:
          "Move beyond experiments by building AI into workflows people already use and business outcomes leaders already care about.",
      },
      {
        title: "Less manual work",
        description:
          "Reduce repetitive research, support, sales, reporting, content, and operational tasks with AI-assisted execution.",
      },
      {
        title: "Better customer response",
        description:
          "Respond faster, qualify better, personalize more, and keep context connected across customer-facing workflows.",
      },
      {
        title: "Stronger product differentiation",
        description:
          "Add AI capabilities that make your product or operations meaningfully smarter instead of adding generic AI decoration.",
      },
    ],
    fit: [
      "Companies looking for an AI development company",
      "Teams that need custom AI software instead of off-the-shelf tools",
      "Businesses adding AI agents to sales, support, or operations",
      "Product teams building AI-powered features or platforms",
    ],
    faqs: [
      {
        question: "What does an AI development company do?",
        answer:
          "An AI development company designs, builds, integrates, and improves software systems that use AI models, automation, data, and business logic. Exilence focuses on custom AI software, AI agents, workflow automation, and AI integrations.",
      },
      {
        question: "Can Exilence build custom AI agents?",
        answer:
          "Yes. We build AI agents for lead qualification, customer support, appointment booking, internal research, reporting, follow-up, and other repeatable workflows.",
      },
      {
        question: "Do we need clean data before starting AI development?",
        answer:
          "Not always, but data readiness matters. We review your data sources, documents, tools, permissions, and workflow context before deciding what the first AI system should use.",
      },
      {
        question: "How is AI development different from AI consulting?",
        answer:
          "AI consulting defines the opportunity, roadmap, and architecture. AI development turns that roadmap into working software, integrations, automations, and production systems.",
      },
    ],
  },
  "web-development-company": {
    slug: "web-development-company",
    metaTitle: "Web Development Company for AI-First Websites & Web Apps | Exilence",
    metaDescription:
      "Exilence is a web development company building high-converting websites, web applications, dashboards, portals, and AI-powered digital experiences.",
    keywords: [
      "web development company",
      "web development services",
      "custom web development company",
      "website development company",
      "web application development company",
      "custom web application development",
      "AI web development company",
      "business website development",
    ],
    eyebrow: "Web Development Company",
    title: "Web Development Company for AI-First Websites, Portals, and Web Apps",
    description:
      "We build websites and web applications that do more than look polished: they explain your offer clearly, convert visitors, support SEO, connect to business systems, and create a strong foundation for AI-powered workflows.",
    heroPoints: [
      "High-converting websites and landing pages",
      "Custom web apps, dashboards, portals, and internal tools",
      "SEO, performance, analytics, and AI-ready architecture",
    ],
    overviewTitle: "Web development connected to growth and operations",
    overviewDescription:
      "Modern web development should support marketing, sales, customer experience, and internal execution. Exilence builds web systems with clear positioning, fast performance, structured content, lead capture, integrations, and room for AI features.",
    capabilities: [
      {
        title: "Business website development",
        description:
          "Create service websites, landing pages, case study hubs, industry pages, and conversion paths that make the offer clear.",
        icon: "layers",
      },
      {
        title: "Custom web application development",
        description:
          "Build SaaS products, portals, dashboards, admin panels, customer accounts, workflow tools, and data-driven web apps.",
        icon: "settings",
      },
      {
        title: "AI-powered web experiences",
        description:
          "Add AI assistants, audit tools, recommendations, content workflows, summaries, and automation touchpoints where they improve the user journey.",
        icon: "bot",
      },
      {
        title: "SEO and content architecture",
        description:
          "Structure pages, metadata, schema, internal links, and content sections so search engines and AI answer engines can understand the site.",
        icon: "chart",
      },
      {
        title: "Integrations and lead capture",
        description:
          "Connect forms, CRM, email, analytics, payments, booking tools, support systems, and automation flows to the website.",
        icon: "plug",
      },
      {
        title: "Performance and reliability",
        description:
          "Build fast, responsive, accessible web experiences with testing, analytics, security basics, and scalable deployment practices.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "Service website development",
        description:
          "Build a clear commercial website with service pages, proof, FAQs, case studies, conversion CTAs, and SEO-ready structure.",
      },
      {
        title: "Web app and portal development",
        description:
          "Create customer portals, internal dashboards, account systems, reporting tools, and workflow applications for daily business use.",
      },
      {
        title: "AI lead generation pages",
        description:
          "Use interactive tools, calculators, audit flows, and intelligent forms to convert website traffic into qualified conversations.",
      },
      {
        title: "Website modernization",
        description:
          "Improve outdated websites with better messaging, UX, performance, technical SEO, conversion paths, and system integrations.",
      },
    ],
    deliverySteps: [
      {
        title: "Positioning and structure",
        description:
          "We define the audience, offer, page map, keywords, conversion paths, and business systems the website needs to support.",
      },
      {
        title: "Design and content system",
        description:
          "We shape the visual system, page sections, copy hierarchy, CTAs, proof elements, and mobile behavior before development.",
      },
      {
        title: "Development and integration",
        description:
          "We build the web experience, connect the stack, add analytics and schema, and verify responsive behavior across key screens.",
      },
      {
        title: "Launch and optimization",
        description:
          "We launch, monitor performance, review search visibility, improve CTAs, and expand pages based on demand and conversion data.",
      },
    ],
    integrations: [
      "Next.js",
      "React",
      "Vercel",
      "Supabase",
      "Stripe",
      "Calendly",
      "HubSpot",
      "Salesforce",
      "Google Analytics",
      "Search Console",
      "OpenAI",
      "n8n",
      "Custom APIs",
    ],
    outcomes: [
      {
        title: "Clearer market positioning",
        description:
          "Make it immediately obvious what you do, who you serve, and why visitors should talk to your team.",
      },
      {
        title: "More qualified leads",
        description:
          "Use focused CTAs, tools, forms, and content paths to turn traffic into better-fit conversations.",
      },
      {
        title: "Better search foundation",
        description:
          "Give Google and AI answer engines clearer page structure, topic coverage, schema, and internal linking.",
      },
      {
        title: "Web systems that scale",
        description:
          "Build the site as a flexible platform for future landing pages, tools, integrations, and AI-powered workflows.",
      },
    ],
    fit: [
      "Companies searching for a web development company",
      "Businesses that need a high-converting service website",
      "Teams building portals, dashboards, or custom web apps",
      "Brands that want AI-ready web experiences and SEO architecture",
    ],
    faqs: [
      {
        question: "What web development services does Exilence provide?",
        answer:
          "Exilence builds business websites, landing pages, web applications, portals, dashboards, internal tools, AI-powered website features, integrations, and SEO-ready page systems.",
      },
      {
        question: "Can you build both the website and web application?",
        answer:
          "Yes. We can build the marketing website, product web app, dashboard, backend, database, APIs, and integrations as one connected system.",
      },
      {
        question: "Is SEO included in web development?",
        answer:
          "We build with technical SEO foundations such as crawlable content, metadata, schema, internal links, responsive layout, and performance. Ongoing content growth can be handled as a separate SEO roadmap.",
      },
      {
        question: "Can you add AI features to a website?",
        answer:
          "Yes. We can add AI audit tools, assistants, lead qualification flows, recommendation systems, summaries, and automated follow-up connected to your business stack.",
      },
    ],
  },
  "business-process-automation": {
    slug: "business-process-automation",
    metaTitle: "Business Process Automation Services with AI | Exilence",
    metaDescription:
      "Business process automation services for sales, support, reporting, operations, CRM workflows, approvals, and AI-powered workflow automation.",
    keywords: [
      "business process automation services",
      "business automation services",
      "workflow automation services",
      "automation development services",
      "process automation company",
      "automation software development company",
      "AI workflow automation",
      "business process automation with AI",
    ],
    eyebrow: "Business Process Automation Services",
    title: "Business Process Automation Services for AI-Ready Operations",
    description:
      "We automate repetitive business processes across sales, support, operations, reporting, approvals, and customer handoffs using the right mix of workflow logic, integrations, AI agents, and custom software.",
    heroPoints: [
      "Sales, support, operations, reporting, and approval automation",
      "AI-assisted workflows connected to real business systems",
      "CRM, inbox, forms, dashboards, APIs, and n8n automation",
    ],
    overviewTitle: "Automation that follows the way work actually moves",
    overviewDescription:
      "A useful automation system understands triggers, owners, exceptions, data quality, approvals, and downstream actions. Exilence designs business process automation around the full workflow so teams save time without creating fragile shortcuts.",
    capabilities: [
      {
        title: "Workflow mapping",
        description:
          "Document how tasks move across teams, tools, messages, approvals, spreadsheets, CRMs, and customer touchpoints.",
        icon: "workflow",
      },
      {
        title: "AI-assisted process automation",
        description:
          "Use AI to classify requests, summarize data, draft responses, recommend next steps, and handle unstructured inputs.",
        icon: "bot",
      },
      {
        title: "CRM and sales automation",
        description:
          "Automate lead capture, qualification, enrichment, routing, follow-up, pipeline updates, and sales handoffs.",
        icon: "chart",
      },
      {
        title: "Support and operations automation",
        description:
          "Automate ticket triage, intake forms, notifications, status updates, SOP access, reporting, and internal task creation.",
        icon: "message",
      },
      {
        title: "Integration and API automation",
        description:
          "Connect business systems through APIs, webhooks, n8n, databases, custom logic, and reporting layers.",
        icon: "plug",
      },
      {
        title: "Monitoring and control",
        description:
          "Add logging, retries, failure alerts, human review, and quality checks so automation works reliably in production.",
        icon: "shield",
      },
    ],
    workflows: [
      {
        title: "Lead-to-meeting automation",
        description:
          "Capture form submissions, qualify leads, route them to the right person, create CRM records, and trigger follow-up sequences.",
      },
      {
        title: "Support intake automation",
        description:
          "Classify support requests, summarize customer context, suggest replies, route urgent issues, and update systems automatically.",
      },
      {
        title: "Reporting and dashboard automation",
        description:
          "Pull data from multiple systems, clean it, summarize key metrics, and push reports to dashboards or team updates.",
      },
      {
        title: "Approval and back-office automation",
        description:
          "Automate request intake, validation, owner routing, reminders, approvals, document generation, and status tracking.",
      },
    ],
    deliverySteps: [
      {
        title: "Process audit",
        description:
          "We identify repetitive work, handoff delays, data gaps, manual copying, missed follow-ups, and automation candidates.",
      },
      {
        title: "Automation blueprint",
        description:
          "We define triggers, logic, systems, owners, exception paths, AI use, success metrics, and rollout sequence.",
      },
      {
        title: "Build and integrate",
        description:
          "We implement workflows, integrations, AI steps, dashboards, alerts, and testing for real-world edge cases.",
      },
      {
        title: "Measure and expand",
        description:
          "We review usage, saved time, failure points, and business impact before expanding automation into adjacent workflows.",
      },
    ],
    integrations: [
      "n8n",
      "Zapier",
      "Make",
      "HubSpot",
      "Salesforce",
      "Gmail",
      "Google Sheets",
      "Slack",
      "Airtable",
      "Notion",
      "Stripe",
      "Zendesk",
      "OpenAI",
      "Claude",
      "Custom APIs",
    ],
    outcomes: [
      {
        title: "Reduced manual work",
        description:
          "Remove repetitive copying, routing, chasing, summarizing, and status updates from daily operations.",
      },
      {
        title: "Faster customer response",
        description:
          "Move requests, leads, and support cases through the right steps faster with fewer missed handoffs.",
      },
      {
        title: "Cleaner operational visibility",
        description:
          "Create better dashboards, logs, and workflow status so leaders know where work is moving or stuck.",
      },
      {
        title: "Scalable business systems",
        description:
          "Build automation that can expand across departments instead of staying trapped in a single isolated tool.",
      },
    ],
    fit: [
      "Companies searching for business process automation services",
      "Teams losing time to repetitive sales, support, or operations work",
      "Businesses using too many disconnected tools and spreadsheets",
      "Operators who want AI automation without losing control of the process",
    ],
    faqs: [
      {
        question: "What are business process automation services?",
        answer:
          "Business process automation services help automate repeatable workflows such as lead handling, customer support, reporting, approvals, data entry, and internal operations using software, integrations, and sometimes AI.",
      },
      {
        question: "Which business processes should be automated first?",
        answer:
          "Start with processes that are frequent, rule-heavy, measurable, and painful: lead qualification, follow-up, support triage, reporting, intake forms, approvals, and repetitive data movement.",
      },
      {
        question: "Can AI improve business process automation?",
        answer:
          "Yes. AI helps when the workflow includes unstructured text, customer messages, documents, summaries, classification, recommendations, or decision support that fixed-rule automation cannot handle well.",
      },
      {
        question: "Do you use n8n, Zapier, Make, or custom software?",
        answer:
          "We choose based on the workflow. Some automations fit n8n, Zapier, or Make. Others need custom APIs, dashboards, databases, or AI agents for reliability and control.",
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
  "dedicated-ai-software-development-team",
  "ai-development-company",
  "custom-software-development",
  "web-development-company",
  "mobile-app-development-company",
  "ai-mobile-app-development",
  "ai-automation",
  "ai-sales-automation",
  "business-process-automation",
  "n8n-automation",
  "ai-consulting",
  "ai-integration",
] as const;
