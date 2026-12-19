import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-static';

export async function GET() {
  const html = await readFile(
    path.join(process.cwd(), 'public', 'exilence-profile.html'),
    'utf8'
  );

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
      // Standalone profile duplicates the portfolio pages; keep it out of search results.
      'X-Robots-Tag': 'noindex, follow',
    },
  });
}
