export interface EmailData {
  recipientName: string;
  recipientCompany: string;
  recipientIndustry?: string;
  recipientEmail: string;
  content: string;
  type: 'cold' | 'followup' | 'reply';
  customContext?: string;
}

export interface GeneratedEmail {
  subject: string;
  htmlContent: string;
  textContent: string;
}

// Brand colors - matching website
const BRAND_COLORS = {
  primary: '#0B0B0C',
  secondary: '#A1A1AA',
  white: '#FFFFFF',
  background: '#FFFFFF',
  lightGray: '#F5F5F5',
};

/**
 * Generate a professional HTML email template with Exilence branding
 */
export function generateEmailTemplate(data: EmailData): GeneratedEmail {
  const { recipientName, recipientCompany, content, type } = data;

  // Generate subject line based on type
  const subject = generateSubject(data);

  // Generate HTML content with branding
  const htmlContent = generateHTML(data);

  // Generate plain text version
  const textContent = generatePlainText(data);

  return {
    subject,
    htmlContent,
    textContent,
  };
}

/**
 * Generate personalized subject line
 */
function generateSubject(data: EmailData): string {
  const { recipientName, recipientCompany, type, customContext } = data;

  const subjects = {
    cold: [
      `AI growth opportunities for ${recipientCompany}`,
      `Scaling ${recipientCompany} with AI systems`,
      `Quick question about ${recipientCompany}'s growth`,
      `AI automation for ${recipientCompany}`,
    ],
    followup: [
      `Following up: AI systems for ${recipientCompany}`,
      `Next steps for ${recipientCompany}`,
      `Re: Our conversation about AI solutions`,
      `Quick follow-up for ${recipientCompany}`,
    ],
    reply: [
      `Re: Your inquiry about AI solutions`,
      `Response to your question`,
      `Next steps for ${recipientCompany}`,
    ],
  };

  const options = subjects[type];
  return options[Math.floor(Math.random() * options.length)];
}

/**
 * Generate HTML email with branding
 */
function generateHTML(data: EmailData): string {
  const { recipientName, content, type } = data;

  const ctaText = type === 'cold' ? 'Start a Project' : 'Schedule Follow-up';
  const ctaUrl = 'https://exilence.vercel.app/contact';
  const logoUrl = 'https://exilence.vercel.app/logo.png';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email from Exilence</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      margin: 0;
      padding: 0;
      background-color: ${BRAND_COLORS.lightGray};
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: ${BRAND_COLORS.background};
    }
    .header {
      background-color: ${BRAND_COLORS.primary};
      padding: 30px 40px;
      text-align: center;
    }
    .logo {
      max-height: 40px;
      width: auto;
    }
    .content {
      padding: 40px;
      color: ${BRAND_COLORS.primary};
      line-height: 1.6;
    }
    .greeting {
      font-size: 18px;
      margin-bottom: 20px;
      color: ${BRAND_COLORS.primary};
    }
    .body-text {
      font-size: 16px;
      margin-bottom: 20px;
      white-space: pre-wrap;
      color: ${BRAND_COLORS.secondary};
    }
    .cta-container {
      text-align: center;
      margin: 30px 0;
    }
    .cta-button {
      display: inline-block;
      background-color: ${BRAND_COLORS.white};
      color: ${BRAND_COLORS.primary};
      padding: 16px 32px;
      text-decoration: none;
      border: 2px solid ${BRAND_COLORS.primary};
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      transition: all 0.5s;
      box-sizing: border-box;
    }
    .cta-button:hover {
      background-color: ${BRAND_COLORS.secondary};
      border-color: ${BRAND_COLORS.secondary};
      color: ${BRAND_COLORS.white};
      transform: scale(1.05);
    }
    .signature {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
    }
    .signature-name {
      font-weight: 600;
      font-size: 16px;
      color: ${BRAND_COLORS.primary};
    }
    .signature-title {
      font-size: 14px;
      color: ${BRAND_COLORS.secondary};
      margin-top: 4px;
    }
    .footer {
      background-color: ${BRAND_COLORS.primary};
      color: ${BRAND_COLORS.secondary};
      padding: 30px 40px;
      text-align: center;
      font-size: 14px;
      border-top: 1px solid rgba(255, 255, 255, 0.08);
    }
    .footer a {
      color: ${BRAND_COLORS.secondary};
      text-decoration: none;
      transition: color 0.3s;
    }
    .footer a:hover {
      color: ${BRAND_COLORS.white};
    }
    .social-links {
      margin-top: 15px;
    }
    .social-links a {
      color: ${BRAND_COLORS.secondary};
      text-decoration: none;
      margin: 0 10px;
      font-size: 18px;
    }
    @media only screen and (max-width: 600px) {
      .content {
        padding: 30px 20px;
      }
      .header {
        padding: 20px;
      }
      .footer {
        padding: 20px;
      }
      .logo {
        max-height: 32px;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="${logoUrl}" alt="EXILENCE" class="logo" />
    </div>
    
    <div class="content">
      <p class="greeting">Hi ${recipientName},</p>
      <div class="body-text">${content}</div>
      
      <div class="cta-container">
        <a href="${ctaUrl}" class="cta-button">
          ${ctaText} →
        </a>
      </div>
      
      <div class="signature">
        <div class="signature-name">The Exilence Team</div>
        <div class="signature-title">Engineering growth machines</div>
      </div>
    </div>
    
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} EXILENCE. All rights reserved.</p>
      <p style="margin-top: 8px;">Building AI-powered systems that increase revenue by 30-50%</p>
      <div class="social-links">
        <a href="https://exilence.vercel.app">Website</a> • 
        <a href="https://linkedin.com">LinkedIn</a> • 
        <a href="https://twitter.com">Twitter</a>
      </div>
      <p style="margin-top: 15px; font-size: 12px; opacity: 0.7;">
        <a href="#">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();
}

/**
 * Generate plain text version
 */
function generatePlainText(data: EmailData): string {
  const { recipientName, content } = data;

  return `
Hi ${recipientName},

${content}

---
The Exilence Team
Engineering growth machines

Website: https://exilence.vercel.app
LinkedIn: https://linkedin.com
Twitter: https://twitter.com

© ${new Date().getFullYear()} EXILENCE. All rights reserved.
  `.trim();
}
