import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { z, ZodSchema } from 'zod';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Rate limiting setup (fallback to memory if Redis not configured)
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'),
  analytics: true,
});

// In-memory fallback for rate limiting
const memoryLimits = new Map<string, { count: number; resetTime: number }>();

export async function checkRateLimit(identifier: string): Promise<{ success: boolean; limit: number; remaining: number; reset: number }> {
  try {
    // Try Redis first
    const result = await ratelimit.limit(identifier);
    return result;
  } catch {
    // Fallback to memory-based rate limiting
    const now = Date.now();
    const windowStart = now - 60000; // 1 minute window
    
    const existing = memoryLimits.get(identifier);
    if (!existing || existing.resetTime < windowStart) {
      memoryLimits.set(identifier, { count: 1, resetTime: now + 60000 });
      return { success: true, limit: 10, remaining: 9, reset: now + 60000 };
    }
    
    if (existing.count >= 10) {
      return { success: false, limit: 10, remaining: 0, reset: existing.resetTime };
    }
    
    existing.count++;
    return { success: true, limit: 10, remaining: 10 - existing.count, reset: existing.resetTime };
  }
}

// Authentication middleware
export async function requireAuth(request: NextRequest): Promise<{ user: any; error?: NextResponse }> {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get: (name) => cookieStore.get(name)?.value,
          set: () => {},
          remove: () => {},
        },
      }
    );
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error || !session) {
      return { user: null, error: NextResponse.json({ error: 'Unauthorized - Authentication required' }, { status: 401 }) };
    }
    
    return { user: session.user };
  } catch {
    return { user: null, error: NextResponse.json({ error: 'Authentication error' }, { status: 401 }) };
  }
}

// Admin authorization middleware
export async function requireAdmin(request: NextRequest): Promise<{ user: any; error?: NextResponse }> {
  const { user, error } = await requireAuth(request);
  if (error) return { user: null, error };
  
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get: (name) => cookieStore.get(name)?.value,
          set: () => {},
          remove: () => {},
        },
      }
    );
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();
    
    if (profile?.role !== 'admin') {
      return { user: null, error: NextResponse.json({ error: 'Forbidden - Admin access required' }, { status: 403 }) };
    }
    
    return { user };
  } catch {
    return { user: null, error: NextResponse.json({ error: 'Authorization error' }, { status: 403 }) };
  }
}

// Input validation helper
export async function validateInput<T>(schema: ZodSchema<T>, data: unknown): Promise<{ data?: T; error?: NextResponse }> {
  const result = schema.safeParse(data);
  
  if (!result.success) {
    const errorMessages = result.error.issues.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', ');
    return { error: NextResponse.json({ error: 'Validation failed', details: errorMessages }, { status: 400 }) };
  }
  
  return { data: result.data };
}

// Webhook signature verification
export function verifyWebhookSignature(payload: string, signature: string, secret: string): boolean {
  try {
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    return signature === expectedSignature;
  } catch {
    return false;
  }
}

// Security headers middleware
export function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  
  // Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self' https://*.supabase.co",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  response.headers.set('Content-Security-Policy', csp);
  
  return response;
}

// Generic error response (doesn't leak internal details)
export function createErrorResponse(message: string = 'An unexpected error occurred', status: number = 500, logDetails?: any): NextResponse {
  if (logDetails) {
    console.error('API Error:', logDetails);
  }
  return NextResponse.json({ error: message }, { status });
}

// Ownership verification helper
export async function verifyOwnership(
  userId: string, 
  resourceType: 'lead' | 'meeting' | 'quote' | 'contract', 
  resourceId: string
): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get: (name) => cookieStore.get(name)?.value,
          set: () => {},
          remove: () => {},
        },
      }
    );
    
    const { data, error } = await supabase
      .from(resourceType === 'lead' ? 'leads' : 
           resourceType === 'meeting' ? 'meetings' :
           resourceType === 'quote' ? 'quotes' : 'contracts')
      .select('owner_id, created_by')
      .eq('id', resourceId)
      .single();
    
    if (error || !data) return false;
    
    return data.owner_id === userId || data.created_by === userId;
  } catch {
    return false;
  }
}

// Sanitize user input for safe display
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

// API key extraction and validation
export function extractApiKey(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }
  return request.headers.get('x-api-key');
}

export function validateApiKey(apiKey: string): boolean {
  // Compare against environment variable
  const validKey = process.env.INTERNAL_API_KEY;
  if (!validKey) return false;
  
  // Use timing-safe comparison
  try {
    const crypto = require('crypto');
    const keyBuffer = Buffer.from(apiKey);
    const validBuffer = Buffer.from(validKey);
    return keyBuffer.length === validBuffer.length && 
           crypto.timingSafeEqual(keyBuffer, validBuffer);
  } catch {
    return false;
  }
}
