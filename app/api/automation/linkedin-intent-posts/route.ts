import { NextRequest, NextResponse } from 'next/server';
import { runLinkedInIntentPostDiscovery } from '../../../lib/linkedinIntentPostDiscovery';
import { isSalesAutomationPaused, SALES_AUTOMATION_PAUSE_REASON, skippedAutomation } from '../../../lib/salesAutomationMode';
import { addSecurityHeaders, requireAutomationAuth } from '../../../lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 60;

interface RequestOptions {
  limit?: number;
  markets?: string[];
  query?: string;
  dryRun?: boolean;
}

export async function GET(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('linkedin_intent_post_discovery', SALES_AUTOMATION_PAUSE_REASON));

  return handleRequest(readOptionsFromUrl(request));
}

export async function POST(request: NextRequest) {
  const auth = requireAutomationAuth(request);
  if (!auth.ok) return addSecurityHeaders(auth.error);
  if (isSalesAutomationPaused()) return json(skippedAutomation('linkedin_intent_post_discovery', SALES_AUTOMATION_PAUSE_REASON));

  let body: Record<string, unknown> = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return handleRequest(readOptionsFromBody(body, readOptionsFromUrl(request)));
}

async function handleRequest(options: RequestOptions) {
  try {
    const result = await runLinkedInIntentPostDiscovery({
      limit: options.limit,
      markets: options.markets,
      query: options.query,
      dryRun: options.dryRun,
    });

    return json({
      success: result.success,
      endpoint: '/api/automation/linkedin-intent-posts',
      requested_at: new Date().toISOString(),
      result,
    }, result.success ? 200 : 200);
  } catch (error) {
    return json({
      success: false,
      endpoint: '/api/automation/linkedin-intent-posts',
      error: error instanceof Error ? error.message : 'LinkedIn intent post discovery failed',
    }, 500);
  }
}

function readOptionsFromUrl(request: NextRequest): RequestOptions {
  const search = request.nextUrl.searchParams;
  return {
    limit: optionalPositiveInteger(search.get('limit')),
    markets: optionalStringList(search.get('markets')),
    query: optionalString(search.get('query') || search.get('q')),
    dryRun: optionalBoolean(search.get('dryRun') || search.get('dry_run')),
  };
}

function readOptionsFromBody(body: Record<string, unknown>, fallback: RequestOptions): RequestOptions {
  return {
    limit: optionalPositiveInteger(body.limit) ?? fallback.limit,
    markets: optionalStringArray(body.markets) ?? optionalStringList(body.markets_csv) ?? fallback.markets,
    query: optionalString(body.query) || optionalString(body.q) || fallback.query,
    dryRun: optionalBoolean(body.dryRun) ?? optionalBoolean(body.dry_run) ?? fallback.dryRun,
  };
}

function optionalPositiveInteger(value: unknown): number | undefined {
  const raw = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isInteger(raw) && raw > 0 ? raw : undefined;
}

function optionalBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value !== 'string') return undefined;
  if (['true', '1', 'yes'].includes(value.toLowerCase())) return true;
  if (['false', '0', 'no'].includes(value.toLowerCase())) return false;
  return undefined;
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function optionalStringList(value: unknown): string[] | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return value.split(',').map((item) => item.trim()).filter(Boolean);
}

function optionalStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const values = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim());
  return values.length ? values : undefined;
}

function json(payload: Record<string, unknown>, status = 200) {
  return addSecurityHeaders(NextResponse.json(payload, { status }));
}
