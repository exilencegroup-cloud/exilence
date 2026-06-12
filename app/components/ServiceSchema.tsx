export default function ServiceSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "AI Development Services",
    "description": "AI-powered services including AI product development, automation systems, AI agents, marketing automation, and intelligent analytics designed to increase revenue and scale businesses globally.",
    "provider": {
      "@type": "Organization",
      "name": "Exilence",
      "url": "https://exilence.tech",
      "logo": "https://exilence.tech/logo.png",
      "sameAs": [
        "https://twitter.com/exilence",
        "https://linkedin.com/company/exilence"
      ]
    },
    "serviceType": [
      "AI Product Architecture",
      "Intelligence & Decision Systems",
      "Revenue Acceleration Systems",
      "Autonomous Agent Systems",
      "Autonomous Growth Systems",
      "AI-Powered Brand & Digital Experience Systems"
    ],
    "areaServed": [
      {
        "@type": "Country",
        "name": "United States"
      },
      {
        "@type": "Country",
        "name": "United Kingdom"
      },
      {
        "@type": "Country",
        "name": "Canada"
      },
      {
        "@type": "Country",
        "name": "United Arab Emirates"
      },
      {
        "@type": "Country",
        "name": "India"
      }
    ],
    "availableChannel": {
      "@type": "ServiceChannel",
      "name": "Online",
      "serviceUrl": "https://exilence.tech/services",
      "serviceLocation": {
        "@type": "VirtualLocation"
      }
    },
    "hoursAvailable": "24/7",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "AI Services",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI Product Architecture",
            "description": "Build scalable AI-powered products and SaaS platforms tailored to your business."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Intelligence & Decision Systems",
            "description": "Turn your business data into predictive insights and real-time decision systems."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Revenue Acceleration Systems",
            "description": "AI-driven systems that optimize acquisition, conversion, and customer lifetime value."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Autonomous Agent Systems",
            "description": "Deploy AI agents that automate workflows, customer support, and business operations."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Autonomous Growth Systems",
            "description": "AI-powered marketing automation that runs and optimizes campaigns automatically."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI-Powered Brand & Digital Experience Systems",
            "description": "Build premium brands and high-converting websites powered by AI insights."
          },
          "priceCurrency": "USD",
          "priceRange": "$5,000-$50,000"
        }
      ]
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
