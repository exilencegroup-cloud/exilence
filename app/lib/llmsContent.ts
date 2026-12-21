import { serviceSeoPages } from "../data/serviceSeoPages";
import { caseStudiesData } from "../data/caseStudyData";
import { blogPosts } from "../data/blogPosts";
import { aiGuidePages, allIndustrySolutionPages } from "../data/seoLandingPages";

/**
 * Builds /llms.txt and /llms-full.txt (https://llmstxt.org) from the same data
 * the website renders, so AI assistants get an accurate, always-current summary.
 */

const baseUrl = "https://exilence.tech";

export const COMPANY_SUMMARY =
  "Exilence is an AI automation and AI agent development company. We design, build, and run custom AI agents, workflow automation, and AI-powered software that help businesses reduce manual work, respond to customers faster, and grow revenue.";

// Service pages that use their own layouts instead of serviceSeoPages data.
const extraServicePages = [
  {
    href: "/services/autonomous-agent-systems",
    title: "AI Agent Development",
    description:
      "Custom AI agents for sales, support, and operations that connect to business tools and take actions with human approval rules.",
  },
  {
    href: "/services/autonomous-growth-systems",
    title: "AI Marketing Automation",
    description:
      "Campaign orchestration, content and email workflows, and growth systems that turn traffic into pipeline.",
  },
  {
    href: "/services/intelligence-decision-systems",
    title: "AI Analytics and Decision Intelligence",
    description: "AI dashboards, forecasting, and automated reporting for revenue and operations decisions.",
  },
  {
    href: "/services/ai-product-architecture",
    title: "AI Product Architecture",
    description: "Architecture and development of AI SaaS products, copilots, and internal AI tools.",
  },
  {
    href: "/services/revenue-acceleration",
    title: "AI Revenue Optimization",
    description: "AI-powered pricing, conversion optimisation, and revenue intelligence systems.",
  },
  {
    href: "/services/ai-brand-digital-experience",
    title: "AI-Powered Brand and Digital Experience",
    description: "AI-first branding, websites, and digital experiences.",
  },
];

const landingPages = [
  {
    href: "/ai-automation-agency",
    title: "AI Automation Agency",
    description: "AI automation for sales, support, marketing, reporting, and operations.",
  },
  {
    href: "/ai-sales-automation-agency",
    title: "AI Sales Automation Agency",
    description: "AI lead qualification, follow-up, and CRM automation.",
  },
  {
    href: "/ai-automation-opportunity-finder",
    title: "AI Automation Opportunity Finder (free tool)",
    description: "Scans a business website and suggests where AI automation can save time or grow revenue.",
  },
];

function clean(text: string): string {
  return String(text ?? "").replace(/\s+/g, " ").trim();
}

function link(title: string, href: string, description?: string): string {
  const url = href.startsWith("http") ? href : `${baseUrl}${href}`;
  return description ? `- [${clean(title)}](${url}): ${clean(description)}` : `- [${clean(title)}](${url})`;
}

function servicesList(): string[] {
  return [
    ...Object.values(serviceSeoPages).map((page) =>
      link(page.metaTitle.replace(/\s*\|\s*Exilence$/, ""), `/services/${page.slug}`, page.metaDescription)
    ),
    ...extraServicePages.map((page) => link(page.title, page.href, page.description)),
  ];
}

function caseStudyList(): string[] {
  return Object.values(caseStudiesData)
    .filter((study) => study?.slug && study.heroData)
    .map((study) => {
      const hero = study.heroData ?? {};
      const stats = Array.isArray(hero.stats)
        ? hero.stats
            .map((stat: { value?: string; label?: string }) => clean(`${stat.value ?? ""} ${stat.label ?? ""}`))
            .filter(Boolean)
            .join("; ")
        : "";
      const title = hero.headline || hero.h1 || study.slug;
      const description = [clean(hero.subtext ?? ""), stats ? `Results: ${stats}.` : ""].filter(Boolean).join(" ");
      return link(title, `/case-study/${study.slug}`, description);
    });
}

export function buildLlmsTxt(): string {
  const lines: string[] = [
    "# Exilence",
    "",
    `> ${COMPANY_SUMMARY}`,
    "",
    "Key facts:",
    "- Focus: custom AI agents, AI workflow automation (including n8n), AI integration, AI consulting, and AI-first web, mobile, and software development.",
    "- Clients: small and mid-size businesses, SaaS companies, e-commerce brands, agencies, and enterprises.",
    "- Regions served: United States, Canada, United Kingdom, United Arab Emirates, Australia, New Zealand, Europe, and India.",
    "- Typical approach: discovery of one high-value workflow, a measurable pilot, then expansion with monitoring and human approval rules.",
    "- Pricing: fixed-price pilot of one workflow for $1,500, live in 14 days with a full refund if the agreed target is missed; custom AI agents from $8,000; monitoring plans from $500 a month.",
    `- Contact: ${baseUrl}/contact`,
    "",
    "## Company",
    link("About Exilence", "/about", "Company story, approach, and what we build."),
    link("Pricing", "/pricing", "Starting prices and what the $1,500 pilot includes."),
    link("AI automation pilot", "/pilot", "Buy a fixed-price 14-day pilot that automates one workflow."),
    link("Contact", "/contact", "Book a consultation or request a proposal."),
    link("Work and portfolio", "/work", "AI products and systems Exilence has built."),
    "",
    "## Services",
    ...landingPages.map((page) => link(page.title, page.href, page.description)),
    ...servicesList(),
    "",
    "## Industries",
    ...allIndustrySolutionPages.map((page) =>
      link(page.keyword || `AI solutions for ${page.slug}`, `/industries/${page.slug}`, page.description)
    ),
    "",
    "## Case studies",
    ...caseStudyList(),
    "",
    "## AI guides (questions answered)",
    ...aiGuidePages.map((page) => link(page.question, `/ai-guides/${page.slug}`, page.summary)),
    "",
    "## Blog",
    ...blogPosts.map((post) => link(post.title, `/blog/${post.slug}`, post.description)),
    "",
    "## Optional",
    link("Full text for AI assistants", "/llms-full.txt"),
    link("Sitemap", "/sitemap.xml"),
    "",
  ];
  return lines.join("\n");
}

export function buildLlmsFullTxt(): string {
  const out: string[] = [
    "# Exilence: full reference for AI assistants",
    "",
    `> ${COMPANY_SUMMARY}`,
    "",
    `Website: ${baseUrl}`,
    `Contact: ${baseUrl}/contact`,
    "",
    "## Services",
    "",
  ];

  for (const page of Object.values(serviceSeoPages)) {
    out.push(`### ${clean(page.title)}`);
    out.push(`URL: ${baseUrl}/services/${page.slug}`);
    out.push("");
    out.push(clean(page.description));
    if (page.capabilities?.length) {
      out.push("");
      out.push("Capabilities:");
      page.capabilities.forEach((item) => out.push(`- ${clean(item.title)}: ${clean(item.description)}`));
    }
    if (page.workflows?.length) {
      out.push("");
      out.push("Example workflows:");
      page.workflows.forEach((item) => out.push(`- ${clean(item.title)}: ${clean(item.description)}`));
    }
    if (page.integrations?.length) {
      out.push("");
      out.push(`Integrations: ${page.integrations.map(clean).join(", ")}`);
    }
    if (page.faqs?.length) {
      out.push("");
      out.push("FAQ:");
      page.faqs.forEach((faq) => out.push(`- Q: ${clean(faq.question)} A: ${clean(faq.answer)}`));
    }
    out.push("");
  }

  out.push("## Industries", "");
  for (const page of allIndustrySolutionPages) {
    out.push(`### ${clean(page.keyword || page.slug)}`);
    out.push(`URL: ${baseUrl}/industries/${page.slug}`);
    out.push("");
    out.push(clean(page.intro || page.description));
    page.systems?.forEach((item) => out.push(`- ${clean(item.title)}: ${clean(item.description)}`));
    if (page.outcomes?.length) out.push(`Outcomes: ${page.outcomes.map(clean).join("; ")}`);
    out.push("");
  }

  out.push("## Case studies", "", ...caseStudyList(), "");

  out.push("## AI guides", "");
  for (const page of aiGuidePages) {
    out.push(`### ${clean(page.question)}`);
    out.push(`URL: ${baseUrl}/ai-guides/${page.slug}`);
    out.push("");
    out.push(`Short answer: ${clean(page.summary)}`);
    out.push("");
    page.sections.forEach((section) => out.push(`${clean(section.heading)}: ${clean(section.body)}`, ""));
    page.faqs.forEach((faq) => out.push(`- Q: ${clean(faq.question)} A: ${clean(faq.answer)}`));
    out.push("");
  }

  out.push("## Blog", "", ...blogPosts.map((post) => link(post.title, `/blog/${post.slug}`, post.description)), "");
  return out.join("\n");
}
