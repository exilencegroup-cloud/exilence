import type { AiGuidePage, AiGuideRelatedResource } from "./seoLandingPages";

/**
 * AEO (answer engine optimisation) content for the AI guides.
 *
 * - `summary` replaces the old short answer with a 40-60 word direct answer
 *   that Google featured snippets and AI assistants can quote as-is.
 * - `extraSections` and `extraFaqs` are appended to the existing guide content
 *   and render in the same cards as before (no layout changes).
 * - `newAiGuidePages` adds question guides buyers search for.
 *
 * Price and timeline figures are typical 2026 market ranges, not quotes.
 */

export const AI_GUIDES_PUBLISHED_AT = "2026-05-01";
export const AI_GUIDES_UPDATED_AT = "2026-12-19";

type GuideEnhancement = {
  summary?: string;
  extraSections?: AiGuidePage["sections"];
  extraFaqs?: AiGuidePage["faqs"];
};

export const aiGuideEnhancements: Record<string, GuideEnhancement> = {
  "how-can-ai-automate-my-business": {
    summary:
      "AI automates a business by handling repeatable work end to end: qualifying leads, answering support questions, booking appointments, updating the CRM, and producing reports. The best results come from connecting AI to the tools you already use, starting with one high-volume workflow, and keeping humans in charge of approvals and exceptions.",
    extraSections: [
      {
        heading: "Which departments benefit first",
        body:
          "Sales (instant lead replies, qualification, follow-up sequences), customer support (answering common questions, triaging tickets, drafting replies), operations (data entry, document processing, order and invoice handling), and management (automatic weekly reports and alerts). Most businesses see the fastest return in sales and support because response speed directly affects revenue and customer satisfaction.",
      },
      {
        heading: "A typical first project",
        body:
          "A common first project is an AI agent that replies to every new website or WhatsApp inquiry within one minute, asks three to five qualifying questions, books a call in the team calendar, and logs everything in the CRM. It usually launches in two to four weeks and can be measured by response time, booked calls, and hours saved.",
      },
      {
        heading: "Rules or AI: how to choose",
        body:
          "Use simple rules-based automation (for example n8n, Zapier, or Make) when every step is predictable. Use AI when the input is unstructured, such as emails, chats, documents, or calls, and the system has to understand intent, summarise, classify, or write. Most real systems combine both.",
      },
    ],
    extraFaqs: [
      {
        question: "How long does it take to automate a business process with AI?",
        answer:
          "A single well-defined workflow typically takes two to four weeks from discovery to launch. Multi-step systems that connect several tools, such as CRM, helpdesk, and billing, usually take six to twelve weeks. Timelines depend mostly on access to tools and data, not on the AI itself.",
      },
      {
        question: "Do I need clean data before automating with AI?",
        answer:
          "You need data that is accessible and reasonably consistent, not perfect. Many projects start by automating data capture and clean-up itself, so later automations have better inputs. A short audit of your CRM, inbox, and spreadsheets shows what is usable on day one.",
      },
      {
        question: "Which tools can AI automation connect to?",
        answer:
          "Most AI automation connects through APIs or workflow tools to CRMs like HubSpot, Salesforce, Zoho, and Pipedrive, helpdesks like Zendesk and Freshdesk, Gmail and Outlook, Google Sheets, Slack, WhatsApp Business, Shopify, Stripe, and internal databases.",
      },
    ],
  },

  "how-much-does-ai-automation-cost": {
    summary:
      "AI automation typically costs $2,000 to $10,000 for a single workflow, $10,000 to $40,000 for an AI agent connected to several business tools, and $40,000 to $150,000 or more for a custom multi-agent system. Ongoing costs for AI model usage, hosting, and monitoring usually run $100 to $2,000 per month.",
    extraSections: [
      {
        heading: "Typical cost ranges by project type",
        body:
          "Single workflow automation (for example lead routing, reminders, or report generation): $2,000 to $10,000, live in one to three weeks. AI agent connected to two to four tools (for example a support or sales agent using your CRM, inbox, and calendar): $10,000 to $40,000, live in four to eight weeks. Custom multi-agent system or AI product with dashboards, approvals, and integrations across departments: $40,000 to $150,000 or more, built over two to six months. These are typical 2026 market ranges; an exact price needs a scoped brief.",
      },
      {
        heading: "Ongoing monthly costs",
        body:
          "Expect three recurring costs: AI model usage (often $20 to $500 per month for small and mid-size workloads, priced per token by providers like OpenAI and Anthropic), hosting and workflow tools such as n8n, Make, or cloud servers ($20 to $500 per month), and optional maintenance and improvement retainers. Monitoring and prompt updates keep accuracy high as your business changes.",
      },
      {
        heading: "What drives the price up or down",
        body:
          "Cost rises with the number of systems to integrate, unstructured or messy data, strict security or compliance needs (such as HIPAA or GDPR), custom dashboards, and human-approval steps. Cost falls when the workflow is well documented, the tools have good APIs, and the first version is scoped to one measurable outcome.",
      },
      {
        heading: "How to calculate ROI",
        body:
          "Multiply the hours the workflow takes each month by the loaded hourly cost of the people doing it, then add revenue gained from faster responses or better follow-up. For example, automating 80 hours a month of manual work at $30 per hour saves $2,400 a month, so a $12,000 project pays back in about five months.",
      },
    ],
    extraFaqs: [
      {
        question: "How much does it cost to build an AI agent?",
        answer:
          "A focused AI agent that handles one job, such as answering support questions or qualifying leads, typically costs $10,000 to $40,000 to build and connect to your tools. Simple chatbot-style agents can cost less, while agents that take actions across many systems with approvals and audit logs cost more.",
      },
      {
        question: "Is custom AI automation cheaper than hiring staff?",
        answer:
          "For repetitive, high-volume work it usually is. A system costing $15,000 to build and $300 a month to run can handle work that would otherwise need part or all of a full-time role. The best outcome is usually AI handling routine volume while your team focuses on complex cases and relationships.",
      },
      {
        question: "Are there hidden costs in AI automation?",
        answer:
          "The most common surprises are AI model usage growing with volume, paid tiers of third-party tools, and time spent cleaning data. A good proposal lists build cost, expected monthly running costs, and what maintenance is included, so the total cost of ownership is clear before you start.",
      },
    ],
  },

  "what-business-processes-should-be-automated": {
    summary:
      "Automate business processes that are high-volume, repetitive, rule-based, and tied to revenue or response time. The best first candidates are lead qualification and follow-up, customer support triage, appointment scheduling, invoice and document processing, CRM data entry, and recurring reporting. Avoid automating processes that are undocumented or change every week.",
    extraSections: [
      {
        heading: "Top processes to automate first",
        body:
          "1. Lead capture, qualification, and follow-up. 2. Customer support FAQs and ticket triage. 3. Appointment booking and reminders. 4. Invoice, receipt, and document data extraction. 5. CRM and spreadsheet data entry. 6. Weekly sales, marketing, and operations reporting. 7. Employee onboarding checklists. 8. Order status and delivery updates.",
      },
      {
        heading: "A simple scoring method",
        body:
          "Score each process from 1 to 5 on four factors: how often it happens, how many hours it consumes, how closely it is tied to revenue or customer experience, and how predictable the steps are. Start with the highest total score and the lowest risk if something goes wrong.",
      },
    ],
    extraFaqs: [
      {
        question: "What is the first process a small business should automate?",
        answer:
          "For most small businesses it is lead response and follow-up, because replying within minutes instead of hours has a direct effect on how many inquiries turn into paying customers. Appointment booking and reminders are a close second.",
      },
      {
        question: "Which processes should not be automated?",
        answer:
          "Avoid fully automating high-stakes decisions such as hiring, credit, legal advice, or medical judgement, and processes that are still changing often. In those areas AI should assist with drafts, summaries, and recommendations while a person makes the final decision.",
      },
    ],
  },

  "how-do-ai-agents-work": {
    summary:
      "AI agents work by combining a large language model with goals, tools, and memory. The agent reads an input such as an email or chat, decides what to do, calls tools like your CRM, calendar, or database to take action, checks the result, and repeats until the task is done or it hands off to a human.",
    extraSections: [
      {
        heading: "The agent loop, step by step",
        body:
          "1. Perceive: the agent receives a trigger, such as a new lead, ticket, or message. 2. Plan: the language model decides which steps are needed. 3. Act: it calls tools through APIs, for example looking up a customer, creating a deal, or sending a reply. 4. Observe: it reads the tool results. 5. Repeat or finish: it continues until the goal is met, or escalates to a person when confidence is low or a rule requires approval.",
      },
      {
        heading: "Memory and knowledge",
        body:
          "Agents use short-term memory for the current conversation and long-term knowledge from your documents, product catalogue, policies, and CRM history, usually through retrieval-augmented generation (RAG). Good knowledge sources are the biggest factor in answer accuracy.",
      },
      {
        heading: "AI agent vs chatbot vs automation",
        body:
          "A rules-based automation follows fixed steps. A chatbot answers questions in conversation. An AI agent can both understand language and take actions across tools to complete a task, such as qualifying a lead, booking the meeting, and updating the CRM without a person moving data between systems.",
      },
    ],
    extraFaqs: [
      {
        question: "What tools can an AI agent use?",
        answer:
          "Any system with an API or integration: CRMs, email, calendars, helpdesks, databases, spreadsheets, payment systems, e-commerce platforms, and internal tools. Each tool is given to the agent with clear permissions so it can only take the actions you allow.",
      },
      {
        question: "How accurate are AI agents?",
        answer:
          "Accuracy depends on clear instructions, good knowledge sources, and limits on what the agent may do. Well-scoped business agents with retrieval, validation checks, and human approval for sensitive actions can handle the large majority of routine cases reliably, with the rest escalated to staff.",
      },
    ],
  },

  "what-is-agentic-ai": {
    summary:
      "Agentic AI is artificial intelligence that can pursue a goal on its own: it plans steps, uses tools and data, takes actions, checks results, and adapts, instead of only answering a single prompt. In business, agentic AI powers AI agents that qualify leads, resolve support tickets, process documents, and run multi-step workflows with human oversight.",
    extraSections: [
      {
        heading: "Agentic AI vs generative AI",
        body:
          "Generative AI creates content in response to a prompt, such as text, images, or code. Agentic AI uses generative models as its reasoning engine but adds planning, tool use, memory, and the ability to act. A generative assistant drafts an email; an agentic system drafts it, checks the CRM, sends it at the right time, and logs the outcome.",
      },
      {
        heading: "Real business examples",
        body:
          "Sales agents that respond to inquiries, qualify leads, and book meetings. Support agents that answer questions from your knowledge base and process refunds within set limits. Operations agents that read invoices and purchase orders and update accounting systems. Research agents that monitor competitors and summarise changes every week.",
      },
      {
        heading: "Single-agent and multi-agent systems",
        body:
          "A single agent handles one role. Multi-agent systems split work between specialised agents, for example one that researches, one that writes, and one that reviews, coordinated by an orchestrator. Multi-agent designs suit complex workflows but need more testing and monitoring.",
      },
    ],
    extraFaqs: [
      {
        question: "What is the difference between agentic AI and an AI agent?",
        answer:
          "Agentic AI describes the capability or approach: AI that plans and acts toward goals. An AI agent is a specific system built with that approach to do a defined job, such as a support agent or a sales agent.",
      },
      {
        question: "How do businesses start with agentic AI?",
        answer:
          "Pick one workflow with clear rules and measurable outcomes, give the agent access to only the tools it needs, require human approval for sensitive actions, and measure results for a few weeks before expanding to more workflows.",
      },
    ],
  },

  "how-can-ai-increase-sales": {
    summary:
      "AI increases sales by responding to every lead within minutes, qualifying and prioritising prospects, personalising follow-up, and keeping the CRM accurate so no deal is forgotten. The biggest gains usually come from speed to lead and consistent follow-up, which turn more existing inquiries into booked calls and closed deals without extra headcount.",
    extraSections: [
      {
        heading: "Five ways AI lifts revenue",
        body:
          "1. Instant replies to web, email, and WhatsApp inquiries, day and night. 2. Lead scoring that puts the best prospects in front of sales first. 3. Personalised follow-up sequences based on what each lead asked. 4. Automatic CRM updates, call summaries, and next-step reminders. 5. Reactivation campaigns that re-engage old leads and past customers.",
      },
      {
        heading: "Metrics to track",
        body:
          "Measure median response time, lead-to-meeting rate, meeting-to-close rate, follow-ups completed per lead, and pipeline value per month. Compare the four weeks before launch with the four weeks after to see the real effect.",
      },
    ],
    extraFaqs: [
      {
        question: "What is an AI SDR?",
        answer:
          "An AI SDR (sales development representative) is an AI agent that handles early-stage sales work: researching prospects, replying to inquiries, asking qualifying questions, following up, and booking meetings for human sales reps.",
      },
      {
        question: "Which CRMs work with AI sales automation?",
        answer:
          "HubSpot, Salesforce, Zoho CRM, Pipedrive, GoHighLevel, and most CRMs with an API. The AI reads and updates contacts, deals, notes, and tasks so the pipeline stays current without manual data entry.",
      },
    ],
  },

  "how-can-ai-reduce-operational-costs": {
    summary:
      "AI reduces operational costs by automating repetitive tasks such as data entry, document processing, support replies, scheduling, and reporting, which cuts manual hours and errors. Businesses usually save the most by automating high-volume back-office and customer-facing work first, while staff move to exceptions, quality control, and higher-value work.",
    extraSections: [
      {
        heading: "Where the savings come from",
        body:
          "Labour time on repetitive tasks, fewer errors and rework, faster turnaround that reduces delays and refunds, lower support volume through self-service answers, and better decisions from automatic reporting. Savings are easiest to prove when you measure hours spent on a task before and after automation.",
      },
      {
        heading: "Example savings calculation",
        body:
          "If three people each spend ten hours a week on order updates and data entry, that is about 130 hours a month. Automating 70 percent of it saves roughly 90 hours. At $25 per hour, that is about $2,250 a month, or $27,000 a year, before counting fewer errors and faster service.",
      },
    ],
    extraFaqs: [
      {
        question: "How much can AI reduce operational costs?",
        answer:
          "Results vary by process, but automating a well-chosen repetitive workflow commonly removes 40 to 70 percent of the manual work in that workflow. Total company savings depend on how many workflows you automate and how much time they consumed.",
      },
      {
        question: "Will AI automation require new software?",
        answer:
          "Usually not. Most AI automation connects to the tools you already use, such as your CRM, email, helpdesk, and spreadsheets, using APIs or workflow tools like n8n or Make.",
      },
    ],
  },

  "best-ai-solutions-for-small-businesses": {
    summary:
      "The best AI solutions for small businesses are an AI lead response and booking agent, an AI customer support assistant trained on your FAQs, automated follow-up and review requests, AI-assisted content and email marketing, and automatic reporting. Start with whichever is closest to revenue and can be measured within 30 to 60 days.",
    extraSections: [
      {
        heading: "Off-the-shelf tools vs custom AI",
        body:
          "Off-the-shelf tools such as ChatGPT, Microsoft Copilot, and built-in CRM AI features are cheap and fast for individual productivity. Custom AI automation makes sense when you need AI to work across your own tools, follow your rules, and complete workflows end to end, such as replying to leads, booking calls, and updating your CRM automatically.",
      },
      {
        heading: "Budget guide for small businesses",
        body:
          "Many small businesses start with one automation costing a few thousand dollars and $50 to $300 a month to run, then add more once the first one has proven its return. Starting small keeps risk low and makes ROI easy to measure.",
      },
    ],
    extraFaqs: [
      {
        question: "What is the cheapest way for a small business to start with AI?",
        answer:
          "Use AI features in tools you already pay for, then automate one high-volume task, such as lead replies or appointment reminders, with a workflow tool like n8n or Make plus an AI model. This can often be done for a few thousand dollars.",
      },
      {
        question: "Is AI safe for small business customer data?",
        answer:
          "It can be, if you use business-grade AI providers that do not train on your data, limit what data the AI can access, keep audit logs, and follow privacy laws such as GDPR. Ask any vendor where data is stored and who can access it.",
      },
    ],
  },
};

export const newAiGuidePages: AiGuidePage[] = [
  {
    slug: "how-long-does-it-take-to-build-an-ai-agent",
    question: "How long does it take to build an AI agent?",
    title: "How Long It Takes to Build an AI Agent",
    description:
      "Typical timelines for building business AI agents, from a simple single-task agent to multi-agent systems, and what speeds projects up or slows them down.",
    summary:
      "A simple AI agent that handles one task, such as answering FAQs or qualifying leads, usually takes two to four weeks to build and launch. An agent connected to several business tools with approvals takes four to eight weeks, and a custom multi-agent system typically takes two to six months.",
    sections: [
      {
        heading: "Typical timeline by agent type",
        body:
          "Single-task agent (FAQ answers, lead qualification, appointment booking): two to four weeks. Integrated business agent using CRM, email, calendar, or helpdesk with approval rules: four to eight weeks. Multi-agent system or AI product with dashboards, analytics, and many integrations: two to six months.",
      },
      {
        heading: "The four project phases",
        body:
          "1. Discovery and scoping (about one week): define the goal, workflow, tools, and success metrics. 2. Build and integrate (one to six weeks): prompts, knowledge base, tool connections, and guardrails. 3. Test (one to two weeks): real examples, edge cases, and human review. 4. Launch and improve: go live with monitoring, then tune based on real conversations.",
      },
      {
        heading: "What slows projects down",
        body:
          "Waiting for access to tools and data, unclear business rules, messy or scattered knowledge sources, many stakeholders, and strict compliance reviews. Having API access, example conversations, and a single decision-maker ready at the start can cut weeks from the timeline.",
      },
    ],
    actionSteps: [
      "Write down the single job the agent should do and how you will measure success",
      "List the tools and data the agent needs access to",
      "Collect 20 to 50 real examples of the requests it will handle",
      "Agree on which actions need human approval before launch",
    ],
    faqs: [
      {
        question: "How long does it take to build an AI agent?",
        answer:
          "Two to four weeks for a simple single-task agent, four to eight weeks for an agent integrated with several business tools, and two to six months for complex multi-agent systems.",
      },
      {
        question: "Can an AI agent be built in a week?",
        answer:
          "A basic prototype can be built in days, but a reliable business agent needs time for integration, testing with real cases, and guardrails. Rushing testing is the most common cause of poor results after launch.",
      },
      {
        question: "What happens after an AI agent launches?",
        answer:
          "The agent is monitored, conversations are reviewed, and prompts, knowledge, and rules are improved over the first weeks. Most agents get noticeably better in the first month of real use.",
      },
    ],
  },
  {
    slug: "ai-agent-vs-chatbot",
    question: "What is the difference between an AI agent and a chatbot?",
    title: "AI Agent vs Chatbot",
    description:
      "A plain-English comparison of AI agents and chatbots: what each can do, when to use which, and how costs and results differ for businesses.",
    summary:
      "A chatbot answers questions in a conversation, usually from scripts or a knowledge base. An AI agent understands requests and also takes actions across your business tools, such as checking an order, booking a meeting, updating the CRM, or processing a refund, to complete a task from start to finish.",
    sections: [
      {
        heading: "Key differences",
        body:
          "Purpose: chatbots inform, agents complete tasks. Tools: chatbots rarely connect to business systems, agents use CRMs, calendars, databases, and APIs. Flexibility: rule-based chatbots follow fixed flows, agents reason about each request. Memory: agents can use customer history and context across steps. Oversight: agents need permissions, guardrails, and approval rules because they act.",
      },
      {
        heading: "When a chatbot is enough",
        body:
          "If you only need to answer common questions, collect contact details, or route visitors to the right page, a well-trained AI chatbot is often enough and cheaper to run.",
      },
      {
        heading: "When you need an AI agent",
        body:
          "Choose an AI agent when the conversation must lead to an action: booking, qualifying, updating records, processing orders or refunds, or handing a complete case to a human. Agents create value by removing manual steps, not only by answering.",
      },
    ],
    actionSteps: [
      "List the top 20 questions or requests customers send you",
      "Mark which ones need an action in another system",
      "If most need actions, plan an AI agent; if not, start with a chatbot",
      "Define what the system must hand to a human and how",
    ],
    faqs: [
      {
        question: "Is ChatGPT a chatbot or an AI agent?",
        answer:
          "ChatGPT on its own is a conversational assistant. When it is connected to tools and allowed to take actions toward a goal, for example through agent features or custom integrations, it behaves as an AI agent.",
      },
      {
        question: "Are AI agents more expensive than chatbots?",
        answer:
          "Usually yes, because they need integrations, permissions, testing, and monitoring. They also tend to deliver more value, since they remove manual work instead of only answering questions.",
      },
      {
        question: "Can a chatbot be upgraded to an AI agent?",
        answer:
          "Often yes. An existing chatbot and its knowledge base can be extended with tool connections, actions, and approval rules so it can complete tasks instead of only replying.",
      },
    ],
  },
  {
    slug: "n8n-vs-zapier-vs-make",
    question: "n8n vs Zapier vs Make: which is best for AI automation?",
    title: "n8n vs Zapier vs Make for AI Automation",
    description:
      "Compare n8n, Zapier, and Make for AI automation: hosting, pricing model, AI agent support, and which tool fits which business.",
    summary:
      "Zapier is easiest for simple app-to-app automations, Make offers visual, flexible scenarios at a lower cost per operation, and n8n is best for complex AI agent workflows because it can be self-hosted, supports custom code, and has built-in AI agent nodes. Many businesses use n8n when they need control, data privacy, and high volume.",
    sections: [
      {
        heading: "Zapier",
        body:
          "Strengths: the largest library of app integrations and the simplest setup for non-technical users. Pricing is based on tasks, which can become expensive at high volume. Best for small teams automating straightforward triggers and actions.",
      },
      {
        heading: "Make",
        body:
          "Strengths: a visual scenario builder with routers, iterators, and data mapping, and usage-based pricing that is often cheaper than Zapier for multi-step flows. Best for teams that want more control without writing code.",
      },
      {
        heading: "n8n",
        body:
          "Strengths: source-available and self-hostable, so data can stay on your own servers; pricing based on workflow executions rather than each step; JavaScript and Python code nodes; and native AI agent, memory, and vector store nodes. Best for AI agents, complex logic, high volume, and privacy-sensitive workflows.",
      },
      {
        heading: "How to choose",
        body:
          "Choose Zapier for speed and simplicity, Make for visual multi-step workflows on a budget, and n8n for AI agents, custom logic, self-hosting, or when per-task pricing would get expensive. Tool choice matters less than designing the workflow, error handling, and monitoring well.",
      },
    ],
    actionSteps: [
      "Estimate monthly workflow volume and the number of steps per run",
      "Decide whether data must stay on your own servers",
      "List the apps you need and check each platform's integrations",
      "Prototype the most important workflow on your shortlisted tool",
    ],
    faqs: [
      {
        question: "Is n8n better than Zapier?",
        answer:
          "For complex, high-volume, or AI agent workflows n8n is usually the better fit because of self-hosting, code support, and execution-based pricing. For quick, simple automations by non-technical users, Zapier is often easier.",
      },
      {
        question: "Can n8n build AI agents?",
        answer:
          "Yes. n8n has native AI agent nodes that connect language models to tools, memory, and vector stores, so it can run AI agents that take actions across your apps.",
      },
      {
        question: "Is n8n free?",
        answer:
          "The self-hosted community edition can be used without licence fees, though you pay for your own hosting. n8n also offers paid cloud and enterprise plans with hosting, support, and extra features.",
      },
    ],
  },
  {
    slug: "how-to-choose-an-ai-automation-agency",
    question: "How do I choose an AI automation agency?",
    title: "How to Choose an AI Automation Agency",
    description:
      "A buyer checklist for choosing an AI automation agency or AI agent development company: proof, process, pricing, security, and red flags.",
    summary:
      "Choose an AI automation agency that shows real case studies with measurable results, starts with a paid or free discovery of your workflows, explains its tech stack and security, gives a clear fixed scope and price for a first pilot, and includes monitoring and support after launch. Avoid agencies that promise results before understanding your process.",
    sections: [
      {
        heading: "What to look for",
        body:
          "Case studies with numbers, such as hours saved or response time reduced. Experience with your tools, such as your CRM and helpdesk. A clear discovery process. Ownership of the code, workflows, and accounts staying with you. A plan for testing, monitoring, and improvement after launch.",
      },
      {
        heading: "Questions to ask",
        body:
          "Which similar workflows have you automated and what changed? Which AI models and tools will you use and why? Where is our data stored and is it used for training? What is included in the price and what costs continue monthly? What happens when the AI is unsure or wrong?",
      },
      {
        heading: "Red flags",
        body:
          "Guaranteed results before discovery, no live demos or references, vague pricing, locking you into their accounts, no human-in-the-loop plan, and no answer on data privacy.",
      },
    ],
    actionSteps: [
      "Shortlist three agencies with case studies in your industry or workflow",
      "Ask each for a discovery call and a written scope for one pilot",
      "Compare scope, price, timeline, ownership, and support terms",
      "Start with a pilot that has clear success metrics",
    ],
    faqs: [
      {
        question: "How much do AI automation agencies charge?",
        answer:
          "Typical pilots range from about $2,000 to $15,000, integrated AI agents from about $10,000 to $40,000, and larger systems from $40,000 upward, plus monthly running costs. Prices vary by region, scope, and integrations.",
      },
      {
        question: "Should I hire an agency or build AI automation in-house?",
        answer:
          "An agency is faster when you need a working system in weeks and do not have AI engineers. In-house makes sense once AI is core to your product and you can hire and retain the skills. Many companies start with an agency and bring work in-house later.",
      },
      {
        question: "Who owns the AI automation an agency builds?",
        answer:
          "You should. Agree in writing that workflows, code, prompts, and accounts belong to your business, so you can change vendors or maintain the system yourself.",
      },
    ],
  },
  {
    slug: "what-is-ai-automation-roi",
    question: "What ROI can I expect from AI automation?",
    title: "AI Automation ROI",
    description:
      "How to estimate return on investment from AI automation, with a simple formula, worked example, and the metrics that matter.",
    summary:
      "AI automation ROI equals the monthly value created (hours saved times hourly cost, plus extra revenue and avoided errors) minus monthly running costs, compared with the build cost. Well-chosen workflows commonly pay back within three to nine months. Start with a workflow that has high volume and a clear metric.",
    sections: [
      {
        heading: "The ROI formula",
        body:
          "Monthly value = (hours saved per month x loaded hourly cost) + extra monthly revenue + cost of errors avoided. Monthly net benefit = monthly value minus running costs. Payback period in months = build cost divided by monthly net benefit.",
      },
      {
        heading: "Worked example",
        body:
          "A team spends 100 hours a month qualifying and following up leads at $30 per hour ($3,000). An AI agent handles 70 percent of that ($2,100 saved) and faster replies win two extra deals a month worth $1,500 in margin. Running costs are $300 a month. Net benefit is $3,300 a month, so a $15,000 build pays back in about four and a half months.",
      },
      {
        heading: "Metrics that prove ROI",
        body:
          "Hours of manual work per week, response time, conversion rates at each funnel stage, tickets resolved without a human, error rates, and revenue per employee. Record a baseline for at least two weeks before launch.",
      },
    ],
    actionSteps: [
      "Measure the hours a workflow takes today for two weeks",
      "Estimate revenue tied to speed or follow-up in that workflow",
      "Get a build quote and monthly running cost estimate",
      "Calculate payback and start with the fastest-payback workflow",
    ],
    faqs: [
      {
        question: "How quickly does AI automation pay for itself?",
        answer:
          "For high-volume, repetitive workflows, payback in three to nine months is common. Low-volume or poorly defined workflows take longer or may not justify automation.",
      },
      {
        question: "What if AI automation does not deliver ROI?",
        answer:
          "Reduce the risk by starting with a small pilot, defining success metrics before building, and reviewing results after four to eight weeks before expanding.",
      },
    ],
  },
  {
    slug: "is-ai-automation-secure",
    question: "Is AI automation secure and GDPR compliant?",
    title: "AI Automation Security and GDPR",
    description:
      "What makes AI automation secure: data handling, access control, model providers, audit logs, and GDPR considerations for business AI agents.",
    summary:
      "AI automation can be secure and GDPR compliant when it uses business-grade AI providers that do not train on your data, gives agents only the access they need, encrypts data in transit and at rest, keeps audit logs, and has a lawful basis and clear retention rules for personal data. Self-hosting tools like n8n adds further control.",
    sections: [
      {
        heading: "Data and model providers",
        body:
          "Use enterprise or API offerings from providers such as OpenAI, Anthropic, Google, or Microsoft that state customer data is not used for model training by default. Choose data regions that match your obligations and avoid sending more personal data to the model than the task needs.",
      },
      {
        heading: "Access control and guardrails",
        body:
          "Give each agent the minimum permissions it needs, use separate service accounts, require human approval for sensitive actions such as payments or deletions, and validate outputs before they reach customers or core systems.",
      },
      {
        heading: "GDPR essentials",
        body:
          "Document what personal data is processed and why, sign data processing agreements with vendors, set retention periods, honour access and deletion requests, and run a data protection impact assessment for higher-risk uses.",
      },
    ],
    actionSteps: [
      "List the personal and sensitive data each workflow touches",
      "Confirm each vendor's data processing terms and regions",
      "Set permissions, approval rules, and audit logging",
      "Review the setup with your privacy or legal lead before launch",
    ],
    faqs: [
      {
        question: "Does ChatGPT or Claude train on my business data?",
        answer:
          "Through their business and API offerings, OpenAI and Anthropic state that customer data is not used to train their models by default. Always confirm the current terms for the specific plan you use.",
      },
      {
        question: "Can AI automation run on our own servers?",
        answer:
          "Yes. Workflow tools like n8n can be self-hosted, and some workloads can use models hosted in your own cloud account, which keeps more data under your control.",
      },
    ],
  },
];

export const newAiGuideRelatedResources: Record<string, AiGuideRelatedResource[]> = {
  "how-long-does-it-take-to-build-an-ai-agent": [
    { label: "AI Agent Development", href: "/services/autonomous-agent-systems" },
    { label: "How much does AI automation cost?", href: "/ai-guides/how-much-does-ai-automation-cost" },
    { label: "Case Studies", href: "/work" },
  ],
  "ai-agent-vs-chatbot": [
    { label: "AI Agent Development", href: "/services/autonomous-agent-systems" },
    { label: "How do AI agents work?", href: "/ai-guides/how-do-ai-agents-work" },
    { label: "AI Integration Services", href: "/services/ai-integration" },
  ],
  "n8n-vs-zapier-vs-make": [
    { label: "n8n Automation Services", href: "/services/n8n-automation" },
    { label: "Business Process Automation", href: "/services/business-process-automation" },
    { label: "AI Automation Services", href: "/services/ai-automation" },
  ],
  "how-to-choose-an-ai-automation-agency": [
    { label: "AI Automation Agency", href: "/ai-automation-agency" },
    { label: "Case Studies", href: "/work" },
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
  ],
  "what-is-ai-automation-roi": [
    { label: "AI Automation Opportunity Finder", href: "/ai-automation-opportunity-finder" },
    { label: "How much does AI automation cost?", href: "/ai-guides/how-much-does-ai-automation-cost" },
    { label: "AI Consulting Services", href: "/services/ai-consulting" },
  ],
  "is-ai-automation-secure": [
    { label: "AI Integration Services", href: "/services/ai-integration" },
    { label: "n8n Automation Services", href: "/services/n8n-automation" },
    { label: "Contact Exilence", href: "/contact" },
  ],
};

export function enhanceAiGuidePage(page: AiGuidePage): AiGuidePage {
  const extra = aiGuideEnhancements[page.slug];
  if (!extra) return page;
  return {
    ...page,
    summary: extra.summary ?? page.summary,
    sections: [...page.sections, ...(extra.extraSections ?? [])],
    faqs: [...page.faqs, ...(extra.extraFaqs ?? [])],
  };
}
