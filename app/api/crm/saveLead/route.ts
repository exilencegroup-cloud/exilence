import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../lib/database';
import { calculateLeadScore } from '../../../lib/leadScoring';
import { notifyLeadCreated, sendHighValueLeadAlert } from '../../../lib/discordBotService';
import { sendEmail } from '../../../lib/brevoService';
import { LeadCreateSchema } from '../../../lib/validation';
import { addSecurityHeaders, checkRateLimit, validateInput } from '../../../lib/security';
import { AGENT_NAMES, runManagerAgentStep } from '../../../lib/agentOrchestrator';
import { appBaseUrl, buildBrandedEmail, escapeHtml } from '../../../lib/brandSystem';
import { routeInboundLead } from '../../../lib/inboundLeadRouting';
import { isCoreOutboundOnlyMode } from '../../../lib/salesAutomationMode';

const DEV_TURNSTILE_SECRET_KEY = '1x0000000000000000000000000000000AA';
const INQUIRY_NOTIFICATION_RECIPIENT = 'exilencegroup@gmail.com';

async function verifyTurnstileToken(token?: string, ip?: string | null) {
  const secret =
    process.env.TURNSTILE_SECRET_KEY ||
    process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ||
    (process.env.NODE_ENV !== 'production' ? DEV_TURNSTILE_SECRET_KEY : undefined);
  if (!secret) return true;
  if (!token) return false;

  const formData = new FormData();
  formData.append('secret', secret);
  formData.append('response', token);
  if (ip) formData.append('remoteip', ip);

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) return false;
  const result = await response.json();
  return Boolean(result.success);
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
    const rateLimitResult = await checkRateLimit(`lead_capture:${ip}`);
    if (!rateLimitResult.success) {
      return addSecurityHeaders(
        NextResponse.json({ error: 'Rate limit exceeded. Please try again later.' }, { status: 429 })
      );
    }

    const body = await request.json();
    const LeadCaptureSchema = LeadCreateSchema.extend({
      website: z.string().max(200).optional(),
      timeline: z.string().max(100).optional(),
      turnstileToken: z.string().max(4000).optional(),
    });

    const { data: validatedData, error: validationError } = await validateInput(LeadCaptureSchema, body);
    if (validationError) {
      return addSecurityHeaders(validationError);
    }

    const {
      name,
      email,
      phone_number,
      company,
      industry,
      country,
      revenue,
      intentScore,
      messages,
      strategy,
      mainProblem,
      main_problem,
      product_name,
      product_type,
      website,
      timeline,
      turnstileToken,
      source = 'chatbot'
    } = validatedData as any;
    const isSyntheticLeadTest = source === 'synthetic_customer_test' || source === 'inbound_readiness_test';
    const inboundAgentsPaused = isCoreOutboundOnlyMode();

    if (source === 'contact_form') {
      const isHuman = await verifyTurnstileToken(
        turnstileToken,
        ip
      );

      if (!isHuman) {
        return addSecurityHeaders(NextResponse.json(
          { error: 'Security verification failed' },
          { status: 400 }
        ));
      }
    }

    // Calculate lead score using backend logic
    const calculatedScore = calculateLeadScore({
      revenue,
      industry,
      company,
      conversation: messages,
    });

    // Check if lead already exists
    const existingLead = await db.leads.getByEmail(email);

    let lead;
    let emailSent = false;
    if (existingLead) {
      // Update existing lead
      lead = await db.leads.update(existingLead.id, {
        name,
        phone_number,
        company,
        industry,
        country,
        revenue,
        score: calculatedScore,
        conversation: messages || existingLead.conversation,
        strategy: strategy || existingLead.strategy,
        main_problem: mainProblem || main_problem || existingLead.main_problem,
        product_name: product_name || existingLead.product_name,
        product_type: product_type || existingLead.product_type,
        website: website || existingLead.website,
        timeline: timeline || existingLead.timeline,
        status: existingLead.status === 'new' ? 'nurturing' : existingLead.status,
      });
    } else {
      // Save new lead
      lead = await db.leads.create({
        name,
        email,
        phone_number,
        company,
        industry,
        country,
        revenue,
        score: calculatedScore,
        status: 'new',
        source,
        conversation: messages || [],
        strategy: strategy || undefined,
        main_problem: mainProblem || main_problem || undefined,
        product_name: product_name || undefined,
        product_type: product_type || undefined,
        website: website || undefined,
        timeline: timeline || undefined,
        current_email_step: 0,
      });

      // Log lead created activity
      await db.activityLog.logLeadEvent(lead.id, 'lead_created', {
        name,
        email,
        company,
        industry,
        score: calculatedScore,
      });

      if (!isSyntheticLeadTest) {
        // Send Discord notification
        notifyLeadCreated(lead.id).catch(err => {
          console.error('Failed to send Discord notification:', err);
        });

        // Send high-value lead alert if score is 8+
        if ((lead.score ?? calculatedScore) >= 8) {
          await sendHighValueLeadAlert(lead.id);
          await sendHighValueLeadEmailNotification(lead).catch(err => {
            console.error('Failed to send high-value lead email:', err);
          });
        }
      }
    }

    if (!lead) {
      return addSecurityHeaders(NextResponse.json(
        { error: 'Failed to save lead' },
        { status: 500 }
      ));
    }

    // Log conversation messages if provided
    if (messages && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'user') {
        await db.activityLog.logLeadEvent(lead.id, 'conversation_updated', {
          message_count: messages.length,
          last_message: lastMessage.content.substring(0, 200),
        });
      }
    }

    if (!isSyntheticLeadTest) {
      try {
        const notificationResult = await sendLeadNotificationEmail(lead, source, Boolean(existingLead));
        emailSent = Boolean(notificationResult?.success);
        if (!emailSent) {
          console.error('Lead notification email failed:', notificationResult?.error || 'Unknown email error');
        }
      } catch (err) {
        console.error('Failed to send lead notification email:', err);
      }
    }

    let routingResult: Awaited<ReturnType<typeof routeInboundLead>> | null = null;
    if (!isSyntheticLeadTest && !inboundAgentsPaused) {
      try {
        routingResult = await routeInboundLead(lead, {
          source,
        });
        lead = routingResult.lead || lead;
      } catch (err) {
        console.error('Failed to route inbound lead:', err);
      }
    }

    const shouldRunInboundChatAgent = !inboundAgentsPaused && await shouldRunInboundChatManagerAgent(
      lead.id,
      Boolean(routingResult?.agentTask)
    );
    if (shouldRunInboundChatAgent) {
      runManagerAgentStep({
        agentName: AGENT_NAMES.inboundChat,
        entityType: 'lead',
        entityId: lead.id,
        leadId: lead.id,
        input: {
          source,
          synthetic_test: isSyntheticLeadTest,
          messageCount: messages?.length || 0,
        },
        output: {
          name: lead.name,
          email: lead.email,
          company: lead.company,
          industry: lead.industry,
          score: lead.score ?? calculatedScore,
          main_problem: lead.main_problem,
          revenue: lead.revenue,
          timeline: lead.timeline,
        },
        confidence: Math.min(0.95, Math.max(0.7, ((lead.score ?? calculatedScore) || 1) / 10)),
      }).catch((err: Error) => {
        console.error('Failed to run manager agent for inbound chat:', err);
      });
    }

    // Trigger email sequence for new leads
    if (!inboundAgentsPaused && !existingLead && !isSyntheticLeadTest && (lead.score ?? calculatedScore) >= 1) {
      // Send welcome email using Brevo service
      const { sendEmailSequence } = await import('../../../lib/brevoService');
      sendEmailSequence(lead.id, lead, 'welcome').catch(err => {
        console.error('Failed to trigger email sequence:', err);
      });
    }

    return addSecurityHeaders(NextResponse.json({
      success: true,
      leadId: lead.id,
      status: lead.status,
      score: lead.score ?? calculatedScore,
      journeyStage: routingResult?.decision.journeyStage || lead.journey_stage,
      nextAction: routingResult?.decision.nextAction || lead.next_action,
      emailSent,
      routing: routingResult ? {
        segment: routingResult.decision.segment,
        clearRequirements: routingResult.decision.clearRequirements,
        confidence: routingResult.decision.confidence,
        followUpTaskId: routingResult.followUpTask?.id,
        agentTaskId: routingResult.agentTask?.id,
      } : inboundAgentsPaused ? {
        skipped: true,
        reason: 'core_outbound_mode',
      } : undefined,
    }));
  } catch (error) {
    console.error('Save lead error:', error);
    return addSecurityHeaders(NextResponse.json(
      { error: 'Failed to save lead', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    ));
  }
}

async function shouldRunInboundChatManagerAgent(leadId: string, routedToInboundSales: boolean) {
  if (routedToInboundSales) return false;

  const existingOpenTasks = await db.agentTasks.list({
    leadId,
    agentName: AGENT_NAMES.inboundChat,
    entityType: 'lead',
    limit: 20,
  });

  return !existingOpenTasks.some((task) =>
    ['pending', 'running', 'needs_review', 'approval_required', 'completed'].includes(task.status)
  );
}

function leadDetailPanel(lead: any, source?: string) {
  const adminUrl = `${appBaseUrl().replace(/\/$/, '')}/admin/leads/${encodeURIComponent(lead.id)}`;
  const lastMessage = lead.conversation?.[lead.conversation.length - 1]?.content || 'No message';

  return {
    adminUrl,
    lastMessage,
    html: `
      <div class="panel">
        <p><strong>Name:</strong> ${escapeHtml(lead.name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(lead.email)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(lead.phone_number || 'Not provided')}</p>
        <p><strong>Company:</strong> ${escapeHtml(lead.company || 'Not provided')}</p>
        <p><strong>Industry:</strong> ${escapeHtml(lead.industry || 'Not provided')}</p>
        <p><strong>Website:</strong> ${escapeHtml(lead.website || 'Not provided')}</p>
        <p><strong>Project Type:</strong> ${escapeHtml(lead.product_type || 'Not specified')}</p>
        <p><strong>Budget:</strong> ${escapeHtml(lead.revenue || 'Not specified')}</p>
        <p><strong>Timeline:</strong> ${escapeHtml(lead.timeline || 'Not specified')}</p>
        ${source ? `<p><strong>Source:</strong> ${escapeHtml(source)}</p>` : ''}
        <p><strong>Lead Score:</strong> ${escapeHtml(lead.score || 0)}/10</p>
      </div>
      <div class="panel">
        <p><strong>Latest message:</strong></p>
        <p>${escapeHtml(lastMessage)}</p>
      </div>
    `,
  };
}

// Helper function to send lead notification email
async function sendLeadNotificationEmail(lead: any, source: string, isUpdate = false) {
  const details = leadDetailPanel(lead, source);
  const email = buildBrandedEmail({
    subject: `${isUpdate ? 'Updated lead' : 'New lead'} - ${lead.name} from ${lead.company || 'Unknown Company'}`,
    title: isUpdate ? 'Updated Lead Inquiry' : 'New Lead Inquiry',
    preheader: `Lead score ${lead.score || 0}/10 from ${source}.`,
    eyebrow: 'Inbound lead alert',
    bodyHtml: `
      <p>${isUpdate ? 'An existing lead submitted a new inquiry and the CRM record was updated.' : 'A new inbound lead was captured and saved to the CRM.'}</p>
      ${details.html}
    `,
    cta: {
      label: 'View Lead In Admin',
      url: details.adminUrl,
    },
    footerNote: 'Internal Exilence sales operations notification.',
  });

  return sendEmail({
    to: INQUIRY_NOTIFICATION_RECIPIENT,
    from: 'exilencegroup@gmail.com',
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: lead.email || 'exilencegroup@gmail.com'
  });
}

// Helper function to send high-value lead email alert
async function sendHighValueLeadEmailNotification(lead: any) {
  const details = leadDetailPanel(lead);
  const email = buildBrandedEmail({
    subject: `High value lead - ${lead.name} (${lead.score || 0}/10)`,
    title: 'High Value Lead Alert',
    preheader: `Prioritize ${lead.name}; this lead scored ${lead.score || 0}/10.`,
    eyebrow: 'Priority inbound lead',
    bodyHtml: `
      <p>This lead has a high intent score and should be prioritized for review.</p>
      ${details.html}
      <div class="panel">
        <p><strong>Recommended action:</strong> Review the conversation, confirm qualification quality, and move to meeting scheduling quickly.</p>
      </div>
    `,
    cta: {
      label: 'Review Lead',
      url: details.adminUrl,
    },
    footerNote: 'Internal Exilence sales operations notification.',
  });

  await sendEmail({
    to: INQUIRY_NOTIFICATION_RECIPIENT,
    from: 'exilencegroup@gmail.com',
    subject: email.subject,
    html: email.html,
    text: email.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}
