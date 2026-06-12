export default function OrganizationSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Exilence",
    "description": "AI-first development company specializing in AI products, automation systems, and intelligent digital experiences.",
    "url": "https://exilence.tech",
    "logo": "https://exilence.tech/logo.png",
    "sameAs": [
      "https://twitter.com/exilence",
      "https://linkedin.com/company/exilence",
      "https://github.com/exilence"
    ],
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-9313020476",
      "contactType": "sales",
      "email": "exilencegroup@gmail.com",
      "availableLanguage": "English"
    },
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "Global"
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
