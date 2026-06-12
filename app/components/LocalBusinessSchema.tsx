export default function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "name": "Exilence",
    "description": "AI-first development company specializing in AI products, automation systems, and intelligent digital experiences.",
    "url": "https://exilence.tech",
    "telephone": "+91-9313020476",
    "email": "exilencegroup@gmail.com",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "Global"
    },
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
