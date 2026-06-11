/**
 * Customer Journey Email Templates - AI-Powered Personalization
 * Templates that understand business needs and adapt email paths based on customer behavior
 */

export function getCustomerJourneyEmailTemplate(lead: any, journeyStage: 'awareness' | 'consideration' | 'decision' | 'purchase' | 'retention'): { subject: string; html: string; text: string } {
  const leadName = lead.name || 'Valued Customer';
  const businessType = lead.businessType || 'General Business';
  const industry = lead.industry || 'Technology';
  const painPoints = lead.painPoints || [];
  
  // AI Business Understanding - Personalize content based on business analysis
  const getBusinessInsights = () => {
    const insights: { [key: string]: { challenges: string[]; solutions: string[]; benefits: string[]; } } = {
      'E-commerce': {
        challenges: ['Cart abandonment', 'Customer acquisition costs', 'Inventory management'],
        solutions: ['AI-powered recommendations', 'Predictive analytics', 'Automated inventory'],
        benefits: ['35% increase in conversion', '40% reduction in CAC', '60% inventory optimization']
      },
      'SaaS': {
        challenges: ['User retention', 'Feature adoption', 'Scalability'],
        solutions: ['AI-driven onboarding', 'Usage analytics', 'Auto-scaling infrastructure'],
        benefits: ['50% improvement in retention', '70% faster feature adoption', 'Unlimited scalability']
      },
      'Manufacturing': {
        challenges: ['Production efficiency', 'Quality control', 'Supply chain'],
        solutions: ['Predictive maintenance', 'AI quality inspection', 'Supply chain optimization'],
        benefits: ['45% production improvement', '80% defect reduction', '30% cost savings']
      },
      'Healthcare': {
        challenges: ['Patient management', 'Diagnostic accuracy', 'Operational efficiency'],
        solutions: ['AI diagnostics', 'Patient flow optimization', 'Operational analytics'],
        benefits: ['40% faster diagnosis', '60% operational efficiency', 'Improved patient outcomes']
      },
      'General Business': {
        challenges: ['Operational efficiency', 'Customer satisfaction', 'Growth'],
        solutions: ['AI process automation', 'Customer analytics', 'Growth optimization'],
        benefits: ['40% efficiency improvement', '50% customer satisfaction', '25% growth acceleration']
      }
    };
    
    return insights[businessType] || insights['General Business'];
  };

  const businessInsights = getBusinessInsights();
  
  // Journey Stage Templates
  const templates = {
    'awareness': {
      subject: `${businessType} AI Solutions - Transform Your Business`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - ${businessType} AI Solutions</title>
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
        .business-insight {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .business-insight h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .business-insight ul {
            color: #A1A1AA;
            font-size: 14px;
            line-height: 1.6;
            padding-left: 20px;
        }
        .business-insight li {
            margin-bottom: 8px;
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
            <h1>Transform Your ${businessType} Business with AI</h1>
            <p>Hi ${leadName},</p>
            <p>Based on your ${industry} background, I understand the unique challenges ${businessType} businesses face. Our AI solutions are specifically designed to address your industry's needs.</p>
            
            <div class="business-insight">
                <h3>Your Business Challenges & Solutions</h3>
                <ul>
                    ${businessInsights.challenges.map(challenge => `<li>${challenge}</li>`).join('')}
                </ul>
            </div>
            
            <div class="business-insight">
                <h3>Expected Benefits</h3>
                <ul>
                    ${businessInsights.benefits.map(benefit => `<li>${benefit}</li>`).join('')}
                </ul>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Free Consultation</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Would you like to see how our AI solutions can specifically transform your ${businessType} operations?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
      text: `Transform Your ${businessType} Business with AI

Hi ${leadName},

Based on your ${industry} background, I understand the unique challenges ${businessType} businesses face. Our AI solutions are specifically designed to address your industry's needs.

Your Business Challenges & Solutions:
${businessInsights.challenges.map(challenge => `- ${challenge}`).join('\n')}

Expected Benefits:
${businessInsights.benefits.map(benefit => `- ${benefit}`).join('\n')}

Schedule Free Consultation: https://calendly.com/exilence/30min

Would you like to see how our AI solutions can specifically transform your ${businessType} operations?

Best regards,
The EXILENCE Team
https://exilence.tech`
    },
    
    'consideration': {
      subject: `AI Solution Proposal for ${businessType}`,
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
        .proposal-box {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .proposal-box h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .proposal-box ul {
            color: #A1A1AA;
            font-size: 14px;
            line-height: 1.6;
            padding-left: 20px;
        }
        .proposal-box li {
            margin-bottom: 8px;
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
            <h1>AI Solution Proposal for ${businessType}</h1>
            <p>Hi ${leadName},</p>
            <p>Following our initial consultation, I am pleased to present your customized AI solution proposal.</p>
            
            <div class="proposal-box">
                <h3>Proposed AI Solutions</h3>
                <ul>
                    ${businessInsights.solutions.map(solution => `<li>${solution}</li>`).join('')}
                </ul>
            </div>
            
            <div class="proposal-box">
                <h3>Investment & Timeline</h3>
                <ul>
                    <li>Investment: Starting from $15,000</li>
                    <li>Timeline: 8-12 weeks delivery</li>
                    <li>ROI: Expected within 6-9 months</li>
                </ul>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Book a Strategy Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">Are you ready to move forward with transforming your ${businessType} operations?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
      text: `AI Solution Proposal for ${businessType}

Hi ${leadName},

Following our initial consultation, I am pleased to present your customized AI solution proposal.

Proposed AI Solutions:
${businessInsights.solutions.map(solution => `- ${solution}`).join('\n')}

Investment & Timeline:
- Investment: Starting from $15,000
- Timeline: 8-12 weeks delivery
- ROI: Expected within 6-9 months

Book a Strategy Call: https://calendly.com/exilence/30min

Are you ready to move forward with transforming your ${businessType} operations?

Best regards,
The EXILENCE Team
https://exilence.tech`
    },
    
    'decision': {
      subject: `Final Decision: ${businessType} AI Implementation`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - Final Decision</title>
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
        .decision-box {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
            text-align: center;
        }
        .decision-box h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .decision-box p {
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
            <h1>Final Decision: ${businessType} AI Implementation</h1>
            <p>Hi ${leadName},</p>
            <p>Thank you for your thoughtful consideration of our AI solution proposal. I understand this is an important decision for your ${businessType} operations.</p>
            
            <div class="decision-box">
                <h3>Implementation Benefits</h3>
                <ul>
                    ${businessInsights.benefits.map(benefit => `<li>${benefit}</li>`).join('')}
                </ul>
                <p>Our AI solution will transform your ${businessType} operations within 8-12 weeks.</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Book a Strategy Call</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">I am available to address any final questions before we begin this transformative journey together.</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
      text: `Final Decision: ${businessType} AI Implementation

Hi ${leadName},

Thank you for your thoughtful consideration of our AI solution proposal. I understand this is an important decision for your ${businessType} operations.

Implementation Benefits:
${businessInsights.benefits.map(benefit => `- ${benefit}`).join('\n')}

Our AI solution will transform your ${businessType} operations within 8-12 weeks.

Book a Strategy Call: https://calendly.com/exilence/30min

I am available to address any final questions before we begin this transformative journey together.

Best regards,
The EXILENCE Team
https://exilence.tech`
    },
    
    'purchase': {
      subject: `Welcome! Your ${businessType} AI Solution is Active`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Solution Active</title>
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
        .welcome-box {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
            text-align: center;
        }
        .welcome-box h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .welcome-box p {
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
            <h1>Welcome! Your ${businessType} AI Solution is Active</h1>
            <p>Hi ${leadName},</p>
            <p>Exciting news! Your ${businessType} AI solution is now officially active and ready to transform your operations.</p>
            
            <div class="welcome-box">
                <h3>Implementation Complete</h3>
                <p>Your AI-powered solution is now live and delivering results.</p>
                <p>Expected benefits are already being realized.</p>
            </div>
            
            <div style="text-align: center;">
                <a href="https://exilence.tech/dashboard" class="cta">Access Your Dashboard</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">How would you like to maximize your AI solution's potential?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
      text: `Welcome! Your ${businessType} AI Solution is Active

Hi ${leadName},

Exciting news! Your ${businessType} AI solution is now officially active and ready to transform your operations.

Implementation Complete
Your AI-powered solution is now live and delivering results.
Expected benefits are already being realized.

Access Your Dashboard: https://exilence.tech/dashboard

How would you like to maximize your AI solution's potential?

Best regards,
The EXILENCE Team
https://exilence.tech`
    },
    
    'retention': {
      subject: `${businessType} AI Success - Next Steps`,
      html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <title>EXILENCE - AI Success & Next Steps</title>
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
        .success-box {
            background: rgba(212,212,216,0.1);
            border: 1px solid rgba(212,212,216,0.2);
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
        }
        .success-box h3 {
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 16px;
        }
        .success-box ul {
            color: #A1A1AA;
            font-size: 14px;
            line-height: 1.6;
            padding-left: 20px;
        }
        .success-box li {
            margin-bottom: 8px;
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
            <h1>${businessType} AI Success - Next Steps</h1>
            <p>Hi ${leadName},</p>
            <p>Congratulations on the successful implementation of your ${businessType} AI solution! The results speak for themselves.</p>
            
            <div class="success-box">
                <h3>Achieved Results</h3>
                <ul>
                    ${businessInsights.benefits.map(benefit => `<li>${benefit}</li>`).join('')}
                </ul>
                <p>Your AI solution is delivering measurable business value.</p>
            </div>
            
            <div class="success-box">
                <h3>Next Steps for Growth</h3>
                <ul>
                    <li>Advanced AI feature implementation</li>
                    <li>Performance optimization</li>
                    <li>Team training and adoption</li>
                    <li>Continuous improvement planning</li>
                </ul>
            </div>
            
            <div style="text-align: center;">
                <a href="https://calendly.com/exilence/30min" class="cta">Schedule Growth Strategy</a>
            </div>
            
            <p style="color: #A1A1AA; font-size: 14px; margin-top: 20px; line-height: 1.6;">What additional value would you like to unlock with your AI solution?</p>
        </div>
        
        <div class="footer">
            <p>© 2026 EXILENCE. All rights reserved.</p>
            <p><a href="https://exilence.tech">exilence.tech</a> • <a href="mailto:exilencegroup@gmail.com">exilencegroup@gmail.com</a></p>
        </div>
    </div>
</body>
</html>`,
      text: `${businessType} AI Success - Next Steps

Hi ${leadName},

Congratulations on the successful implementation of your ${businessType} AI solution! The results speak for themselves.

Achieved Results:
${businessInsights.benefits.map(benefit => `- ${benefit}`).join('\n')}

Your AI solution is delivering measurable business value.

Next Steps for Growth:
- Advanced AI feature implementation
- Performance optimization
- Team training and adoption
- Continuous improvement planning

Schedule Growth Strategy: https://calendly.com/exilence/30min

What additional value would you like to unlock with your AI solution?

Best regards,
The EXILENCE Team
https://exilence.tech`
    }
  };
  
  return templates[journeyStage];
}

// AI Business Understanding Function
export function analyzeBusinessContext(lead: any): {
  businessType: string;
  industry: string;
  challenges: string[];
  solutions: string[];
  benefits: string[];
  recommendedJourney: string;
} {
  const businessType = lead.businessType || 'General Business';
  const industry = lead.industry || 'Technology';
  const companySize = lead.companySize || 'Medium';
  const budget = lead.budget || 'Not specified';
  
  // AI-powered business analysis
  const analysis: { [key: string]: { businessType: string; industry: any; challenges: string[]; solutions: string[]; benefits: string[]; recommendedJourney: string; } } = {
    'E-commerce': {
      businessType: 'E-commerce',
      industry: industry,
      challenges: ['Cart abandonment', 'Customer acquisition costs', 'Inventory management'],
      solutions: ['AI-powered recommendations', 'Predictive analytics', 'Automated inventory'],
      benefits: ['35% increase in conversion', '40% reduction in CAC', '60% inventory optimization'],
      recommendedJourney: 'consideration'
    },
    'SaaS': {
      businessType: 'SaaS',
      industry: industry,
      challenges: ['User retention', 'Feature adoption', 'Scalability'],
      solutions: ['AI-driven onboarding', 'Usage analytics', 'Auto-scaling infrastructure'],
      benefits: ['50% improvement in retention', '70% faster feature adoption', 'Unlimited scalability'],
      recommendedJourney: 'decision'
    },
    'Manufacturing': {
      businessType: 'Manufacturing',
      industry: industry,
      challenges: ['Production efficiency', 'Quality control', 'Supply chain'],
      solutions: ['Predictive maintenance', 'AI quality inspection', 'Supply chain optimization'],
      benefits: ['45% production improvement', '80% defect reduction', '30% cost savings'],
      recommendedJourney: 'consideration'
    },
    'Healthcare': {
      businessType: 'Healthcare',
      industry: industry,
      challenges: ['Patient management', 'Diagnostic accuracy', 'Operational efficiency'],
      solutions: ['AI diagnostics', 'Patient flow optimization', 'Operational analytics'],
      benefits: ['40% faster diagnosis', '60% operational efficiency', 'Improved patient outcomes'],
      recommendedJourney: 'consideration'
    },
    'General Business': {
      businessType: 'General Business',
      industry: industry,
      challenges: ['Operational efficiency', 'Customer satisfaction', 'Growth'],
      solutions: ['AI process automation', 'Customer analytics', 'Growth optimization'],
      benefits: ['40% efficiency improvement', '50% customer satisfaction', '25% growth acceleration'],
      recommendedJourney: 'consideration'
    }
  };
  
  return analysis[businessType] || analysis['General Business'];
}

// Email Path Automation - Based on Customer Behavior
export function getEmailPath(lead: any, currentStage: string): {
  nextStage: string;
  timing: string;
  condition: string;
  action: string;
} {
  const behavior = lead.behavior || {};
  const engagement = behavior.engagement || 'medium';
  const lastInteraction = behavior.lastInteraction || new Date().toISOString();
  
  // AI-driven path decisions
  const pathRules: { [key: string]: { nextStage: string; timing: string; condition: string; action: string; } } = {
    'high_engagement': {
      nextStage: 'decision',
      timing: 'immediate',
      condition: 'High engagement detected',
      action: 'Send decision-focused email with urgency'
    },
    'medium_engagement': {
      nextStage: 'consideration',
      timing: '24_hours',
      condition: 'Medium engagement detected',
      action: 'Send detailed proposal with social proof'
    },
    'low_engagement': {
      nextStage: 'awareness',
      timing: '48_hours',
      condition: 'Low engagement detected',
      action: 'Send educational content with case studies'
    },
    'no_response': {
      nextStage: 'retention',
      timing: '72_hours',
      condition: 'No response to previous emails',
      action: 'Send re-engagement campaign with special offer'
    }
  };
  
  return pathRules[engagement] || pathRules['medium_engagement'];
}
