import { notifyContractSigned } from './discordBotService';
import { sendEmail } from './emailService';

// Create contract from quote
export async function createContract(leadId: string, quoteId?: string): Promise<any | null> {
  try {
    // Database functionality removed - return mock contract
    const contract = {
      id: 'mock-' + Date.now(),
      lead_id: leadId,
      quote_id: quoteId || null,
      status: 'draft',
      created_at: new Date().toISOString(),
    };
    
    return contract;

    // Generate contract document (simplified - in production, use PDF generation)
    const contractTitle = quote 
      ? `Service Agreement - ${quote.title}`
      : `Service Agreement - ${lead.company || lead.name}`;

    // Database functionality removed - return mock contract
    const contract = {
      id: 'mock-' + Date.now(),
      lead_id: leadId,
      quote_id: quoteId,
      status: 'draft',
      created_at: new Date().toISOString(),
    };

    return contract;
  } catch (error) {
    console.error('Create contract error:', error);
    return null;
  }
}

// Send contract for signing (DocuSign/HelloSign integration)
export async function sendForSigning(contractId: string): Promise<{ success: boolean; signingUrl?: string; error?: string }> {
  try {
    // Database functionality removed - return mock response
    const signingUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/contracts/${contractId}/sign`;

    console.log('Contract signing disabled for contract:', contractId);

    return {
      success: true,
      signingUrl: signingUrl,
    };
  } catch (error) {
    console.error('Send for signing error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Handle contract signed webhook
export async function handleContractSigned(contractId: string, envelopeId?: string): Promise<boolean> {
  try {
    console.log('Contract signing webhook disabled for contract:', contractId);
    return true;
  } catch (error) {
    console.error('Contract signing error:', error);
    return false;
  }
}

// Handle contract declined
export async function handleContractDeclined(contractId: string, reason?: string): Promise<boolean> {
  try {
    console.log('Contract declined webhook disabled for contract:', contractId);
    return true;
  } catch (error) {
    console.error('Contract declined error:', error);
    return false;
  }
}

// Generate contract PDF (placeholder - implement with PDF library)
export async function generateContractPDF(contractId: string): Promise<string | null> {
  try {
    console.log('PDF generation disabled for contract:', contractId);
    // Database functionality removed - PDF generation disabled
    console.log('PDF generation disabled for contract:', contractId);

    return pdfUrl;
  } catch (error) {
    console.error('Generate contract PDF error:', error);
    return null;
  }
}
