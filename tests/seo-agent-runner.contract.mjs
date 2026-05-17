import assert from "node:assert/strict";

const runnerModulePath = new URL("../scripts/seo-agent-runner.mjs", import.meta.url);
const {
  classifyAudit,
  filterAllowedFixes,
  buildFallbackDecision,
} = await import(runnerModulePath);

const monitorDecision = classifyAudit({
  mode: "monitor",
  audit: {
    issueCount: 1,
    issues: [
      {
        type: "missing_description",
        severity: "medium",
        file: "app/about/page.tsx",
        message: "Description is missing",
        fixable: false,
      },
    ],
  },
});

assert.equal(monitorDecision.action, "issue");

const improveDecision = classifyAudit({
  mode: "improve",
  audit: {
    issueCount: 1,
    issues: [
      {
        type: "sitemap_missing_route",
        severity: "low",
        file: "app/sitemap.ts",
        message: "Route missing from sitemap",
        fixable: true,
        patch: {
          path: "/contact",
          canonical: "https://exilence.tech/contact",
          priority: 0.7,
          changeFrequency: "monthly",
        },
      },
    ],
  },
});

assert.equal(improveDecision.action, "draft_pr");

const allowedFixes = filterAllowedFixes([
  {
    type: "sitemap_missing_route",
    file: "app/sitemap.ts",
    fixable: true,
  },
  {
    type: "risky_copy_rewrite",
    file: "app/contact/sections/ContactHero.tsx",
    fixable: true,
  },
]);

assert.deepEqual(
  allowedFixes.map((entry) => entry.file),
  ["app/sitemap.ts"],
);

const fallback = buildFallbackDecision({
  mode: "monitor",
  audit: {
    issueCount: 1,
    issues: [
      { type: "route_status", severity: "high", message: "Expected 200, got 500" },
    ],
  },
});

assert.equal(fallback.action, "issue");
assert.match(fallback.issue.title, /Hosted SEO audit/);
assert.match(fallback.issue.body, /route_status/);

console.log("Hosted SEO runner contract passed.");
