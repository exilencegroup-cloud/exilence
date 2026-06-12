export default function ServicesHowToSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to Choose the Right AI Services for Your Business",
    "description": "Step-by-step guide to selecting and implementing AI services that drive business growth and efficiency.",
    "step": [
      {
        "@type": "HowToStep",
        "position": 1,
        "name": "Identify Your Business Goals",
        "text": "Determine what you want to achieve—revenue growth, cost reduction, automation, or customer experience improvement.",
        "image": "https://exilence.tech/images/howto-identify-goals.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 2,
        "name": "Assess Current Infrastructure",
        "text": "Review your existing technology stack, data availability, and team capabilities to understand implementation requirements.",
        "image": "https://exilence.tech/images/howto-assess-infrastructure.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 3,
        "name": "Book a Strategy Call",
        "text": "Schedule a free consultation with AI experts to discuss your specific needs and get personalized recommendations.",
        "image": "https://exilence.tech/images/howto-strategy-call.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 4,
        "name": "Review Custom AI Roadmap",
        "text": "Receive a detailed implementation plan with timeline, costs, and expected ROI tailored to your business.",
        "image": "https://exilence.tech/images/howto-roadmap.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 5,
        "name": "Begin Implementation",
        "text": "Start building your AI system with our team, typically taking 5-15 weeks depending on complexity.",
        "image": "https://exilence.tech/images/howto-implementation.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 6,
        "name": "Launch and Optimize",
        "text": "Deploy your AI system and continuously monitor performance to maximize results and ROI.",
        "image": "https://exilence.tech/images/howto-launch.jpg"
      }
    ],
    "totalTime": "PT5-15W",
    "estimatedCost": {
      "@type": "MonetaryAmount",
      "currency": "USD",
      "value": "5000-50000"
    },
    "tool": [
      {
        "@type": "HowToTool",
        "name": "AI Strategy Consultation"
      },
      {
        "@type": "HowToTool",
        "name": "Custom AI Roadmap"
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
