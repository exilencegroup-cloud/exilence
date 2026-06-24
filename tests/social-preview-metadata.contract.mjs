import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

for (const file of ['public/exilence-og.png', 'public/exilence-twitter.png']) {
  const stats = fs.statSync(path.join(root, file));
  assert.ok(stats.size > 10_000, `${file} should be a real crawler-friendly preview image`);
}

for (const file of [
  'app/layout.tsx',
  'app/about/layout.tsx',
  'app/contact/layout.tsx',
  'app/services/layout.tsx',
  'app/industries/layout.tsx',
  'app/work/layout.tsx',
  'app/ai-guides/[slug]/page.tsx',
  'app/industries/[slug]/page.tsx',
]) {
  const source = read(file);
  assert.match(source, /exilence-og\.png/, `${file} should use the Exilence OG PNG`);
  assert.match(source, /exilence-twitter\.png/, `${file} should use the Exilence Twitter PNG`);
  assert.doesNotMatch(source, /og-image\.svg|twitter-image\.svg/, `${file} should not use SVG social previews`);
}
