/**
 * Resend Email Service - Professional Email Delivery
 * Replaces complex email providers with developer-friendly solution
 */

import { createHash } from 'crypto';
import { getTestRecipient, isTestMode } from './testEmailService';

interface EmailMessage {
  to: string | string[];
  from: string;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer | string;
    contentType: string;
  }>;
}

interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  cost?: number;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  variables?: string[];
  category: 'transactional' | 'marketing';
}

/**
 * Send email using Resend API
 */
export async function sendEmail(message: EmailMessage): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  
  if (!apiKey) {
    console.log('🔧 Using mock email sending for testing');
    return mockSendEmail(message);
  }

  try {
    const resendApiUrl = 'https://api.resend.com/emails';
    
    // In test mode, redirect all emails to test address
    const testTo = Array.isArray(message.to) ? message.to[0] : message.to;
    const finalRecipient = getTestRecipient(testTo);
    
    // Log test mode redirection
    if (isTestMode() && testTo !== finalRecipient) {
      console.log(`🧪 TEST MODE: Email redirected from ${testTo} to ${finalRecipient}`);
    }
    
    const payload: any = {
      from: message.from,
      to: [finalRecipient],
      subject: message.subject,
      html: message.html,
      text: message.text,
      reply_to: message.replyTo,
      attachments: message.attachments
    };

    // Remove undefined values
    Object.keys(payload).forEach(key => 
      payload[key] === undefined && delete payload[key]
    );

    console.log('📧 Sending email via Resend:', {
      to: message.to,
      subject: message.subject,
      from: message.from
    });

    const response = await fetch(resendApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Resend API error:', response.status, errorText);
      throw new Error(`Resend API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('✅ Email sent successfully:', result.id);
    
    return {
      success: true,
      messageId: result.id,
      cost: 0.0004 // Resend pricing
    };
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Mock email sending for testing
 */
function mockSendEmail(message: EmailMessage): EmailResult {
  const messageId = `mock_${createHash('md5').update(JSON.stringify(message)).digest('hex').substring(0, 8)}`;
  
  console.log('📧 [MOCK] Email sent:', {
    messageId,
    to: message.to,
    subject: message.subject,
    from: message.from,
    htmlLength: message.html?.length || 0,
    textLength: message.text?.length || 0
  });

  return {
    success: true,
    messageId,
    cost: 0.0004
  };
}

/**
 * Send welcome email sequence
 */
export async function sendWelcomeEmail(lead: any): Promise<EmailResult> {
  const template = getWelcomeEmailTemplate(lead);
  
  return sendEmail({
    to: lead.email,
    from: 'noreply@exilence.tech',
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}

/**
 * Send qualification email
 */
export async function sendQualificationEmail(lead: any): Promise<EmailResult> {
  const template = getQualificationEmailTemplate(lead);
  
  return sendEmail({
    to: lead.email,
    from: 'noreply@exilence.tech',
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}

/**
 * Send proposal email
 */
export async function sendProposalEmail(lead: any): Promise<EmailResult> {
  const template = getProposalEmailTemplate(lead);
  
  return sendEmail({
    to: lead.email,
    from: 'noreply@exilence.tech',
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}

/**
 * Send follow-up email
 */
export async function sendFollowUpEmail(lead: any): Promise<EmailResult> {
  const template = getFollowUpEmailTemplate(lead);
  
  return sendEmail({
    to: lead.email,
    from: 'noreply@exilence.tech',
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}

/**
 * Send nurture email
 */
export async function sendNurtureEmail(lead: any): Promise<EmailResult> {
  const template = getNurtureEmailTemplate(lead);
  
  return sendEmail({
    to: lead.email,
    from: 'noreply@exilence.tech',
    subject: template.subject,
    html: template.html,
    text: template.text,
    replyTo: 'exilencegroup@gmail.com'
  });
}

/**
 * Get welcome email template
 */
function getWelcomeEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const { getBrandedWelcomeEmailTemplate } = require('./brandedEmailTemplates');
  return getBrandedWelcomeEmailTemplate(lead);
}

/**
 * Get qualification email template
 */
function getQualificationEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const { getBrandedQualificationEmailTemplate } = require('./brandedEmailTemplates');
  return getBrandedQualificationEmailTemplate(lead);
}

/**
 * Get proposal email template
 */
function getProposalEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const { getBrandedProposalEmailTemplate } = require('./brandedEmailTemplates');
  return getBrandedProposalEmailTemplate(lead);
}

/**
 * Get follow-up email template
 */
function getFollowUpEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'Following Up - Your Project',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Follow-up</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #111; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px 20px; background: #f9f9f9; }
          .offer { background: #ffc107; color: #333; padding: 15px; border-radius: 4px; margin: 20px 0; }
          .cta { background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🤖 EXILENCE</h1>
            <p>AI-First Development Company</p>
          </div>
          <div class="content">
            <h2>Just Following Up</h2>
            <p>I wanted to check if you've had a chance to review our proposal and if you have any questions about moving forward.</p>
            
            <p><strong>Quick Recap:</strong></p>
            <ul>
              <li>Project: Custom ${lead.projectType || 'solution'}</li>
              <li>Timeline: ${lead.timeline || 'To be determined'}</li>
              <li>Investment: Starting from ${lead.budget || '$10,000'}</li>
            </ul>
            
            <p><strong>Current Status:</strong></p>
            <p>Our team is ready to begin as soon as you give the green light. We have technical resources and expertise allocated to ensure successful delivery.</p>
            
            <div class="offer">
              <h3>🎉 Special Limited-Time Offer</h3>
              <p>If you're ready to move forward this week, we can include:</p>
              <ul>
                <li>Free 30-minute technical consultation</li>
                <li>Priority development slot</li>
                <li>Extended support period (3 months)</li>
              </ul>
            </div>
            
            <h3>Questions to Consider:</h3>
            <ul>
              <li>Have you reviewed the proposed solution?</li>
              <li>Does the timeline align with your goals?</li>
              <li>Are there any concerns about the investment?</li>
              <li>Would you like to schedule a call to discuss details?</li>
            </ul>
            
            <p>I'm here to address any questions or concerns you might have. Your success is our priority.</p>
            
            <a href="https://calendly.com/exilence/30min" class="cta">Schedule Follow-up Call</a>
            <p>Looking forward to hearing from you!</p>
          </div>
          <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p>https://exilence.tech | exilencegroup@gmail.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      Following Up - Your Project
      
      Hi ${lead.name},
      
      Just following up on your ${lead.projectType || 'project'} inquiry from earlier this week.
      
      I wanted to check if you've had a chance to review our proposal and if you have any questions about moving forward.
      
      Quick Recap:
      - Project: Custom ${lead.projectType || 'solution'}
      - Timeline: ${lead.timeline || 'To be determined'}
      - Investment: Starting from ${lead.budget || '$10,000'}
      
      Current Status:
      Our team is ready to begin as soon as you give the green light. We have technical resources and expertise allocated to ensure successful delivery.
      
      Special Limited-Time Offer:
      If you're ready to move forward this week, we can include:
      - Free 30-minute technical consultation
      - Priority development slot
      - Extended support period (3 months)
      
      Questions to consider:
      - Have you reviewed the proposed solution?
      - Does the timeline align with your goals?
      - Are there any concerns about the investment?
      - Would you like to schedule a call to discuss details?
      
      I'm here to address any questions or concerns you might have. Your success is our priority.
      
      Looking forward to hearing from you!
      
      Schedule here: https://calendly.com/exilence/30min
      
      Best regards,
      AI Consultant
      Exilence Team
      https://exilence.tech
    `
  };
}

/**
 * Get nurture email template
 */
function getNurtureEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'AI Insights & Industry Trends',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>AI Insights</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #111; color: white; padding: 20px; text-align: center; }
          .content { padding: 30px 20px; background: #f9f9f9; }
          .insight { background: #e9ecef; padding: 15px; border-radius: 4px; margin: 20px 0; }
          .cta { background: #17a2b8; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { background: #333; color: white; padding: 20px; text-align: center; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🤖 EXILENCE</h1>
            <p>AI-First Development Company</p>
          </div>
          <div class="content">
            <h2>AI Insights & Industry Trends</h2>
            <p>I hope this email finds you well. I wanted to share some valuable AI insights and trends specific to your industry that might benefit your business.</p>
            
            <div class="insight">
              <h3>🔍 Key AI Trends for ${new Date().getFullYear()}</h3>
              <ol>
                <li><strong>General AI & Automation</strong>
                  <ul>
                    <li>70% of businesses report efficiency gains</li>
                    <li>Average 40% reduction in operational costs</li>
                    <li>2-3x improvement in decision-making speed</li>
                  </ul>
                </li>
                <li><strong>Natural Language Processing</strong>
                  <ul>
                    <li>Customer service automation</li>
                    <li>Sentiment analysis for market insights</li>
                    <li>Automated content generation</li>
                  </ul>
                </li>
                <li><strong>Computer Vision & Quality Control</strong>
                  <ul>
                    <li>Automated quality inspection</li>
                    <li>Real-time monitoring systems</li>
                    <li>Predictive maintenance alerts</li>
                  </ul>
                </li>
                <li><strong>Predictive Analytics</strong>
                  <ul>
                    <li>Business intelligence forecasting</li>
                    <li>Customer behavior prediction</li>
                    <li>Market trend analysis</li>
                  </ul>
                </li>
              </ol>
            </div>
            
            <h3>Case Study: This Month</h3>
            <p>We helped a similar business achieve:</p>
            <ul>
              <li>45% revenue growth through AI automation</li>
              <li>60% reduction in manual processes</li>
              <li>3x improvement in customer satisfaction</li>
            </ul>
            
            <h3>Free Expert Consultation</h3>
            <p>If you're available for a complimentary 15-minute consultation, I'd be happy to discuss:</p>
            <ul>
              <li>How AI could specifically benefit your operations</li>
              <li>Implementation strategies for your industry</li>
              <li>ROI expectations and timeline</li>
              <li>Common challenges and solutions</li>
            </ul>
            
            <a href="https://calendly.com/exilence/30min" class="cta">Schedule Free Consultation</a>
            <p>Would you be interested in scheduling a brief call to explore how AI could transform your business?</p>
          </div>
          <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p>https://exilence.tech | exilencegroup@gmail.com</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      AI Insights & Industry Trends
      
      Hi ${lead.name},
      
      I hope this email finds you well. I wanted to share some valuable AI insights and trends specific to your industry that might benefit your business.
      
      Key AI Trends for ${new Date().getFullYear()}:
      
      1. General AI & Automation
         - 70% of businesses report efficiency gains
         - Average 40% reduction in operational costs
         - 2-3x improvement in decision-making speed
      
      2. Natural Language Processing
         - Customer service automation
         - Sentiment analysis for market insights
         - Automated content generation
      
      3. Computer Vision & Quality Control
         - Automated quality inspection
         - Real-time monitoring systems
         - Predictive maintenance alerts
      
      4. Predictive Analytics
         - Business intelligence forecasting
         - Customer behavior prediction
         - Market trend analysis
      
      Case Study: This Month
      We helped a similar business achieve:
      - 45% revenue growth through AI automation
      - 60% reduction in manual processes
      - 3x improvement in customer satisfaction
      
      Free Expert Consultation:
      If you're available for a complimentary 15-minute consultation, I'd be happy to discuss:
      - How AI could specifically benefit your operations
      - Implementation strategies for your industry
      - ROI expectations and timeline
      - Common challenges and solutions
      
      Would you be interested in scheduling a brief call to explore how AI could transform your business?
      
      Schedule here: https://calendly.com/exilence/30min
      
      Best regards,
      AI Consultant
      Exilence Team
      https://exilence.tech
    `
  };
}

/**
 * Get account information and usage
 */
export async function getAccountInfo(): Promise<{ credits: number; plan: string; usage: number }> {
  const apiKey = process.env.RESEND_API_KEY;
  
  if (!apiKey) {
    // Return mock data for testing
    return {
      credits: 3000,
      plan: 'Free',
      usage: 0
    };
  }

  try {
    // Resend doesn't have a public usage API, so we'll track usage locally
    // In production, you'd implement tracking in your database
    return {
      credits: 3000, // Free tier
      plan: 'Free',
      usage: 0 // Track in database
    };
  } catch (error) {
    console.error('❌ Account info failed:', error);
    throw error;
  }
}

export default {
  sendEmail,
  sendWelcomeEmail,
  sendQualificationEmail,
  sendProposalEmail,
  sendFollowUpEmail,
  sendNurtureEmail,
  getAccountInfo
};
