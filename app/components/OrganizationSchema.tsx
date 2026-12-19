export default function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Exilence",
    "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
    "url": "https://exilence.tech",
    "logo": "https://exilence.tech/logo.png",
    "sameAs": [
      "https://www.linkedin.com/company/exilencegroups/",
      "https://www.instagram.com/exilencegroups/"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-9313020476",
      "contactType": "sales",
      "email": "exilencegroup@gmail.com",
      "availableLanguage": "English"
    },
    "areaServed": ["USA", "UK", "Canada", "UAE", "India"],
    "knowsAbout": [
      "AI Development",
      "AI Product Development",
      "Automation Systems",
      "AI Agents",
      "Marketing Automation",
      "Intelligent Analytics",
      "Web Development",
      "App Development"
    ],
    "foundingDate": "2020",
    "numberOfEmployees": "11-50"
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
