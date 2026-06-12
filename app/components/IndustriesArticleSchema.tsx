export default function IndustriesArticleSchema() {
  const industries = [
    {
      name: "Ecommerce",
      headline: "AI Solutions for Ecommerce Growth and Automation",
      description: "Comprehensive guide to AI-powered solutions for ecommerce brands including revenue optimization, marketing automation, customer support agents, and demand forecasting."
    },
    {
      name: "SaaS",
      headline: "AI Systems for SaaS Growth, Retention & Product Intelligence",
      description: "How AI helps SaaS companies reduce churn, improve activation, and optimize product usage through predictive analytics and automation."
    },
    {
      name: "Startups",
      headline: "AI Product Development and Growth Systems for Startups",
      description: "AI-powered solutions for startups including MVP development, copilot systems, market intelligence, and growth automation."
    },
    {
      name: "Agencies",
      headline: "AI Systems to Scale Agency Operations and Delivery",
      description: "How agencies can automate workflows, scale operations, and improve client delivery with AI-powered systems."
    },
    {
      name: "Enterprise",
      headline: "Enterprise AI Transformation and Automation Systems",
      description: "Enterprise-grade AI solutions for workflow automation, decision intelligence, knowledge systems, and HR operations."
    }
  ];

  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": industries.map((industry, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "Article",
        "headline": industry.headline,
        "description": industry.description,
        "author": {
          "@type": "Organization",
          "name": "Exilence"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Exilence",
          "logo": {
            "@type": "ImageObject",
            "url": "https://exilence.tech/logo.png"
          }
        },
        "datePublished": "2024-04-15",
        "dateModified": "2024-04-15",
        "mainEntityOfPage": {
          "@type": "WebPage",
          "@id": `https://exilence.tech/industries#${industry.name.toLowerCase()}`
        }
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
