export interface CaseStudy {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  image: string;
  gradient: string;
  tags: string[];
  metric: string;
  metricLabel: string;
}

export const caseStudies: CaseStudy[] = [
  {
    id: "neuralcommerce",
    title: "NeuralCommerce",
    category: "AI Commerce Platform",
    year: "2024",
    description:
      "An intelligent e-commerce platform that learns customer behavior in real-time, delivering personalized shopping experiences that drive conversion rates 3x higher than traditional systems.",
    image:
      "https://image.pollinations.ai/prompt/futuristic%20AI%20e-commerce%20platform%20dark%20interface%20blue%20cyan%20glow%20shopping%20interface%20minimal%20premium%20black%20background%20modern%20retail%20tech?width=800&height=600&nologo=true",
    gradient: "from-blue-500/20 to-cyan-600/20",
    tags: ["Machine Learning", "E-Commerce", "Personalization"],
    metric: "3x",
    metricLabel: "Conversion Rate",
  },
  {
    id: "cognitionflow",
    title: "CognitionFlow",
    category: "Enterprise AI Systems",
    year: "2024",
    description:
      "Enterprise-grade workflow automation powered by neural networks. Processes millions of documents daily with 99.9% accuracy, reducing operational overhead by 70%.",
    image:
      "https://image.pollinations.ai/prompt/enterprise%20AI%20workflow%20automation%20dark%20interface%20purple%20violet%20glow%20data%20processing%20minimal%20premium%20black%20background%20futuristic?width=800&height=600&nologo=true",
    gradient: "from-violet-500/20 to-purple-600/20",
    tags: ["Neural Networks", "Enterprise", "Automation"],
    metric: "70%",
    metricLabel: "Cost Reduction",
  },
  {
    id: "synthmind",
    title: "SynthMind",
    category: "Neural Interface Design",
    year: "2023",
    description:
      "Brain-computer interface design system enabling seamless human-AI collaboration. Intuitive controls powered by predictive neural models that anticipate user intent.",
    image:
      "https://image.pollinations.ai/prompt/neural%20interface%20brain%20computer%20connection%20dark%20emerald%20teal%20glow%20futuristic%20AI%20mind%20minimal%20premium%20black%20background?width=800&height=600&nologo=true",
    gradient: "from-emerald-500/20 to-teal-600/20",
    tags: ["BCI", "Predictive AI", "UX Design"],
    metric: "50ms",
    metricLabel: "Response Time",
  },
  {
    id: "automax",
    title: "AutomaX",
    category: "Autonomous Operations",
    year: "2023",
    description:
      "Self-optimizing operational system for logistics and supply chain. AI agents coordinate in real-time, reducing delivery times by 45% while minimizing environmental impact.",
    image:
      "https://image.pollinations.ai/prompt/autonomous%20logistics%20system%20dark%20orange%20red%20glow%20delivery%20network%20optimization%20minimal%20premium%20black%20background%20futuristic?width=800&height=600&nologo=true",
    gradient: "from-orange-500/20 to-red-600/20",
    tags: ["Autonomous AI", "Logistics", "Optimization"],
    metric: "45%",
    metricLabel: "Faster Delivery",
  },
  {
    id: "visionx",
    title: "VisionX",
    category: "Computer Vision Platform",
    year: "2024",
    description:
      "Next-generation computer vision system for industrial quality control. Detects microscopic defects with superhuman precision, preventing millions in potential losses.",
    image:
      "https://image.pollinations.ai/prompt/computer%20vision%20quality%20control%20dark%20blue%20cyan%20glow%20industrial%20inspection%20minimal%20premium%20black%20background?width=800&height=600&nologo=true",
    gradient: "from-blue-500/20 to-cyan-600/20",
    tags: ["Computer Vision", "Industry 4.0", "Quality Control"],
    metric: "99.99%",
    metricLabel: "Accuracy",
  },
  {
    id: "nexusai",
    title: "NexusAI",
    category: "Intelligence Infrastructure",
    year: "2024",
    description:
      "Distributed AI infrastructure powering the next generation of intelligent applications. Scales to billions of operations per second with sub-millisecond latency.",
    image:
      "https://image.pollinations.ai/prompt/distributed%20AI%20infrastructure%20network%20dark%20purple%20blue%20glow%20data%20centers%20minimal%20premium%20black%20background%20futuristic?width=800&height=600&nologo=true",
    gradient: "from-violet-500/20 to-blue-600/20",
    tags: ["Infrastructure", "Distributed AI", "Scalability"],
    metric: "1B+",
    metricLabel: "Ops/Second",
  },
];

export const featuredCases = [
  {
    id: "ecommerce-revenue",
    title: "AI Systems Increase Ecommerce Revenue by 35–50%",
    subtitle: "Revenue Systems",
    description:
      "Full-funnel AI growth system with customer intelligence, conversion optimization, marketing automation, and retention systems. Real results from implementing AI across the entire ecommerce funnel.",
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=1200&h=800&fit=crop&q=80",
    gradient: "from-blue-500/10 to-cyan-600/10",
    stats: [
      { value: "35–50%", label: "Revenue Growth" },
      { value: "2–3x", label: "Customer LTV" },
      { value: "40%", label: "Higher Conversion" },
    ],
    caseStudyUrl: "/case-study/ecommerce-revenue",
  },
  {
    id: "operational-costs",
    title: "AI Reduces Ecommerce Operational Costs by 40–60%",
    subtitle: "Agent Systems",
    description:
      "AI-powered automation system for customer support, marketing workflows, and backend operations with 24/7 execution. Deploy intelligent agents that handle repetitive tasks while your team focuses on strategy.",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&h=800&fit=crop&q=80",
    gradient: "from-violet-500/10 to-purple-600/10",
    stats: [
      { value: "40–60%", label: "Cost Reduction" },
      { value: "24/7", label: "AI Execution" },
      { value: "80%", label: "Less Manual Work" },
    ],
    caseStudyUrl: "/case-study/operational-costs",
  },
  {
    id: "saas-churn",
    title: "AI Reduces SaaS Churn by 30–50% and Increases LTV",
    subtitle: "Intelligence Systems",
    description:
      "AI-powered churn prediction, user intelligence, and lifecycle automation system for SaaS retention and growth. Predict which users are at risk and intervene before they leave.",
    image:
      "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=1200&h=800&fit=crop&q=80",
    gradient: "from-emerald-500/10 to-teal-600/10",
    stats: [
      { value: "30–50%", label: "Churn Reduction" },
      { value: "2x", label: "Higher LTV" },
      { value: "90%", label: "Prediction Accuracy" },
    ],
    caseStudyUrl: "/case-study/saas-churn",
  },
];
