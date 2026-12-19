export default function ServiceSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "AI Development Services",
    description:
      "AI automation services, AI agent development, custom AI software, AI consulting, and intelligent business systems designed to reduce manual work and accelerate growth.",
    provider: {
      "@type": "Organization",
      name: "Exilence",
      url: "https://exilence.tech",
      logo: "https://exilence.tech/logo.png",
      sameAs: [
        "https://www.linkedin.com/company/exilencegroups/",
        "https://www.instagram.com/exilencegroups/",
      ],
    },
    serviceType: [
      "Custom AI Software Development",
      "AI Analytics & Decision Intelligence",
      "AI Automation Services",
      "n8n Automation Services",
      "AI Consulting Services",
      "AI Integration Services",
      "Revenue Acceleration Systems",
      "AI Agent Development",
      "AI Sales & Marketing Automation",
      "AI Brand & Digital Experience",
    ],
    areaServed: [
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Canada" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "India" },
    ],
    availableChannel: {
      "@type": "ServiceChannel",
      name: "Online",
      serviceUrl: "https://exilence.tech/services",
      serviceLocation: {
        "@type": "VirtualLocation",
      },
    },
    hoursAvailable: "24/7",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "AI Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Custom AI Software Development",
            description:
              "Build custom AI software, AI-powered products, and internal tools tailored to your business.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Analytics & Decision Intelligence",
            description:
              "Turn business data into reporting, predictions, and decision support systems.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Automation Services",
            description:
              "Build AI automation systems for lead routing, support, operations, and workflow execution.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "n8n Automation Services",
            description:
              "Develop n8n workflows, AI orchestration, CRM automation, and integration-heavy operational systems.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Consulting Services",
            description:
              "Audit workflows, identify opportunities, and create practical AI implementation roadmaps.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Integration Services",
            description:
              "Connect AI to CRM systems, internal tools, support platforms, and business workflows.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Agent Development",
            description:
              "Build AI agents for support, lead qualification, workflow automation, and operations.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Sales & Marketing Automation",
            description:
              "Use AI to automate campaigns, follow-up, CRM activity, and growth workflows.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "AI Brand & Digital Experience",
            description:
              "Build premium brands and high-converting websites powered by AI insights.",
          },
          priceCurrency: "USD",
          priceRange: "$5,000-$50,000",
        },
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
