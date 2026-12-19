export default function IndustriesOrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Exilence",
    "url": "https://exilence.tech",
    "logo": "https://exilence.tech/logo.png",
    "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
    "sameAs": [
      "https://www.linkedin.com/company/exilencegroups/",
      "https://www.instagram.com/exilencegroups/"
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
    "serviceArea": {
      "@type": "GeoCircle",
      "geoMidpoint": {
        "@type": "GeoCoordinates",
        "latitude": "40.7128",
        "longitude": "-74.0060"
      },
      "geoRadius": "10000"
    },
    "knowsAbout": [
      "AI solutions for ecommerce",
      "AI for SaaS companies",
      "AI for startups",
      "AI for agencies",
      "AI for enterprises",
      "Industry-specific AI automation",
      "Churn prediction systems",
      "Revenue optimization",
      "Workflow automation"
    ]
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
