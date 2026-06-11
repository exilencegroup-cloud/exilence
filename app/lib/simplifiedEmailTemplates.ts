/**
 * Simplified Email Templates - Spam Prevention
 * Clean, professional templates that avoid spam filters
 */

export function getSimplifiedWelcomeEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'EXILENCE: Welcome to AI Solutions',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EXILENCE - AI Solutions</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #0B0B0C; color: #FFFFFF; font-family: Arial, sans-serif; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111111; border: 1px solid #333333;">
          <h2 style="color: #FFFFFF; font-size: 24px; margin-bottom: 20px;">EXILENCE AI Solutions</h2>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Hi ${lead.name},</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Thank you for your interest in our AI solutions.</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">We specialize in developing custom AI systems for businesses.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://calendly.com/exilence/30min" style="background-color: #FFFFFF; color: #0B0B0C; text-decoration: none; padding: 15px 30px; border-radius: 5px; font-weight: bold; display: inline-block;">Schedule Consultation</a>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-top: 20px;">Best regards,<br>The EXILENCE Team</p>
          <p style="color: #666666; font-size: 12px; margin-top: 20px;">EXILENCE AI Solutions | <a href="https://exilence.tech" style="color: #A1A1AA;">exilence.tech</a></p>
        </div>
      </body>
      </html>
    `,
    text: `
      EXILENCE: Welcome to AI Solutions
      
      Hi ${lead.name},
      
      Thank you for your interest in our AI solutions.
      
      We specialize in developing custom AI systems for businesses.
      
      Schedule your consultation: https://calendly.com/exilence/30min
      
      Best regards,
      The EXILENCE Team
      
      EXILENCE AI Solutions
      https://exilence.tech
    `
  };
}

export function getSimplifiedQualificationEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'EXILENCE: Project Qualification',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EXILENCE - Project Qualification</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #0B0B0C; color: #FFFFFF; font-family: Arial, sans-serif; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111111; border: 1px solid #333333;">
          <h2 style="color: #FFFFFF; font-size: 24px; margin-bottom: 20px;">Project Qualification</h2>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Hi ${lead.name},</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Your project has been qualified for our AI solutions pipeline.</p>
          <div style="background-color: #28a745; color: #FFFFFF; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h3 style="margin: 0; font-size: 18px;">Lead Score: 7/10</h3>
            <p style="margin: 5px 0 0 0;">QUALIFIED LEAD</p>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Next Steps:</p>
          <ul style="color: #A1A1AA; font-size: 16px; line-height: 1.8;">
            <li>Technical requirements discussion</li>
            <li>Solution architecture review</li>
            <li>Success criteria definition</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://calendly.com/exilence/30min" style="background-color: #FFFFFF; color: #0B0B0C; text-decoration: none; padding: 15px 30px; border-radius: 5px; font-weight: bold; display: inline-block;">Schedule Strategy Call</a>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-top: 20px;">Best regards,<br>The EXILENCE Team</p>
          <p style="color: #666666; font-size: 12px; margin-top: 20px;">EXILENCE AI Solutions | <a href="https://exilence.tech" style="color: #A1A1AA;">exilence.tech</a></p>
        </div>
      </body>
      </html>
    `,
    text: `
      EXILENCE: Project Qualification
      
      Hi ${lead.name},
      
      Your project has been qualified for our AI solutions pipeline.
      
      Lead Score: 7/10
      Status: QUALIFIED LEAD
      
      Next Steps:
      - Technical requirements discussion
      - Solution architecture review
      - Success criteria definition
      
      Schedule your strategy call: https://calendly.com/exilence/30min
      
      Best regards,
      The EXILENCE Team
      
      EXILENCE AI Solutions
      https://exilence.tech
    `
  };
}

export function getSimplifiedProposalEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'EXILENCE: AI Solution Proposal',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EXILENCE - AI Solution Proposal</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #0B0B0C; color: #FFFFFF; font-family: Arial, sans-serif; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111111; border: 1px solid #333333;">
          <h2 style="color: #FFFFFF; font-size: 24px; margin-bottom: 20px;">AI Solution Proposal</h2>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Hi ${lead.name},</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Following our analysis, here is your proposal.</p>
          <div style="background-color: #28a745; color: #FFFFFF; padding: 15px; border-radius: 5px; text-align: center; margin: 20px 0;">
            <h3 style="margin: 0; font-size: 18px;">Investment: Starting from $15,000</h3>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Ready to transform your business with AI?</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://calendly.com/exilence/30min" style="background-color: #FFFFFF; color: #0B0B0C; text-decoration: none; padding: 15px 30px; border-radius: 5px; font-weight: bold; display: inline-block;">Book a strategy call</a>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-top: 20px;">Best regards,<br>The EXILENCE Team</p>
          <p style="color: #666666; font-size: 12px; margin-top: 20px;">EXILENCE AI Solutions | <a href="https://exilence.tech" style="color: #A1A1AA;">exilence.tech</a></p>
        </div>
      </body>
      </html>
    `,
    text: `
      EXILENCE: AI Solution Proposal
      
      Hi ${lead.name},
      
      Following our analysis, here is your proposal.
      
      Investment: Starting from $15,000
      
      Ready to transform your business with AI?
      
      Book a strategy call: https://calendly.com/exilence/30min
      
      Best regards,
      The EXILENCE Team
      
      EXILENCE AI Solutions
      https://exilence.tech
    `
  };
}

export function getSimplifiedFollowUpEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'EXILENCE: Following Up',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EXILENCE: Following Up</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #0B0B0C; color: #FFFFFF; font-family: Arial, sans-serif; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111111; border: 1px solid #333333;">
          <h2 style="color: #FFFFFF; font-size: 24px; margin-bottom: 20px;">Following Up</h2>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Hi ${lead.name},</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Following up on your inquiry about our AI solutions.</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Our clients typically see:</p>
          <ul style="color: #A1A1AA; font-size: 16px; line-height: 1.8;">
            <li>35% revenue increase</li>
            <li>60% operational cost reduction</li>
            <li>3x faster decision making</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://calendly.com/exilence/30min" style="background-color: #FFFFFF; color: #0B0B0C; text-decoration: none; padding: 15px 30px; border-radius: 5px; font-weight: bold; display: inline-block;">Schedule Follow-up</a>
          </div>
          <p style="color: #A1A1AA; font-size: 16px; margin-top: 20px;">Best regards,<br>The EXILENCE Team</p>
          <p style="color: #666666; font-size: 12px; margin-top: 20px;">EXILENCE AI Solutions | <a href="https://exilence.tech" style="color: #A1A1AA;">exilence.tech</a></p>
        </div>
      </body>
      </html>
    `,
    text: `
      EXILENCE: Following Up
      
      Hi ${lead.name},
      
      Following up on your inquiry about our AI solutions.
      
      Our clients typically see:
      - 35% revenue increase
      - 60% operational cost reduction
      - 3x faster decision making
      
      Schedule follow-up: https://calendly.com/exilence/30min
      
      Best regards,
      The EXILENCE Team
      
      EXILENCE AI Solutions
      https://exilence.tech
    `
  };
}

export function getSimplifiedNurtureEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  return {
    subject: 'EXILENCE: AI Industry Insights',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EXILENCE: AI Industry Insights</title>
      </head>
      <body style="margin: 0; padding: 0; background-color: #0B0B0C; color: #FFFFFF; font-family: Arial, sans-serif; line-height: 1.6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px; background-color: #111111; border: 1px solid #333333;">
          <h2 style="color: #FFFFFF; font-size: 24px; margin-bottom: 20px;">AI Industry Insights</h2>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Hi ${lead.name},</p>
          <p style="color: #A1A1AA; font-size: 16px; margin-bottom: 20px;">Here are the latest AI insights for your business.</p>
          
          <div style="background-color: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #FFFFFF; font-size: 18px; margin-bottom: 10px;">Industry Trend</h3>
            <p style="color: #A1A1AA; font-size: 14px;">Companies implementing AI see 2-3x better performance</p>
          </div>
          
          <div style="background-color: rgba(255,255,255,0.1); padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="color: #FFFFFF; font-size: 18px; margin-bottom: 10px;">Success Strategy</h3>
            <p style="color: #A1A1AA; font-size: 14px;">Start with targeted solutions, scale based on results</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://calendly.com/exilence/30min" style="background-color: #FFFFFF; color: #0B0B0C; text-decoration: none; padding: 15px 30px; border-radius: 5px; font-weight: bold; display: inline-block;">Discuss AI Strategy</a>
          </div>
          
          <p style="color: #A1A1AA; font-size: 16px; margin-top: 20px;">Best regards,<br>The EXILENCE Team</p>
          <p style="color: #666666; font-size: 12px; margin-top: 20px;">EXILENCE AI Solutions | <a href="https://exilence.tech" style="color: #A1A1AA;">exilence.tech</a></p>
        </div>
      </body>
      </html>
    `,
    text: `
      EXILENCE: AI Industry Insights
      
      Hi ${lead.name},
      
      Here are the latest AI insights for your business.
      
      Industry Trend:
      Companies implementing AI see 2-3x better performance
      
      Success Strategy:
      Start with targeted solutions, scale based on results
      
      Discuss AI strategy: https://calendly.com/exilence/30min
      
      Best regards,
      The EXILENCE Team
      
      EXILENCE AI Solutions
      https://exilence.tech
    `
  };
}
