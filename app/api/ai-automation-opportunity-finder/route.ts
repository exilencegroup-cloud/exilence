import { ZodError } from 'zod';
import { NextRequest, NextResponse } from 'next/server';

import {
  addSecurityHeaders,
  checkRateLimit,
  createErrorResponse,
  validateInput,
} from '@/app/lib/security';
import {
  automationOpportunityRequestSchema,
  buildAutomationOpportunityReport,
  extractOpportunityFinderSignals,
  fetchOpportunityFinderPages,
  normalizeOpportunityFinderUrl,
} from '@/app/lib/aiAutomationOpportunityFinder';

export const runtime = 'nodejs';
export const maxDuration = 60;

const URL_NORMALIZATION_ERROR_MESSAGES = [
  'Only HTTP and HTTPS URLs are supported.',
  'URL hostname is required.',
  'Credentialed URLs are not supported.',
  'Private or local network URLs are not supported.',
  'Website URL is required',
  'Invalid URL',
];

function getFetchErrorCode(error: unknown): string | undefined {
  if (!error || typeof error !== 'object') {
    return undefined;
  }

  const candidate = error as {
    code?: unknown;
    cause?: {
      code?: unknown;
    };
  };

  if (typeof candidate.code === 'string') {
    return candidate.code;
  }

  if (typeof candidate.cause?.code === 'string') {
    return candidate.cause.code;
  }

  return undefined;
}

function isTlsOrCertificateErrorCode(code: string | undefined): boolean {
  if (!code) {
    return false;
  }

  return (
    code === 'CERT_HAS_EXPIRED' ||
    code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
    code === 'ERR_TLS_CERT_ALTNAME_INVALID' ||
    code === 'SELF_SIGNED_CERT_IN_CHAIN' ||
    code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' ||
    code.startsWith('ERR_SSL_') ||
    code.startsWith('CERT_')
  );
}

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) {
    return realIp;
  }

  const trustedProxyRequest = process.env.VERCEL === '1' || request.headers.has('x-vercel-id');
  if (!trustedProxyRequest) {
    return 'unknown';
  }

  const forwardedFor = request.headers.get('x-forwarded-for')
    ?.split(',')
    .map((part) => part.trim())
    .find(Boolean);

  return forwardedFor ?? 'unknown';
}

function isUrlNormalizationError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  return URL_NORMALIZATION_ERROR_MESSAGES.some((message) => error.message.includes(message));
}

function isUpstreamFormattingError(error: unknown): boolean {
  return error instanceof ZodError || error instanceof SyntaxError;
}

function getWebsiteScanFetchErrorMessage(error: unknown): string | null {
  if (!(error instanceof Error)) {
    return null;
  }

  const code = getFetchErrorCode(error);

  if (isTlsOrCertificateErrorCode(code)) {
    return 'We could not scan that website because its server rejected the secure connection for automated analysis. Try another public page on the same domain or a different website.';
  }

  if (code === 'UND_ERR_CONNECT_TIMEOUT' || code === 'ETIMEDOUT' || error.name === 'TimeoutError') {
    return 'We could not scan that website because the server took too long to respond. Try another public page on the same domain or try again in a moment.';
  }

  if (/Failed to fetch https?:\/\/.+: 403/i.test(error.message)) {
    return 'We could not scan that website because the server blocked automated access. Try another public page on the same domain or a different website.';
  }

  if (/Failed to fetch https?:\/\/.+: 404/i.test(error.message)) {
    return 'We could not scan that website because the page was not available. Try the main homepage or another public page on the same domain.';
  }

  if (
    /Expected HTML content/i.test(error.message) ||
    /Too many redirects/i.test(error.message) ||
    /Redirect without location/i.test(error.message) ||
    /Failed to fetch https?:\/\//i.test(error.message)
  ) {
    return 'We could not scan that website reliably from its public pages. Try the homepage or another public business page on the same domain.';
  }

  return null;
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    const rateLimitResult = await checkRateLimit(`automation_opportunity_finder:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      ));
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return addSecurityHeaders(createErrorResponse('Invalid JSON body', 400));
    }

    const { data: validatedData, error: validationError } = await validateInput(
      automationOpportunityRequestSchema,
      body
    );
    if (validationError) {
      return addSecurityHeaders(validationError);
    }
    if (!validatedData) {
      return addSecurityHeaders(createErrorResponse('Validation failed', 400));
    }

    let normalizedUrl: string;
    try {
      normalizedUrl = normalizeOpportunityFinderUrl(validatedData.url);
    } catch (error) {
      if (isUrlNormalizationError(error)) {
        return addSecurityHeaders(createErrorResponse((error as Error).message, 400));
      }

      throw error;
    }

    let pages;
    try {
      pages = await fetchOpportunityFinderPages(normalizedUrl);
    } catch (error) {
      if (isUrlNormalizationError(error)) {
        return addSecurityHeaders(createErrorResponse((error as Error).message, 400));
      }

      const fetchErrorMessage = getWebsiteScanFetchErrorMessage(error);
      if (fetchErrorMessage) {
        return addSecurityHeaders(createErrorResponse(fetchErrorMessage, 422, error));
      }

      throw error;
    }

    const signals = extractOpportunityFinderSignals(pages);
    const result = await buildAutomationOpportunityReport({
      normalizedUrl,
      signals,
    });

    return addSecurityHeaders(NextResponse.json(result));
  } catch (error) {
    if (isUpstreamFormattingError(error)) {
      return addSecurityHeaders(createErrorResponse('Invalid upstream response format', 502, error));
    }

    return addSecurityHeaders(createErrorResponse(
      'Failed to scan automation opportunities',
      500,
      error
    ));
  }
}
