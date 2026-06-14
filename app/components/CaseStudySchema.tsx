interface CaseStudy {
  id: number;
  title: string;
  category: string;
  result: string;
  resultLabel: string;
  description: string;
  image?: string;
  caseStudyUrl?: string;
  portfolioUrl?: string;
}

interface CaseStudySchemaProps {
  caseStudies: CaseStudy[];
}

export default function CaseStudySchema({ caseStudies }: CaseStudySchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "itemListElement": caseStudies.map((caseStudy, index) => ({
      "@type": "ListItem",
      "position": index + 1,
      "item": {
        "@type": "CaseStudy",
        "name": caseStudy.title,
        "description": caseStudy.description,
        "about": {
          "@type": "Thing",
          "name": caseStudy.resultLabel,
          "description": caseStudy.result
        },
        "genre": caseStudy.category,
        "author": {
          "@type": "Organization",
          "name": "Exilence",
          "url": "https://exilence.tech"
        },
        "publisher": {
          "@type": "Organization",
          "name": "Exilence",
          "url": "https://exilence.tech"
        },
        "datePublished": "2024",
        "image": caseStudy.image || "https://exilence.tech/images/case-study-default.jpg",
        "url": caseStudy.caseStudyUrl
          ? `https://exilence.tech${caseStudy.caseStudyUrl}`
          : caseStudy.portfolioUrl
            ? `https://exilence.tech${caseStudy.portfolioUrl}`
            : `https://exilence.tech/work#case-study-${caseStudy.id}`
      }
    }))
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
