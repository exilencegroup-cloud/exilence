import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Custom AI Software Development & AI Integration Services",
  description: "End-to-end Custom AI Software Development, AI Integration Services, AI product architecture, and scalable AI-powered product delivery from concept to deployment.",
  keywords: ["Custom AI Software Development", "AI Integration Services", "AI Development Company", "AI product architecture", "AI development", "product design", "AI systems", "scalable AI products"],
  openGraph: {
    title: "Custom AI Software Development & AI Integration Services | Exilence",
    description: "Design, build, integrate, and scale AI-powered products with Exilence.",
    url: "https://exilence.tech/services/ai-product-architecture",
    type: "website",
  },
  alternates: {
    canonical: "https://exilence.tech/services/ai-product-architecture",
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
