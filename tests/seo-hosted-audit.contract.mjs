import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const routeConfigPath = join(root, "scripts/seo-routes.json");
const auditModulePath = new URL("../scripts/seo-audit.mjs", import.meta.url);
const { loadRoutes, parseHead, summarizeAudit } = await import(auditModulePath);

const routeConfig = loadRoutes(routeConfigPath);
assert.equal(routeConfig.baseUrl, "https://exilence.tech");
assert.ok(routeConfig.routes.length >= 8, "hosted audit must cover core public routes");

const head = parseHead(`
  <html>
    <head>
      <title>Exilence</title>
      <meta name="description" content="AI systems for ambitious brands." />
      <link rel="canonical" href="https://exilence.tech/services" />
      <meta name="robots" content="index,follow" />
    </head>
    <body></body>
  </html>
`);

assert.deepEqual(head, {
  title: "Exilence",
  description: "AI systems for ambitious brands.",
  canonical: "https://exilence.tech/services",
  robots: "index,follow",
});

const summary = summarizeAudit({
  baseUrl: "https://exilence.tech",
  generatedAt: "2026-05-17T00:00:00.000Z",
  routes: [
    {
      path: "/",
      url: "https://exilence.tech",
      status: 200,
      canonical: "https://exilence.tech",
      title: "Exilence",
      description: "Good description",
      issues: [],
    },
    {
      path: "/contact",
      url: "https://exilence.tech/contact",
      status: 500,
      canonical: "",
      title: "",
      description: "",
      issues: [
        { type: "route_status", severity: "high", message: "Expected 200, got 500" },
      ],
    },
  ],
  sitemap: {
    status: 200,
    missingRoutes: ["/contact"],
    issues: [
      {
        type: "sitemap_missing_route",
        severity: "low",
        file: "app/sitemap.ts",
        fixable: true,
        message: "Sitemap is missing /contact",
      },
    ],
  },
});

assert.equal(summary.issueCount, 2);
assert.equal(summary.routesWithIssues, 1);
assert.deepEqual(summary.fixableTypes, ["sitemap_missing_route"]);

const source = readFileSync(join(root, "scripts/seo-audit.mjs"), "utf8");
assert.match(source, /export function loadRoutes/);
assert.match(source, /export function parseHead/);
assert.match(source, /export function summarizeAudit/);

console.log("Hosted SEO audit contract passed.");
