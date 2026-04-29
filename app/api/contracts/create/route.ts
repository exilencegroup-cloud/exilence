import { NextRequest, NextResponse } from 'next/server';
import { createContract, sendForSigning } from '../../../lib/contractService';
import { requireAuth, checkRateLimit, validateInput, addSecurityHeaders, createErrorResponse, verifyOwnership } from '../../../lib/security';
import { ContractCreateSchema } from '../../../lib/validation';
import { db } from '../../../lib/database';

export async function POST(request: NextRequest) {
  try {
    // 1. Check rate limit
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? request.headers.get('x-real-ip') ?? 'unknown';
    const rateLimitResult = await checkRateLimit(`contract_create:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(NextResponse.json({ 
        error: 'Rate limit exceeded. Please try again later.' 
      }, { status: 429, headers: { 'Retry-After': '60' } }));
    }

    // 2. Require authentication
    const { user, error: authError } = await requireAuth(request);
    if (authError) {
      return addSecurityHeaders(authError);
    }

    // 3. Validate input
    const body = await request.json();
    const { data: validatedData, error: validationError } = await validateInput(ContractCreateSchema, body);
    if (validationError) {
      return addSecurityHeaders(validationError);
    }
    
    const { leadId, quoteId, templateId } = validatedData as any;

    // 4. Verify lead ownership (prevent IDOR)
    const lead = await db.leads.getById(leadId);
    if (!lead) {
      return addSecurityHeaders(createErrorResponse('Lead not found', 404));
    }
    
    const isLeadOwner = await verifyOwnership(user.id, 'lead', leadId);
    const isAdmin = user.app_metadata?.role === 'admin';
    if (!isLeadOwner && !isAdmin) {
      return addSecurityHeaders(createErrorResponse('Access denied to this lead', 403));
    }

    // 5. Verify quote ownership if provided
    if (quoteId) {
      const quote = await db.quotes.getById?.(quoteId);
      if (!quote) {
        return addSecurityHeaders(createErrorResponse('Quote not found', 404));
      }
      if (quote.lead_id !== leadId) {
        return addSecurityHeaders(createErrorResponse('Quote does not belong to this lead', 403));
      }
      
      const isQuoteOwner = await verifyOwnership(user.id, 'quote', quoteId);
      if (!isQuoteOwner && !isAdmin) {
        return addSecurityHeaders(createErrorResponse('Access denied to this quote', 403));
      }
    }

    // 6. Create contract
    const contract = await createContract(leadId, quoteId);
    if (!contract) {
      return addSecurityHeaders(createErrorResponse('Failed to create contract', 500));
    }

    // 7. Send for signing
    const signingResult = await sendForSigning(contract.id);
    if (!signingResult.success) {
      return addSecurityHeaders(createErrorResponse(signingResult.error || 'Failed to send for signing', 500));
    }

    // 8. Log creation
    console.info(`Contract created`, { 
      contractId: contract.id, 
      leadId, 
      quoteId, 
      createdBy: user.id,
      ip 
    });

    // 9. Return success response with security headers
    const response = NextResponse.json({ 
      success: true, 
      contract,
      signingUrl: signingResult.signingUrl,
      rateLimit: {
        remaining: rateLimitResult.remaining,
        reset: rateLimitResult.reset,
      }
    });

    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Create contract error:', error);
    return addSecurityHeaders(createErrorResponse('Failed to create contract', 500, error));
  }
}
