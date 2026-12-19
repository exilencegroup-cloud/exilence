export default function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": "Exilence",
    "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
    "url": "https://exilence.tech",
    "telephone": "+91-9313020476",
    "email": "exilencegroup@gmail.com",
    "areaServed": ["USA", "UK", "Canada", "UAE", "India"],
    "priceRange": "$$$",
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday"
      ],
      "opens": "09:00",
      "closes": "18:00"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-9313020476",
      "contactType": "sales",
      "email": "exilencegroup@gmail.com",
      "availableLanguage": "English"
    }
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
