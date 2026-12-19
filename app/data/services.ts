export interface Service {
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

export const services: Service[] = [
  {
    id: "ai-product-architecture",
    title: "Custom AI Software Development",
    category: "",
    year: "We design and build custom AI software and AI-native products.",
    description:
      "End-to-end AI product strategy and architecture. We design intelligent systems from the ground up, ensuring scalability, performance, and seamless integration with your existing infrastructure.",
    image: "/images/service-ai-architecture.webp",
    gradient: "from-blue-500/20 to-cyan-600/20",
    tags: ["Strategy", "Architecture", "Scalability"],
    metric: "10x",
    metricLabel: "Performance",
  },
  {
    id: "intelligence-decision-systems",
    title: "AI Analytics & Decision Intelligence",
    category: "",
    year: "Turn your data into decisions that drive growth.",
    description:
      "Advanced decision-making systems powered by neural networks. Enable real-time intelligent choices that adapt to changing conditions and optimize outcomes automatically.",
    image: "/images/service-intelligence.webp",
    gradient: "from-violet-500/20 to-purple-600/20",
    tags: ["Neural Networks", "Automation", "Optimization"],
    metric: "95%",
    metricLabel: "Accuracy",
  },
  {
    id: "revenue-acceleration",
    title: "Revenue Acceleration Systems",
    category: "",
    year: "We build AI systems that directly increase revenue.",
    description:
      "AI-driven revenue optimization that identifies opportunities, predicts customer behavior, and automates growth strategies to maximize your bottom line.",
    image: "/images/service-revenue.webp",
    gradient: "from-emerald-500/20 to-teal-600/20",
    tags: ["Revenue", "Prediction", "Growth"],
    metric: "3x",
    metricLabel: "ROI",
  },
  {
    id: "ai-brand-digital-experience",
    title: "AI Brand & Digital Experience",
    category: "",
    year: `We Build AI-Driven Brands and
Award-Winning Digital Experiences.`,
    description:
      "We leverage AI to create distinctive brand identities, design systems, and digital experiences that captivate audiences and differentiate your business in crowded markets.",
    image: "/images/service-branding.webp",
    gradient: "from-orange-500/20 to-red-600/20",
    tags: ["Branding", "Design Systems", "Digital Experience"],
    metric: "3x",
    metricLabel: "Engagement",
  },
  {
    id: "autonomous-agent-systems",
    title: "AI Agent Development",
    category: "",
    year: "Deploy AI agents that work like your team.",
    description:
      "Self-governing AI agents that handle complex tasks independently. From customer support to data analysis, these agents work 24/7 with human-level competence.",
    image: "/images/service-agents.webp",
    gradient: "from-blue-500/20 to-cyan-600/20",
    tags: ["Autonomous", "Agents", "24/7"],
    metric: "24/7",
    metricLabel: "Operation",
  },
  {
    id: "autonomous-growth-systems",
    title: "AI Sales & Marketing Automation",
    category: "",
    year: "Marketing that runs itself.",
    description:
      "Self-improving AI systems that continuously optimize your business processes. These systems learn from every interaction and automatically implement improvements.",
    image: "/images/service-growth.webp",
    gradient: "from-violet-500/20 to-blue-600/20",
    tags: ["Self-Optimizing", "Learning", "Evolution"],
    metric: "∞",
    metricLabel: "Improvement",
  },
];
