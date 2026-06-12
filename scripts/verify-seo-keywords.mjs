import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const keywords = [
  "AI Development Company",
  "AI Agent Development Company",
  "AI Automation Services",
  "Business Process Automation Services",
  "AI Consulting Services",
  "Custom AI Software Development",
  "AI Integration Services",
  "AI Chatbot Development Company",
  "Agentic AI Development",
  "Enterprise AI Solutions",
  "AI Sales Automation",
  "AI Marketing Automation",
  "AI Solutions for Healthcare",
  "AI Solutions for Real Estate",
  "AI Solutions for E-commerce",
  "AI Solutions for Fitness Industry",
  "AI Solutions for Logistics",
  "AI Solutions for Education",
  "AI Solutions for Manufacturing",
  "AI Solutions for Professional Services",
  "Reduce Operational Costs Using AI",
  "AI for Customer Support",
  "AI Lead Qualification System",
  "AI Appointment Booking System",
  "AI Sales Agent",
  "AI Customer Service Agent",
  "AI Business Intelligence Dashboard",
  "AI Workflow Automation",
  "AI CRM Automation",
  "AI Revenue Growth System",
  "How can AI automate my business?",
  "How much does AI automation cost?",
  "What business processes should be automated?",
  "How do AI agents work?",
  "What is Agentic AI?",
  "How can AI increase sales?",
  "How can AI reduce operational costs?",
  "Best AI solutions for small businesses",
];

const appDir = path.join(process.cwd(), "app");
const extensions = new Set([".ts", ".tsx", ".md", ".mdx", ".json"]);

async function collectFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const absolutePath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return collectFiles(absolutePath);
      }

      if (entry.isFile() && extensions.has(path.extname(entry.name))) {
        return absolutePath;
      }

      return [];
    })
  );

  return files.flat();
}

const files = await collectFiles(appDir);
const corpusParts = await Promise.all(files.map((file) => readFile(file, "utf8")));
const corpus = corpusParts.join("\n").toLowerCase();

const missing = keywords.filter((keyword) => !corpus.includes(keyword.toLowerCase()));

if (missing.length > 0) {
  console.error("Missing SEO keywords:");
  missing.forEach((keyword) => console.error(`- ${keyword}`));
  process.exit(1);
}

console.log(`Verified ${keywords.length} SEO keywords in app content.`);
