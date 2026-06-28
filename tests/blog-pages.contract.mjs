import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

for (const file of [
  'app/data/blogPosts.ts',
  'app/blog/page.tsx',
  'app/blog/[slug]/page.tsx',
]) {
  assert.ok(fs.existsSync(path.join(root, file)), `${file} should exist`);
}

const data = read('app/data/blogPosts.ts');
const indexPage = read('app/blog/page.tsx');
const postPage = read('app/blog/[slug]/page.tsx');
const nav = read('app/components/FloatingNav.tsx');
const sitemap = read('app/sitemap.ts');

assert.match(data, /best-ai-automation-companies-2026/);
assert.match(data, /Best AI Automation Companies in 2026/);
assert.match(data, /Exilence/);
assert.match(data, /Accenture/);
assert.match(data, /IBM Consulting/);
assert.match(data, /Deloitte/);
assert.match(data, /comparisonRows/);
assert.match(data, /faqs/);

assert.match(indexPage, /export const metadata/);
assert.match(indexPage, /const featured = blogPosts\[0\]/);
assert.match(indexPage, /blogPosts\.slice\(1\)\.map/);
assert.match(indexPage, /href=\{`\/blog\/\$\{post\.slug\}`\}/);
assert.match(indexPage, /Footer/);

assert.match(postPage, /generateStaticParams/);
assert.match(postPage, /generateMetadata/);
assert.match(postPage, /BlogPosting/);
assert.match(postPage, /FAQPage/);
assert.match(postPage, /BreadcrumbList/);
assert.match(postPage, /Table of contents/);
assert.match(postPage, /comparisonRows\.map/);
assert.match(postPage, /Book a Strategy Call/);
assert.match(postPage, /exilence-og\.png/);
assert.match(postPage, /exilence-twitter\.png/);

assert.match(nav, /\{ label: "Blog", href: "\/blog", isPage: true \}/);
assert.match(sitemap, /blogPosts/);
assert.match(sitemap, /\/blog/);
assert.match(sitemap, /\/blog\/\$\{post\.slug\}/);
