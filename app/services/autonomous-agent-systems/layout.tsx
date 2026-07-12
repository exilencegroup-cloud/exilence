import { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Agent Development Company & Custom AI Agents | Exilence",
  description: "Custom AI agent development services for support, lead qualification, sales follow-up, internal workflows, and business operations. Build AI agents that work inside your systems with Exilence.",
  keywords: ["AI Agent Development Company", "AI Agent Development Services", "Custom AI Agents", "Agentic AI Development", "AI Sales Agent", "AI Customer Service Agent", "AI Lead Qualification System", "AI Appointment Booking System", "AI automation", "workflow automation"],
  openGraph: {
    title: "AI Agent Development Company | Exilence",
    description: "Build intelligent AI agents, chatbot systems, lead qualification agents, appointment booking agents, sales agents, and customer service agents that work 24/7.",
    url: "https://exilence.tech/services/autonomous-agent-systems",
    type: "website",
  },
  alternates: {
    canonical: "https://exilence.tech/services/autonomous-agent-systems",
  },
};

export default function AgentServiceLayout({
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
                "name": "AI Agent Development",
                "item": "https://exilence.tech/services/autonomous-agent-systems"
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
                "name": "What are autonomous AI agents?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "Autonomous AI agents are intelligent software systems that can perceive their environment, make decisions, and take actions to achieve specific goals without constant human intervention."
                }
              },
              {
                "@type": "Question",
                "name": "What can AI agents automate?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI agents can automate customer support, data processing, workflow management, content moderation, scheduling, reporting, and many other repetitive or complex business operations."
                }
              },
              {
                "@type": "Question",
                "name": "How do AI agents work 24/7?",
                "acceptedAnswer": {
                  "@type": "Answer",
                  "text": "AI agents run on cloud infrastructure with continuous monitoring, automatic scaling, and failover systems. They process tasks asynchronously and can handle multiple operations simultaneously without downtime."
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
