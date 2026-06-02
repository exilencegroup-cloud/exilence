import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { db } from '@/app/lib/database';
import { notifyLeadCreated } from '@/app/lib/discordBotService';
import { handleMeetingBookedAutomation, scheduleLeadCaptureFollowUp } from '@/app/lib/salesFunnelAutomation';
import { buildMeetingPrepPacket } from '@/app/lib/meetingAIAgent';
import { AGENT_NAMES, runManagerAgentStep } from '@/app/lib/agentOrchestrator';

// Calendly webhook signature verification
function verifyCalendlySignature(payload: string, signature: string, secret: string): boolean {
  if (!secret) return process.env.NODE_ENV !== 'production';
  if (!signature) return false;

  const parts = Object.fromEntries(
    signature.split(',').map((part) => {
      const [key, ...rest] = part.trim().split('=');
      return [key, rest.join('=')];
    })
  );

  const timestamp = parts.t;
  const signedSignature = parts.v1;
  const candidates: string[] = [];

  if (timestamp && signedSignature) {
    const timestampSeconds = Number(timestamp);
    const nowSeconds = Math.floor(Date.now() / 1000);
    if (!Number.isFinite(timestampSeconds) || Math.abs(nowSeconds - timestampSeconds) > 300) {
      return false;
    }

    candidates.push(
      crypto.createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex'),
      crypto.createHmac('sha256', secret).update(payload).digest('hex')
    );

    return candidates.some((candidate) => timingSafeEqual(candidate, signedSignature));
  }

  const payloadDigest = crypto.createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeEqual(payloadDigest, signature);
}

function timingSafeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export async function POST(request: NextRequest) {
  try {
    const payload = await request.text();
    const signature = request.headers.get('calendly-webhook-signature') || '';
    const secret = process.env.CALENDLY_WEBHOOK_SECRET || '';
    
    // Verify webhook signature
    if (!verifyCalendlySignature(payload, signature, secret)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
    }
    
    const data = JSON.parse(payload);
    const eventType = data.event;
    
    // Handle invitee_created event (new booking)
    if (eventType === 'invitee.created') {
      const invitee = data.payload.invitee;
      const eventInfo = data.payload.event;
      
      const email = invitee.email;
      const name = invitee.name;
      const phone = invitee.text_reminder_number || '';
      const questionsAndAnswers = invitee.questions_and_answers || [];
      
      // Extract additional info from custom questions
      let company = '';
      let industry = '';
      let notes = '';
      let website = '';
      let projectType = '';
      let budget = '';
      let timeline = '';
      
      questionsAndAnswers.forEach((qa: any) => {
        const question = qa.question.toLowerCase();
        const answer = qa.answer;
        
        if (question.includes('company')) company = answer;
        if (question.includes('industry')) industry = answer;
        if (question.includes('tell us') || question.includes('about')) notes = answer;
        if (question.includes('website')) website = answer;
        if (question.includes('project') || question.includes('looking to build')) projectType = answer;
        if (question.includes('budget')) budget = answer;
        if (question.includes('timeline')) timeline = answer;
      });
      
      // Check if lead already exists
      const existingLead = await db.leads.getByEmail(email);
      
      let lead;
      if (existingLead) {
        // Update existing lead with meeting info and additional fields
        lead = await db.leads.update(existingLead.id, {
          name: name || existingLead.name,
          phone: phone || existingLead.phone,
          company: company || existingLead.company,
          industry: industry || existingLead.industry,
          website: website || existingLead.website,
          timeline: timeline || existingLead.timeline,
          revenue: budget || existingLead.revenue,
          status: 'meeting_booked',
          main_problem: notes || existingLead.main_problem,
          product_type: projectType || existingLead.product_type,
        });
        
        // Log activity
        if (lead) {
          await db.activityLog.logLeadEvent(lead.id, 'meeting_booked', {
            event_type: 'strategy_call',
            scheduled_at: eventInfo.start_time,
            calendly_event_uri: eventInfo.uri,
            invitee_uri: invitee.uri
          });
        }
      } else {
        // Create new lead from Calendly booking
        lead = await db.leads.create({
          name: name || email.split('@')[0],
          email: email,
          phone: phone,
          company: company,
          industry: industry,
          status: 'meeting_booked',
          score: 8, // High score since they booked directly
          source: 'calendly_direct',
          revenue: budget,
          website,
          timeline,
          conversation: [{
            role: 'system',
            content: `Lead booked via Calendly directly. Event: ${eventInfo.name}. Time: ${eventInfo.start_time}. Notes: ${notes}. Website: ${website}. Project Type: ${projectType}. Timeline: ${timeline}`,
            timestamp: new Date().toISOString()
          }],
          main_problem: notes || undefined,
          product_type: projectType || undefined,
          current_email_step: 0,
        });
        
        // Log lead created
        await db.activityLog.logLeadEvent(lead.id, 'lead_created', {
          name: lead.name,
          email: lead.email,
          company: lead.company,
          score: lead.score,
          source: 'calendly_direct'
        });
        
        // Send Discord notification
        notifyLeadCreated(lead.id).catch(err => {
          console.error('Failed to send Discord notification:', err);
        });
      }
      
      // Create meeting record
      // Calculate duration from start and end time if available
      let duration = 30; // Default 30 min
      if (eventInfo.start_time && eventInfo.end_time) {
        const start = new Date(eventInfo.start_time);
        const end = new Date(eventInfo.end_time);
        duration = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
      }
      
      if (!lead) {
        return NextResponse.json(
          { error: 'Failed to create or update lead' },
          { status: 500 }
        );
      }

      // Create meeting record
      const meeting = await db.meetings.create({
        lead_id: lead.id,
        type: 'strategy_call',
        scheduled_at: eventInfo.start_time,
        duration: duration,
        status: 'scheduled',
        meeting_link: invitee.location?.join_url || '',
      });

      const prepPacket = buildMeetingPrepPacket(lead, meeting);
      await db.meetings.update(meeting.id, {
        ai_agent_status: 'prep_ready',
        ai_prep_packet: prepPacket,
        ai_agent_summary: prepPacket.brief,
      });

      await db.activityLog.logLeadEvent(lead.id, 'meeting_ai_prep_ready', {
        meeting_id: meeting.id,
        risk_flags: prepPacket.riskFlags,
        discovery_questions_count: prepPacket.discoveryQuestions.length,
      });

      await runManagerAgentStep({
        agentName: AGENT_NAMES.meetingPrep,
        entityType: 'meeting',
        entityId: meeting.id,
        leadId: lead.id,
        input: {
          scheduledAt: meeting.scheduled_at,
          meetingType: meeting.type,
        },
        output: prepPacket,
        confidence: prepPacket.riskFlags.length ? 0.78 : 0.92,
      });

      await handleMeetingBookedAutomation(lead);
      
      return NextResponse.json({ 
        success: true, 
        leadId: lead.id,
        meetingId: meeting.id,
        action: existingLead ? 'updated' : 'created'
      });
    }
    
    // Handle invitee_canceled event
    if (eventType === 'invitee.canceled') {
      const invitee = data.payload.invitee;
      const email = invitee.email;
      
      // Find lead and update status
      const existingLead = await db.leads.getByEmail(email);
      if (existingLead) {
        const lead = await db.leads.update(existingLead.id, {
          status: 'nurturing' // Back to nurturing if meeting canceled
        });
        
        await db.activityLog.logLeadEvent(existingLead.id, 'meeting_cancelled', {
          cancel_reason: invitee.cancel_reason || 'No reason provided',
          reschedule_url: invitee.reschedule_url
        });

        if (lead) {
          await scheduleLeadCaptureFollowUp(lead);
        }
      }
      
      return NextResponse.json({ success: true, action: 'meeting_cancelled' });
    }
    
    // Handle other events
    return NextResponse.json({ success: true, message: 'Event processed' });
    
  } catch (error) {
    console.error('Calendly webhook error:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Handle GET for webhook verification (Calendly sometimes requires this)
export async function GET(request: NextRequest) {
  return NextResponse.json({ status: 'Calendly webhook endpoint active' });
}
