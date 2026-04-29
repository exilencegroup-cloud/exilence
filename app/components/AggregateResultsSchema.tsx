export default function AggregateResultsSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    "name": "Exilence AI Systems Aggregate Results",
    "itemReviewed": {
      "@type": "Service",
      "name": "AI Systems Implementation Services"
    },
    "ratingValue": "4.8",
    "reviewCount": "12",
    "bestRating": "5",
    "worstRating": "1",
    "ratingExplanation": "Based on 12 AI system implementations across ecommerce, SaaS, startups, agencies, and enterprises",
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Average Revenue Growth",
        "value": "30-50%",
        "description": "Average revenue increase across all AI system implementations"
      },
      {
        "@type": "PropertyValue",
        "name": "Reduction in Manual Work",
        "value": "60-80%",
        "description": "Average reduction in manual tasks through AI automation"
      },
      {
        "@type": "PropertyValue",
        "name": "Faster Execution",
        "value": "2x-3x",
        "description": "Average speed improvement in business processes"
      },
      {
        "@type": "PropertyValue",
        "name": "ROI Improvement",
        "value": "Positive",
        "description": "Return on investment improved across all campaigns"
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
