import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function loadRoutes(routeConfigPath = resolve(__dirname, "seo-routes.json")) {
  return JSON.parse(readFileSync(routeConfigPath, "utf8"));
}

export function parseHead(html) {
  const title = html.match(/<title>(.*?)<\/title>/is)?.[1]?.trim() || "";
  const description =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() || "";
  const canonical =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1]?.trim() || "";
  const robots =
    html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i)?.[1]?.trim() || "";

  return { title, description, canonical, robots };
}

function normalizeUrl(value) {
  return value.replace(/\/+$/, "") || value;
}

function routeFilePath(routePath) {
  if (routePath === "/") {
    return "app/layout.tsx";
  }

  const segments = routePath.replace(/^\/+/, "").split("/");
  return `app/${segments.join("/")}/page.tsx`;
}

function buildRouteIssues(route, head, status) {
  const issues = [];

  if (status !== 200) {
    issues.push({
      type: "route_status",
      severity: "high",
      file: null,
      fixable: false,
      message: `Expected 200 for ${route.path}, got ${status}`,
    });
  }

  if (!head.title) {
    issues.push({
      type: "missing_title",
      severity: "medium",
      file: routeFilePath(route.path),
      fixable: false,
      message: `Missing title for ${route.path}`,
    });
  }

  if (!head.description) {
    issues.push({
      type: "missing_description",
      severity: "medium",
      file: routeFilePath(route.path),
      fixable: false,
      message: `Missing description for ${route.path}`,
    });
  }

  if (!head.canonical) {
    issues.push({
      type: "missing_canonical",
      severity: "high",
      file: routeFilePath(route.path),
      fixable: route.path === "/",
      message: `Missing canonical tag for ${route.path}`,
      patch: route.path === "/" ? { canonical: route.canonical } : null,
    });
  } else if (normalizeUrl(head.canonical) !== normalizeUrl(route.canonical)) {
    issues.push({
      type: "canonical_mismatch",
      severity: "high",
      file: routeFilePath(route.path),
      fixable: route.path === "/",
      message: `Canonical mismatch for ${route.path}: expected ${route.canonical}, got ${head.canonical}`,
      patch: route.path === "/" ? { canonical: route.canonical } : null,
    });
  }

  return issues;
}

async function auditRoute(baseUrl, route) {
  const url = new URL(route.path, baseUrl).toString();
  const response = await fetch(url, {
    headers: { "user-agent": "exilence-seo-monitor/1.0" },
  });
  const html = await response.text();
  const head = parseHead(html);
  const issues = buildRouteIssues(route, head, response.status);

  return {
    path: route.path,
    url,
    status: response.status,
    title: head.title,
    description: head.description,
    canonical: head.canonical,
    robots: head.robots,
    issues,
  };
}

async function auditSitemap(baseUrl, routes) {
  const sitemapUrl = new URL("/sitemap.xml", baseUrl).toString();
  const response = await fetch(sitemapUrl, {
    headers: { "user-agent": "exilence-seo-monitor/1.0" },
  });
  const xml = await response.text();
  const missingRoutes = routes
    .filter((route) => !xml.includes(route.canonical))
    .map((route) => route.path);

  return {
    status: response.status,
    sitemapUrl,
    missingRoutes,
    issues: missingRoutes.map((path) => ({
      type: "sitemap_missing_route",
      severity: "low",
      file: "app/sitemap.ts",
      fixable: true,
      message: `Sitemap is missing ${path}`,
      patch: routes.find((entry) => entry.path === path),
    })),
  };
}

export function summarizeAudit(audit) {
  const routeIssues = audit.routes.flatMap((route) => route.issues);
  const sitemapIssues = audit.sitemap.issues;
  const issues = [...routeIssues, ...sitemapIssues];

  return {
    ...audit,
    issueCount: issues.length,
    routesWithIssues: audit.routes.filter((route) => route.issues.length > 0).length,
    issues,
    fixableTypes: [...new Set(issues.filter((issue) => issue.fixable).map((issue) => issue.type))],
  };
}

export async function main() {
  const routeConfig = loadRoutes(process.env.SEO_ROUTE_CONFIG || resolve(__dirname, "seo-routes.json"));
  const baseUrl = process.env.SEO_BASE_URL || routeConfig.baseUrl;
  const routes = [];

  for (const route of routeConfig.routes) {
    routes.push(await auditRoute(baseUrl, route));
  }

  const sitemap = await auditSitemap(baseUrl, routeConfig.routes);
  const output = summarizeAudit({
    baseUrl,
    generatedAt: new Date().toISOString(),
    routes,
    sitemap,
  });

  const outputPath = process.env.SEO_AUDIT_OUTPUT || resolve(process.cwd(), ".tmp-seo", "audit.json");
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(JSON.stringify({ outputPath, issueCount: output.issueCount }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
