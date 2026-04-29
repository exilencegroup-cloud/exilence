import { db, Contract, Quote } from './database';
import { notifyContractSigned } from './discordBotService';
import { sendEmail } from './emailService';

// Create contract from quote
export async function createContract(leadId: string, quoteId?: string): Promise<Contract | null> {
  try {
    const lead = await db.leads.getById(leadId);
    if (!lead) return null;

    let quote: Quote | null = null;
    if (quoteId) {
      quote = await db.quotes.getById?.(quoteId);
    }

    // Generate contract document (simplified - in production, use PDF generation)
    const contractTitle = quote 
      ? `Service Agreement - ${quote.title}`
      : `Service Agreement - ${lead.company || lead.name}`;

    const contract = await db.contracts.create({
      lead_id: leadId,
      quote_id: quoteId,
      status: 'draft',
    });

    // Log activity
    await db.activityLog.logLeadEvent(leadId, 'contract_created', {
      contract_id: contract.id,
      quote_id: quoteId,
    });

    return contract;
  } catch (error) {
    console.error('Create contract error:', error);
    return null;
  }
}

// Send contract for signing (DocuSign/HelloSign integration)
export async function sendForSigning(contractId: string): Promise<{ success: boolean; signingUrl?: string; error?: string }> {
  try {
    const contract = await db.contracts.getById?.(contractId);
    if (!contract) {
      return { success: false, error: 'Contract not found' };
    }

    const lead = await db.leads.getById(contract.lead_id);
    if (!lead) {
      return { success: false, error: 'Lead not found' };
    }

    // In production, integrate with DocuSign or HelloSign
    // For now, generate a placeholder signing URL
    const signingUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/contracts/${contractId}/sign`;

    // Update contract with signing URL
    await db.contracts.update(contractId, {
      status: 'pending',
      signing_url: signingUrl,
    });

    // Update lead status
    await db.leads.updateStatus(contract.lead_id, 'contract_sent');

    // Log activity
    await db.activityLog.logLeadEvent(contract.lead_id, 'contract_sent', {
      contract_id: contractId,
      signing_url: signingUrl,
    });

    // Send email to lead with signing link
    try {
      await sendEmail({
        to: lead.email,
        subject: `Please Sign Your Service Agreement - ${lead.company || lead.name}`,
        body: `
Hi ${lead.name},

Thank you for choosing Exilence for your AI implementation project.

Please review and sign the service agreement here: ${signingUrl}

If you have any questions about the contract, please don't hesitate to reach out.

Best regards,
Exile
Exilence Group
exilencegroup@gmail.com
        `,
      });

      await db.activityLog.logLeadEvent(contract.lead_id, 'contract_email_sent', {
        contract_id: contractId,
      });
    } catch (emailError) {
      console.error('Failed to send contract email:', emailError);
    }

    return { success: true, signingUrl };
  } catch (error) {
    console.error('Send for signing error:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

// Handle contract signed webhook
export async function handleContractSigned(contractId: string, envelopeId?: string): Promise<boolean> {
  try {
    const contract = await db.contracts.getById?.(contractId);
    if (!contract) return false;

    // Update contract status
    await db.contracts.update(contractId, {
      status: 'signed',
      signed_at: new Date().toISOString(),
      envelope_id: envelopeId || undefined,
    });

    // Update lead status to customer
    await db.leads.updateStatus(contract.lead_id, 'customer');

    // Log activity
    await db.activityLog.logLeadEvent(contract.lead_id, 'contract_signed', {
      contract_id: contractId,
      envelope_id: envelopeId || undefined,
    });

    // Send Discord notification
    const lead = await db.leads.getById(contract.lead_id);
    if (lead) {
      const quote = contract.quote_id ? await db.quotes.getById?.(contract.quote_id) : null;
      notifyContractSigned(contract.lead_id, {
        total: quote?.total,
      }).catch(err => {
        console.error('Failed to send Discord notification:', err);
      });
    }

    // Send confirmation email
    if (lead) {
      try {
        await sendEmail({
          to: lead.email,
          subject: `Contract Signed - Welcome to Exilence!`,
          body: `
Hi ${lead.name},

Great news! Your contract has been signed successfully.

We're excited to work with ${lead.company || 'you'} on this AI implementation project.

Our team will be in touch shortly to kick off the project.

Welcome to Exilence!

Best regards,
Exile
Exilence Group
exilencegroup@gmail.com
          `,
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }
    }

    return true;
  } catch (error) {
    console.error('Handle contract signed error:', error);
    return false;
  }
}

// Handle contract declined
export async function handleContractDeclined(contractId: string, reason?: string): Promise<boolean> {
  try {
    const contract = await db.contracts.getById?.(contractId);
    if (!contract) return false;

    // Update contract status
    await db.contracts.update(contractId, {
      status: 'declined',
    });

    // Update lead status
    await db.leads.updateStatus(contract.lead_id, 'lost');

    // Log activity
    await db.activityLog.logLeadEvent(contract.lead_id, 'contract_declined', {
      contract_id: contractId,
      reason,
    });

    return true;
  } catch (error) {
    console.error('Handle contract declined error:', error);
    return false;
  }
}

// Generate contract PDF (placeholder - implement with PDF library)
export async function generateContractPDF(contractId: string): Promise<string | null> {
  try {
    const contract = await db.contracts.getById?.(contractId);
    if (!contract) return null;

    const lead = await db.leads.getById(contract.lead_id);
    const quote = contract.quote_id ? await db.quotes.getById?.(contract.quote_id) : null;

    // In production, use jsPDF or similar to generate PDF
    // For now, return placeholder URL
    const pdfUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/contracts/${contractId}/pdf`;

    // Update contract with PDF URL
    await db.contracts.update(contractId, {
      pdf_url: pdfUrl,
    });

    return pdfUrl;
  } catch (error) {
    console.error('Generate contract PDF error:', error);
    return null;
  }
}
