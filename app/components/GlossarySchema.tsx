const glossaryTerms = [
  {
    term: "AI Agents",
    definition: "Autonomous software programs that perform specific tasks independently without human intervention. AI agents can handle customer support, data processing, and workflow automation 24/7.",
  },
  {
    term: "Revenue Systems",
    definition: "AI-powered tools and systems designed to directly increase sales, optimize pricing, and improve customer lifetime value through predictive analytics and personalization.",
  },
  {
    term: "Intelligence Systems",
    definition: "Data-driven decision-making tools that use machine learning and predictive analytics to provide insights, forecast trends, and optimize business operations.",
  },
  {
    term: "Growth Systems",
    definition: "Self-improving AI systems that continuously optimize marketing campaigns, customer acquisition, and business processes to drive sustainable growth.",
  },
  {
    term: "AI Products",
    definition: "Complete software applications built with AI at their core, designed to solve specific business problems or enhance user experiences through intelligent features.",
  },
  {
    term: "Machine Learning",
    definition: "A subset of AI that enables systems to learn and improve from experience without being explicitly programmed. Used for pattern recognition, predictions, and automation.",
  },
  {
    term: "Predictive Analytics",
    definition: "The use of statistical algorithms and machine learning techniques to identify the likelihood of future outcomes based on historical data.",
  },
  {
    term: "Natural Language Processing (NLP)",
    definition: "AI technology that enables computers to understand, interpret, and generate human language, used in chatbots, content analysis, and customer communication.",
  },
  {
    term: "Automation",
    definition: "The use of technology to perform tasks with minimal human intervention. AI automation goes beyond simple scripts by making intelligent decisions.",
  },
  {
    term: "ROI (Return on Investment)",
    definition: "A measure of the profitability of an investment. For AI systems, ROI is calculated through metrics like revenue growth, cost savings, and efficiency improvements.",
  },
];

export default function GlossarySchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "name": "AI Terminology Glossary",
    "description": "Key terms and definitions related to artificial intelligence, machine learning, and AI-powered business systems.",
    "hasDefinedTerm": glossaryTerms.map((term) => ({
      "@type": "DefinedTerm",
      "name": term.term,
      "description": term.definition,
      "inDefinedTermSet": {
        "@type": "DefinedTermSet",
        "name": "AI Terminology Glossary"
      }
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
