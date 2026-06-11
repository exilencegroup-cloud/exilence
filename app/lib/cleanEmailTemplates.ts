/**
 * Clean Professional Email Templates - No Encoding Issues
 * Fixed character encoding and removed unnecessary symbols
 */

export function getCleanWelcomeEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Client';
  
  return {
    subject: 'EXILENCE: Welcome to AI Solutions',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Solutions</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .logo-text {
            font-size: 32px;
            font-weight: bold;
            color: #FFFFFF;
            letter-spacing: -0.02em;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>Welcome, ${leadName}!</h1>
            <p>I'm excited to help you build your AI-powered solution.</p>
            <p>I've reviewed your initial inquiry and I'm confident we can create something exceptional together. Our team specializes in:</p>
            <ul style="color: #A1A1AA; font-size: 16px; line-height: 1.8; padding-left: 20px;">
                <li style="margin-bottom: 10px;">AI Systems Development</li>
                <li style="margin-bottom: 10px;">Machine Learning Models</li>
                <li style="margin-bottom: 10px;">Natural Language Processing</li>
                <li style="margin-bottom: 10px;">Decision Intelligence Systems</li>
            </ul>
            
            <div style="background: rgba(212,212,216,0.1); border: 1px solid rgba(212,212,216,0.2); border-radius: 8px; padding: 24px; margin: 24px 0;">
                <h3 style="color: #FFFFFF; font-size: 18px; font-weight: 600; margin-bottom: 16px;">Proven Results:</h3>
                <ul style="color: #A1A1AA; font-size: 14px; line-height: 1.6; padding-left: 20px;">
                    <li style="margin-bottom: 8px;">35-50% revenue increase for ecommerce clients</li>
                    <li style="margin-bottom: 8px;">40-60% operational cost reduction</li>
                    <li style="margin-bottom: 8px;">2-3x faster execution and delivery</li>
                </ul>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Strategy Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Do you have any questions about our AI services or how we can help transform your business with intelligent automation?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
    text: `EXILENCE: Welcome to AI Solutions

Hi ${leadName},

I'm excited to help you build your AI-powered solution.

I've reviewed your initial inquiry and I'm confident we can create something exceptional together. Our team specializes in:

- AI Systems Development
- Machine Learning Models
- Natural Language Processing
- Decision Intelligence Systems

Proven Results:
- 35-50% revenue increase for ecommerce clients
- 40-60% operational cost reduction
- 2-3x faster execution and delivery

Schedule Strategy Call: https://calendly.com/exilence/30min

Do you have any questions about our AI services or how we can help transform your business with intelligent automation?

Best regards,
The EXILENCE Team
https://exilence.tech`
  };
}

export function getCleanQualificationEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Client';
  
  return {
    subject: 'EXILENCE: Your Project Has Been Qualified',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - Project Qualified</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .logo-text {
            font-size: 32px;
            font-weight: bold;
            color: #FFFFFF;
            letter-spacing: -0.02em;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .score-box {
            background-color: rgba(212,212,216,0.1);
            color: #FFFFFF;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            margin: 20px 0;
            border: 1px solid rgba(212,212,216,0.2);
        }
        .score-box h3 {
            margin: 0 0 10px 0;
            font-size: 20px;
            font-weight: 600;
        }
        .score-box p {
            margin: 0;
            font-size: 14px;
            opacity: 0.9;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>Great! Your Project Has Been Qualified</h1>
            
            <div class="score-box">
                <h3>Lead Score: 7/10</h3>
                <p>QUALIFIED LEAD</p>
            </div>
            
            <p>Based on your inquiry, I'm pleased to inform you that your project meets our qualification criteria for AI development services.</p>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Strategy Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Ready to move forward with your AI project?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
    text: `EXILENCE: Your Project Has Been Qualified

Hi ${leadName},

Great! Your project has been qualified.

Lead Score: 7/10
QUALIFIED LEAD

Based on your inquiry, I'm pleased to inform you that your project meets our qualification criteria for AI development services.

Schedule Strategy Call: https://calendly.com/exilence/30min

Ready to move forward with your AI project?

Best regards,
The EXILENCE Team
https://exilence.tech`
  };
}

export function getCleanProposalEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Client';
  
  return {
    subject: 'EXILENCE: Your Custom AI Solution - Proposal & Pricing',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Solution Proposal</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .logo-text {
            font-size: 32px;
            font-weight: bold;
            color: #FFFFFF;
            letter-spacing: -0.02em;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .price-box {
            background-color: rgba(212,212,216,0.1);
            color: #FFFFFF;
            padding: 25px;
            border-radius: 8px;
            text-align: center;
            margin: 20px 0;
            border: 1px solid rgba(212,212,216,0.2);
        }
        .price-box h3 {
            margin: 0 0 10px 0;
            font-size: 20px;
            font-weight: 600;
        }
        .price-box p {
            margin: 0;
            font-size: 16px;
            opacity: 0.9;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>Your Custom AI Solution - Proposal & Pricing</h1>
            <p>Following our strategy call and analysis, I'm pleased to present your proposal.</p>
            
            <div class="price-box">
                <h3>Investment: Starting from $15,000</h3>
                <p>Custom AI solution tailored to your business needs</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Book a Strategy Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Ready to transform your business with AI?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
    text: `EXILENCE: Your Custom AI Solution - Proposal & Pricing

Hi ${leadName},

Following our strategy call and analysis, I'm pleased to present your proposal.

Investment: Starting from $15,000
Custom AI solution tailored to your business needs

Book a Strategy Call: https://calendly.com/exilence/30min

Ready to transform your business with AI?

Best regards,
The EXILENCE Team
https://exilence.tech`
  };
}

export function getCleanFollowUpEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Client';
  
  return {
    subject: 'EXILENCE: Following Up - Your Project',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - Project Follow-up</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .logo-text {
            font-size: 32px;
            font-weight: bold;
            color: #FFFFFF;
            letter-spacing: -0.02em;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .success-stories {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .success-stories h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .success-stories li {
            margin-bottom: 12px;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>Following Up - Your Project</h1>
            <p>Hi ${leadName}, I wanted to follow up on your AI System inquiry.</p>
            <p>Based on our initial discussion, I believe we can create exceptional value for your organization. Our AI solutions have helped companies like yours achieve:</p>
            
            <div class="success-stories">
                <h3>Recent Success Stories</h3>
                <ul style="color: #A1A1AA; font-size: 14px; line-height: 1.6; padding-left: 20px;">
                    <li style="margin-bottom: 12px;">60% reduction in operational costs</li>
                    <li style="margin-bottom: 12px;">3x faster decision-making processes</li>
                    <li style="margin-bottom: 12px;">40% increase in customer satisfaction</li>
                </ul>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Follow-up Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Are you ready to explore how we can achieve similar results for your business?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
    text: `EXILENCE: Following Up - Your Project

Hi ${leadName},

I wanted to follow up on your AI System inquiry.

Based on our initial discussion, I believe we can create exceptional value for your organization. Our AI solutions have helped companies like yours achieve:

Recent Success Stories:
- 60% reduction in operational costs
- 3x faster decision-making processes
- 40% increase in customer satisfaction

Schedule Follow-up Call: https://calendly.com/exilence/30min

Are you ready to explore how we can achieve similar results for your business?

Best regards,
The EXILENCE Team
https://exilence.tech`
  };
}

export function getCleanNurtureEmailTemplate(lead: any): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Client';
  
  return {
    subject: 'EXILENCE: AI Insights & Industry Trends',
    html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Industry Insights</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            background-color: #0B0B0C;
            color: #FFFFFF;
            font-family: Arial, Helvetica, sans-serif;
            line-height: 1.6;
            font-size: 16px;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #111111;
            border: 1px solid #333333;
            border-radius: 8px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 1px solid #333333;
        }
        .logo {
            display: flex;
            align-items: center;
            justify-content: center;
            margin-bottom: 8px;
        }
        .logo img {
            height: 40px;
            width: auto;
            margin-right: 10px;
        }
        .logo-text {
            font-size: 32px;
            font-weight: bold;
            color: #FFFFFF;
            letter-spacing: -0.02em;
        }
        .tagline {
            font-size: 14px;
            color: #A1A1AA;
            font-weight: 500;
            letter-spacing: 0.05em;
            text-transform: uppercase;
        }
        .content {
            margin-bottom: 30px;
        }
        h1 {
            color: #FFFFFF;
            font-size: 24px;
            font-weight: 600;
            margin-bottom: 16px;
            line-height: 1.3;
        }
        p {
            color: #A1A1AA;
            font-size: 16px;
            margin-bottom: 20px;
            line-height: 1.6;
        }
        .insight-box {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .insight-box h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .insight-box p {
            color: #A1A1AA;
            font-size: 14px;
            line-height: 1.6;
        }
        .cta {
            display: inline-block;
            background-color: #FFFFFF;
            color: #0B0B0C;
            text-decoration: none;
            padding: 16px 32px;
            border-radius: 8px;
            font-weight: 600;
            font-size: 15px;
            text-align: center;
            margin: 24px 0;
            transition: all 0.3s ease;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        .cta:hover {
            background-color: #A1A1AA;
            transform: translateY(-2px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
        }
        .footer {
            text-align: center;
            padding-top: 20px;
            border-top: 1px solid #333333;
            margin-top: 30px;
        }
        .footer p {
            color: #666666;
            font-size: 12px;
            margin: 5px 0;
            line-height: 1.4;
        }
        .footer a {
            color: #A1A1AA;
            text-decoration: none;
        }
        .footer a:hover {
            color: #FFFFFF;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">
                <img src="https://exilence.tech/logo.png" alt="EXILENCE" />
            </div>
            <div class="tagline">AI-First Development Company</div>
        </div>
        
        <div class="content">
            <h1>AI Insights & Industry Trends</h1>
            <p>Hi ${leadName}, Here are latest AI insights that could impact your business.</p>
            
            <div class="insight-box">
                <h3>Industry Trend: AI Adoption Acceleration</h3>
                <p>Companies implementing AI solutions are seeing 2-3x better performance compared to traditional approaches. The key is starting with high-impact, low-complexity applications.</p>
            </div>
            
            <div class="insight-box">
                <h3>Success Strategy: Start Small, Scale Fast</h3>
                <p>The most successful AI implementations begin with targeted solutions that deliver immediate ROI, then expand based on proven results.</p>
            </div>
            
            <div class="insight-box">
                <h3>ROI Focus: Measure What Matters</h3>
                <p>Track metrics that directly impact your bottom line: cost reduction, revenue increase, time savings, and customer satisfaction.</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Discuss AI Strategy</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Do you have any questions about our AI services or how we can help transform your business with intelligent automation?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
    text: `EXILENCE: AI Insights & Industry Trends

Hi ${leadName},

Here are latest AI insights that could impact your business.

Industry Trend: AI Adoption Acceleration
Companies implementing AI solutions are seeing 2-3x better performance compared to traditional approaches. The key is starting with high-impact, low-complexity applications.

Success Strategy: Start Small, Scale Fast
The most successful AI implementations begin with targeted solutions that deliver immediate ROI, then expand based on proven results.

ROI Focus: Measure What Matters
Track metrics that directly impact your bottom line: cost reduction, revenue increase, time savings, and customer satisfaction.

Discuss AI Strategy: https://calendly.com/exilence/30min

Do you have any questions about our AI services or how we can help transform your business with intelligent automation?

Best regards,
The EXILENCE Team
https://exilence.tech`
  };
}
