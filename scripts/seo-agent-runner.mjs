import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import OpenAI from "openai";

const ALLOWED_FIX_FILES = new Set([
  "app/layout.tsx",
  "app/robots.ts",
  "app/sitemap.ts",
]);

export function filterAllowedFixes(issues) {
  return issues.filter((issue) => issue.fixable && issue.file && ALLOWED_FIX_FILES.has(issue.file));
}

export function classifyAudit({ mode, audit }) {
  const safeFixes = filterAllowedFixes(audit.issues || []);

  if (!audit.issueCount) {
    return {
      action: "no_op",
      safeFixes: [],
    };
  }

  if (mode === "monitor") {
    return {
      action: "issue",
      safeFixes: [],
    };
  }

  if (safeFixes.length > 0 && safeFixes.length <= 3) {
    return {
      action: "draft_pr",
      safeFixes,
    };
  }

  return {
    action: "issue",
    safeFixes: [],
  };
}

export function buildFallbackDecision({ mode, audit }) {
  const base = classifyAudit({ mode, audit });
  const issueLines = (audit.issues || []).map(
    (issue) => `- [${issue.severity}] ${issue.type}: ${issue.message}`,
  );

  return {
    ...base,
    issue: {
      title: `Hosted SEO audit: ${audit.issueCount} finding(s) on ${audit.baseUrl || "https://exilence.tech"}`,
      body: [
        "## Hosted SEO audit summary",
        "",
        `- Base URL: ${audit.baseUrl || "https://exilence.tech"}`,
        `- Generated at: ${audit.generatedAt || "n/a"}`,
        `- Total findings: ${audit.issueCount}`,
        "",
        "## Findings",
        ...issueLines,
      ].join("\n"),
    },
    pr: {
      title: `chore: apply hosted seo fixes (${audit.issueCount} finding${audit.issueCount === 1 ? "" : "s"})`,
      body: [
        "## Hosted SEO audit",
        "",
        `This draft PR applies ${base.safeFixes?.length || 0} low-risk SEO fix(es) discovered by the hosted workflow.`,
        "",
        "## Findings",
        ...issueLines,
      ].join("\n"),
    },
  };
}

async function enrichWithOpenAI(decision, audit) {
  if (!process.env.OPENAI_API_KEY) {
    return decision;
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.responses.create({
    model: "gpt-4.1-mini",
    input: [
      {
        role: "system",
        content: [
          {
            type: "input_text",
            text:
              "You summarize SEO audit findings for GitHub issues and draft PRs. Keep the tone concise, operational, and specific. Do not invent fixes beyond the provided findings.",
          },
        ],
      },
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text: JSON.stringify({ decision, audit }, null, 2),
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "seo_decision",
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            issueTitle: { type: "string" },
            issueBody: { type: "string" },
            prTitle: { type: "string" },
            prBody: { type: "string" },
          },
          required: ["issueTitle", "issueBody", "prTitle", "prBody"],
        },
      },
    },
  });

  const parsed = JSON.parse(response.output_text);
  return {
    ...decision,
    issue: {
      title: parsed.issueTitle,
      body: parsed.issueBody,
    },
    pr: {
      title: parsed.prTitle,
      body: parsed.prBody,
    },
  };
}

function applySitemapFix(source, patch) {
  const insertion = `    {\n      url: \`${"${baseUrl}"}${patch.path}\`,\n      lastModified: new Date(),\n      changeFrequency: '${patch.changeFrequency}',\n      priority: ${patch.priority},\n    },\n`;
  return source.replace(/return \[\n/, `return [\n${insertion}`);
}

function applyHomepageCanonicalFix(source, canonical) {
  return source.replace(
    /canonical:\s*"https:\/\/[^"]+"/,
    `canonical: "${canonical}"`,
  );
}

function applyRobotsFix(source) {
  return source
    .replace(/sitemap:\s*'[^']+'/i, "sitemap: 'https://exilence.tech/sitemap.xml'")
    .replace(/host:\s*'[^']+'/i, "host: 'https://exilence.tech'");
}

function applySafeFixes(safeFixes) {
  const touched = new Set();

  for (const issue of safeFixes) {
    if (issue.file === "app/sitemap.ts" && issue.patch?.path) {
      const filePath = resolve(process.cwd(), issue.file);
      const source = readFileSync(filePath, "utf8");
      writeFileSync(filePath, applySitemapFix(source, issue.patch));
      touched.add(issue.file);
    }

    if (issue.file === "app/layout.tsx" && issue.patch?.canonical) {
      const filePath = resolve(process.cwd(), issue.file);
      const source = readFileSync(filePath, "utf8");
      writeFileSync(filePath, applyHomepageCanonicalFix(source, issue.patch.canonical));
      touched.add(issue.file);
    }

    if (issue.file === "app/robots.ts") {
      const filePath = resolve(process.cwd(), issue.file);
      const source = readFileSync(filePath, "utf8");
      writeFileSync(filePath, applyRobotsFix(source));
      touched.add(issue.file);
    }
  }

  return [...touched];
}

async function main() {
  const mode = process.argv.includes("--mode")
    ? process.argv[process.argv.indexOf("--mode") + 1]
    : "monitor";
  const apply = process.argv.includes("--apply");
  const auditPath = process.env.SEO_AUDIT_OUTPUT || resolve(process.cwd(), ".tmp-seo", "audit.json");
  const outputPath = process.env.SEO_DECISION_OUTPUT || resolve(process.cwd(), ".tmp-seo", "decision.json");
  const audit = JSON.parse(readFileSync(auditPath, "utf8"));

  const fallback = buildFallbackDecision({ mode, audit });
  const decision = await enrichWithOpenAI(fallback, audit);

  if (apply && decision.action === "draft_pr") {
    decision.touchedFiles = applySafeFixes(decision.safeFixes || []);
  }

  writeFileSync(outputPath, JSON.stringify(decision, null, 2));
  console.log(JSON.stringify({ outputPath, action: decision.action }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
