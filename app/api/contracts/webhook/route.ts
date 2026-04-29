import { NextRequest, NextResponse } from 'next/server';
import { handleContractSigned, handleContractDeclined } from '../../../lib/contractService';
import { verifyWebhookSignature, addSecurityHeaders, createErrorResponse, checkRateLimit, validateInput } from '../../../lib/security';
import { ContractWebhookSchema } from '../../../lib/validation';

export async function POST(request: NextRequest) {
  try {
    // 1. Check rate limit (webhooks can be frequent, but we still limit)
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? request.headers.get('x-real-ip') ?? 'unknown';
    const rateLimitResult = await checkRateLimit(`webhook:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(NextResponse.json({ 
        error: 'Rate limit exceeded' 
      }, { status: 429 }));
    }

    // 2. Get raw body for signature verification
    const rawBody = await request.text();
    const signature = request.headers.get('x-webhook-signature') || request.headers.get('X-Docusign-Signature-1');
    
    // 3. Verify webhook signature (prevent fake webhooks)
    if (!signature) {
      return addSecurityHeaders(createErrorResponse('Missing webhook signature', 401));
    }
    
    const webhookSecret = process.env.WEBHOOK_SECRET || process.env.DOCUSIGN_WEBHOOK_SECRET;
    if (!webhookSecret) {
      console.error('Webhook secret not configured');
      return addSecurityHeaders(createErrorResponse('Webhook verification not configured', 500));
    }
    
    const isValidSignature = verifyWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValidSignature) {
      console.error('Invalid webhook signature', { ip, signature: signature.substring(0, 20) + '...' });
      return addSecurityHeaders(createErrorResponse('Invalid webhook signature', 401));
    }

    // 4. Validate input
    let body;
    try {
      body = JSON.parse(rawBody);
    } catch {
      return addSecurityHeaders(createErrorResponse('Invalid JSON body', 400));
    }
    
    const { data: validatedData, error: validationError } = await validateInput(ContractWebhookSchema, body);
    if (validationError) {
      return addSecurityHeaders(validationError);
    }
    
    const { event, contractId, envelopeId, reason } = validatedData as any;

    // 5. Process webhook event
    let success = false;
    const timestamp = new Date().toISOString();

    switch (event) {
      case 'signed':
        success = await handleContractSigned(contractId, envelopeId);
        console.info(`Contract ${contractId} signed via webhook`, { envelopeId, timestamp, ip });
        break;
      case 'declined':
        success = await handleContractDeclined(contractId, reason);
        console.info(`Contract ${contractId} declined via webhook`, { reason, timestamp, ip });
        break;
      case 'viewed':
        // Update contract viewed status
        const { db } = await import('../../../lib/database');
        await db.contracts.update(contractId, { status: 'viewed', updated_at: timestamp });
        success = true;
        console.info(`Contract ${contractId} viewed via webhook`, { timestamp, ip });
        break;
      default:
        return addSecurityHeaders(createErrorResponse('Unknown event type', 400));
    }

    // 6. Return secure response
    if (success) {
      const response = NextResponse.json({ 
        success: true, 
        processed_at: timestamp,
        event: event 
      });
      return addSecurityHeaders(response);
    } else {
      return addSecurityHeaders(createErrorResponse('Failed to process webhook event', 500));
    }
  } catch (error) {
    console.error('Contract webhook error:', error);
    return addSecurityHeaders(createErrorResponse('Webhook processing failed', 500, error));
  }
}
