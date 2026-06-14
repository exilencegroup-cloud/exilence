import { readFile } from "node:fs/promises";
import path from "node:path";

const slug = "ai-customer-support-agent-reduced-support-work-70-percent";
const requiredCaseStudyPhrases = [
  slug,
  "AI Customer Support Agent Case Study | Reduced Support Work by 70%",
  "How We Reduced Customer Support Work by 70% Using AI Agents",
  "AI Customer Support Agent",
  "Customer Support Automation",
  "AI Customer Service",
  "AI Helpdesk Automation",
  "70%",
  "under one minute",
  "What is an AI Customer Support Agent?",
];

const requiredFeaturedPhrases = [
  "How We Reduced Customer Support Work by 70% Using AI Agents",
  `/case-study/${slug}`,
  "AI Customer Support Agent",
  "70%",
];

const root = process.cwd();
const files = {
  caseStudyData: path.join(root, "app", "data", "caseStudyData.ts"),
  workData: path.join(root, "app", "data", "workData.ts"),
  dynamicPage: path.join(root, "app", "case-study", "[slug]", "page.tsx"),
  sitemap: path.join(root, "app", "sitemap.ts"),
};

const contents = Object.fromEntries(
  await Promise.all(
    Object.entries(files).map(async ([key, file]) => [key, await readFile(file, "utf8")])
  )
);

const failures = [];

for (const phrase of requiredCaseStudyPhrases) {
  if (!contents.caseStudyData.includes(phrase)) {
    failures.push(`caseStudyData missing: ${phrase}`);
  }
}

for (const phrase of requiredFeaturedPhrases) {
  if (!contents.workData.includes(phrase)) {
    failures.push(`workData featured case missing: ${phrase}`);
  }
}

if (!contents.dynamicPage.includes("seoData")) {
  failures.push("case-study metadata does not use seoData");
}

if (!contents.sitemap.includes("caseStudiesData")) {
  failures.push("sitemap is not sourcing case study slugs from caseStudiesData");
}

if (failures.length > 0) {
  console.error("AI support case study verification failed:");
  failures.forEach((failure) => console.error(`- ${failure}`));
  process.exit(1);
}

console.log(`Verified AI support case study: ${slug}`);
