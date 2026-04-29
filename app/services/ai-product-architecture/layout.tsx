import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Product Architecture & Development | Exilence",
  description: "End-to-end AI product architecture and development. We design and build scalable AI-powered products from concept to deployment with intelligent systems.",
  keywords: ["AI product architecture", "AI development", "product design", "AI systems", "scalable AI products"],
  openGraph: {
    title: "AI Product Architecture & Development | Exilence",
    description: "End-to-end AI product architecture and development. We design and build scalable AI-powered products from concept to deployment with intelligent systems.",
    url: "https://exilence.tech/services/ai-product-architecture",
    type: "website",
  },
};

export default function AIProductArchitectureLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://exilence.tech"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "Services",
                "item": "https://exilence.tech/services"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": "AI Product Architecture",
                "item": "https://exilence.tech/services/ai-product-architecture"
              }
            ]
          })
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              {
                "@type": "Question",
                "name": "What is AI product architecture?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI product architecture is the structural design of AI-powered systems, including data pipelines, machine learning models, APIs, and user interfaces that work together to deliver intelligent features."
                }
              },
              {
                "@type": "Question",
                "name": "How do you build AI products?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We follow a systematic approach: discovery and strategy, data architecture design, model development and training, system integration, testing, and deployment with continuous monitoring and improvement."
                }
              },
              {
                "@type": "Question",
                "name": "What types of AI products can you build?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "We build various AI products including predictive analytics platforms, recommendation engines, chatbots and virtual assistants, computer vision systems, natural language processing tools, and automated decision systems."
                }
              }
            ]
          })
        }}
      />
      {children}
    </>
  );
}
