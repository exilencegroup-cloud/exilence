export default function HowToSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": "How to Implement AI Systems for Your Business",
    "description": "Step-by-step guide to implementing AI-powered systems that increase revenue, automate operations, and scale your business.",
    "step": [
      {
        "@type": "HowToStep",
        "position": 1,
        "name": "Discovery & Strategy",
        "text": "Analyze your business processes, identify automation opportunities, and define AI system requirements.",
        "image": "https://exilence.tech/images/howto-discovery.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 2,
        "name": "Data Preparation",
        "text": "Collect, clean, and structure your data to ensure optimal AI model performance.",
        "image": "https://exilence.tech/images/howto-data.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 3,
        "name": "Model Development",
        "text": "Build and train custom AI models tailored to your specific business needs and industry.",
        "image": "https://exilence.tech/images/howto-model.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 4,
        "name": "Integration",
        "text": "Seamlessly integrate AI systems with your existing tools, platforms, and workflows.",
        "image": "https://exilence.tech/images/howto-integration.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 5,
        "name": "Testing & Deployment",
        "text": "Rigorously test AI systems and deploy them to production with monitoring and fail-safes.",
        "image": "https://exilence.tech/images/howto-deployment.jpg"
      },
      {
        "@type": "HowToStep",
        "position": 6,
        "name": "Monitoring & Optimization",
        "text": "Continuously monitor AI performance, gather feedback, and optimize for better results.",
        "image": "https://exilence.tech/images/howto-optimization.jpg"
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
        "name": "OpenAI"
      },
      {
        "@type": "HowToTool",
        "name": "Claude"
      },
      {
        "@type": "HowToTool",
        "name": "n8n"
      },
      {
        "@type": "HowToTool",
        "name": "Zapier"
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
