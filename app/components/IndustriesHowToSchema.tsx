export default function IndustriesHowToSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to Implement AI for Your Industry",
    "description": "Step-by-step guide to selecting and implementing industry-specific AI solutions that drive business growth and efficiency.",
    "step": [
      {
        "@type": "HowToStep",
        "position": 1,
        "name": "Assess Your Industry Needs",
        "text": "Identify the specific challenges your industry faces—whether it's high CAC in ecommerce, churn in SaaS, or manual workflows in agencies.",
        "image": "https://exilence.tech/images/howto-industry-assess.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 2,
        "name": "Book Industry Consultation",
        "text": "Schedule a free industry-specific consultation with AI experts who understand your market and competitive landscape.",
        "image": "https://exilence.tech/images/howto-industry-consult.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 3,
        "name": "Review Industry-Specific Roadmap",
        "text": "Receive a detailed implementation plan with timeline, costs, and expected ROI tailored to your industry's unique requirements.",
        "image": "https://exilence.tech/images/howto-industry-roadmap.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 4,
        "name": "Implement AI Solutions",
        "text": "Deploy industry-specific AI systems, typically taking 5-15 weeks depending on complexity and scope.",
        "image": "https://exilence.tech/images/howto-industry-implement.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 5,
        "name": "Monitor Industry Metrics",
        "text": "Track industry-specific KPIs like conversion rates for ecommerce, churn for SaaS, or workload reduction for agencies.",
        "image": "https://exilence.tech/images/howto-industry-monitor.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 6,
        "name": "Scale Across Operations",
        "text": "Expand AI implementation across your organization to maximize impact and ROI.",
        "image": "https://exilence.tech/images/howto-industry-scale.jpg"
      }
    ],
    "totalTime": "PT5-15W",
    "estimatedCost": {
      "@type": "MonetaryAmount",
      "currency": "USD",
      "value": "5000-100000"
    },
    "tool": [
      {
        "@type": "HowToTool",
        "name": "Industry-Specific AI Consultation"
      },
      {
        "@type": "HowToTool",
        "name": "Custom Industry Roadmap"
      }
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
