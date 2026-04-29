export default function IndustriesAggregateRatingSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    "name": "Exilence Industry AI Solutions Aggregate Rating",
    "itemReviewed": {
      "@type": "Service",
      "name": "Industry-Specific AI Solutions"
    },
    "ratingValue": "4.8",
    "reviewCount": "25",
    "bestRating": "5",
    "worstRating": "1",
    "ratingExplanation": "Based on 25 industry-specific AI implementations across ecommerce, SaaS, startups, agencies, and enterprises",
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Ecommerce Conversion Rate Increase",
        "value": "40-60%",
        "description": "Average increase in conversion rates for ecommerce brands using AI solutions"
      },
      {
        "@type": "PropertyValue",
        "name": "SaaS Churn Reduction",
        "value": "30-40%",
        "description": "Average reduction in churn for SaaS companies using AI prediction systems"
      },
      {
        "@type": "PropertyValue",
        "name": "Agency Workload Reduction",
        "value": "60-80%",
        "description": "Average reduction in manual work for agencies using AI automation"
      },
      {
        "@type": "PropertyValue",
        "name": "Startup Time to Market",
        "value": "2x-3x",
        "description": "Average speed improvement in product development for startups using AI"
      },
      {
        "@type": "PropertyValue",
        "name": "Enterprise Decision Speed",
        "value": "3x-5x",
        "description": "Average speed improvement in decision-making for enterprises using AI"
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
