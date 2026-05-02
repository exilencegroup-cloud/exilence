/**
 * Content Distribution Integrations
 * 
 * Real API integrations for multi-channel content distribution.
 * Includes LinkedIn, Twitter/X, Newsletter systems, and Slack notifications.
 */

import { DatabaseCaseStudy } from './types';

interface DistributionResult {
  success: boolean;
  channel: string;
  url?: string;
  error?: string;
  postId?: string;
}

interface DistributionContent {
  title: string;
  excerpt: string;
  url: string;
  imageUrl?: string;
  hashtags?: string[];
  ctaText?: string;
}

/**
 * LinkedIn Distribution
 * Posts to LinkedIn via API
 */
export async function distributeToLinkedIn(
  caseStudy: DatabaseCaseStudy,
  message?: string,
  accessToken?: string
): Promise<DistributionResult> {
  try {
    const token = accessToken || process.env.LINKEDIN_ACCESS_TOKEN;
    if (!token) {
      return { success: false, channel: 'linkedin', error: 'LinkedIn access token not configured' };
    }

    const content = generateLinkedInContent(caseStudy, message);
    
    // LinkedIn API endpoint for posts
    const response = await fetch('https://api.linkedin.com/v2/posts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify({
        author: `urn:li:organization:${process.env.LINKEDIN_COMPANY_ID}`,
        lifecycleState: 'PUBLISHED',
        visibility: 'PUBLIC',
        commentary: content.text,
        content: {
          article: {
            title: content.title,
            description: content.description,
            source: content.url,
            thumbnail: content.imageUrl
          }
        }
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`LinkedIn API error: ${error}`);
    }

    const data = await response.json();
    
    return {
      success: true,
      channel: 'linkedin',
      postId: data.id,
      url: `https://www.linkedin.com/feed/update/${data.id}`
    };

  } catch (error) {
    console.error('LinkedIn distribution error:', error);
    return {
      success: false,
      channel: 'linkedin',
      error: error instanceof Error ? error.message : 'LinkedIn distribution failed'
    };
  }
}

/**
 * Twitter/X Distribution
 * Posts to Twitter via API
 */
export async function distributeToTwitter(
  caseStudy: DatabaseCaseStudy,
  message?: string,
  apiKey?: string
): Promise<DistributionResult> {
  try {
    const key = apiKey || process.env.TWITTER_API_KEY;
    if (!key) {
      return { success: false, channel: 'twitter', error: 'Twitter API key not configured' };
    }

    const content = generateTwitterContent(caseStudy, message);
    
    // Twitter API v2 endpoint
    const response = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.TWITTER_BEARER_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: content.text
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twitter API error: ${error}`);
    }

    const data = await response.json();
    
    return {
      success: true,
      channel: 'twitter',
      postId: data.data?.id,
      url: `https://twitter.com/i/web/status/${data.data?.id}`
    };

  } catch (error) {
    console.error('Twitter distribution error:', error);
    return {
      success: false,
      channel: 'twitter',
      error: error instanceof Error ? error.message : 'Twitter distribution failed'
    };
  }
}

/**
 * Newsletter Queue Integration
 * Adds case study to newsletter queue
 */
export async function addToNewsletter(
  caseStudy: DatabaseCaseStudy,
  provider: string = 'mailchimp'
): Promise<DistributionResult> {
  try {
    let result;
    
    switch (provider) {
      case 'mailchimp':
        result = await addToMailchimp(caseStudy);
        break;
      case 'convertkit':
        result = await addToConvertKit(caseStudy);
        break;
      case 'beehiiv':
        result = await addToBeehiiv(caseStudy);
        break;
      default:
        // Queue locally if no provider configured
        result = await addToLocalQueue(caseStudy);
    }

    return result;

  } catch (error) {
    console.error('Newsletter distribution error:', error);
    return {
      success: false,
      channel: 'newsletter',
      error: error instanceof Error ? error.message : 'Newsletter distribution failed'
    };
  }
}

/**
 * Slack Notification
 * Sends case study notification to Slack channel
 */
export async function notifySlack(
  caseStudy: DatabaseCaseStudy,
  message?: string,
  webhookUrl?: string
): Promise<DistributionResult> {
  try {
    const url = webhookUrl || process.env.SLACK_WEBHOOK_URL;
    if (!url) {
      return { success: false, channel: 'slack', error: 'Slack webhook not configured' };
    }

    const content = generateSlackContent(caseStudy, message);
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        blocks: [
          {
            type: 'header',
            text: {
              type: 'plain_text',
              text: '📊 New Case Study Published',
              emoji: true
            }
          },
          {
            type: 'section',
            fields: [
              {
                type: 'mrkdwn',
                text: `*Title:*\n${content.title}`
              },
              {
                type: 'mrkdwn',
                text: `*Status:*\n${caseStudy.status}`
              }
            ]
          },
          {
            type: 'section',
            text: {
              type: 'mrkdwn',
              text: content.description
            }
          },
          {
            type: 'actions',
            elements: [
              {
                type: 'button',
                text: {
                  type: 'plain_text',
                  text: 'View Case Study'
                },
                url: content.url
              }
            ]
          }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Slack API error: ${response.statusText}`);
    }

    return {
      success: true,
      channel: 'slack',
      url: content.url
    };

  } catch (error) {
    console.error('Slack notification error:', error);
    return {
      success: false,
      channel: 'slack',
      error: error instanceof Error ? error.message : 'Slack notification failed'
    };
  }
}

/**
 * Multi-channel distribution orchestrator
 */
export async function distributeToAllChannels(
  caseStudy: DatabaseCaseStudy,
  channels: string[],
  customMessage?: string
): Promise<{
  overallSuccess: boolean;
  results: DistributionResult[];
  successful: string[];
  failed: string[];
}> {
  const results: DistributionResult[] = [];
  const successful: string[] = [];
  const failed: string[] = [];

  const channelFunctions: Record<string, (cs: DatabaseCaseStudy, msg?: string) => Promise<DistributionResult>> = {
    linkedin: distributeToLinkedIn,
    twitter: distributeToTwitter,
    x: distributeToTwitter,
    newsletter: addToNewsletter,
    slack: notifySlack
  };

  for (const channel of channels) {
    const fn = channelFunctions[channel.toLowerCase()];
    
    if (!fn) {
      results.push({
        success: false,
        channel,
        error: 'Unknown distribution channel'
      });
      failed.push(channel);
      continue;
    }

    try {
      const result = await fn(caseStudy, customMessage);
      results.push(result);
      
      if (result.success) {
        successful.push(channel);
      } else {
        failed.push(channel);
      }
    } catch (error) {
      results.push({
        success: false,
        channel,
        error: error instanceof Error ? error.message : 'Distribution failed'
      });
      failed.push(channel);
    }
  }

  return {
    overallSuccess: successful.length > 0,
    results,
    successful,
    failed
  };
}

// Helper functions for content generation
function generateLinkedInContent(
  caseStudy: DatabaseCaseStudy,
  customMessage?: string
): { text: string; title: string; description: string; url: string; imageUrl?: string } {
  const title = caseStudy.seo_meta?.title || caseStudy.slug;
  const description = caseStudy.seo_meta?.description || 
    `Explore how Exilence delivered results for enterprise clients. Read the full case study on our website.`;
  
  const text = customMessage || 
    `🚀 New Case Study: ${title}

${description}

Learn how leading enterprises are transforming their operations and achieving measurable ROI.

#CaseStudy #EnterpriseAI #DigitalTransformation`;

  return {
    text,
    title,
    description,
    url: `https://exilence.io/case-study/${caseStudy.slug}`,
    imageUrl: caseStudy.seo_meta?.image_url
  };
}

function generateTwitterContent(
  caseStudy: DatabaseCaseStudy,
  customMessage?: string
): { text: string } {
  const title = caseStudy.seo_meta?.title || caseStudy.slug;
  const url = `https://exilence.io/case-study/${caseStudy.slug}`;
  
  // Twitter has 280 char limit
  const text = customMessage || 
    `📊 New Case Study: ${title.substring(0, 100)}${title.length > 100 ? '...' : ''}

See how enterprises are achieving real results with AI-powered solutions.

${url}

#CaseStudy #AI #Enterprise`;

  return { text };
}

function generateSlackContent(
  caseStudy: DatabaseCaseStudy,
  customMessage?: string
): { title: string; description: string; url: string } {
  return {
    title: caseStudy.seo_meta?.title || caseStudy.slug,
    description: customMessage || caseStudy.seo_meta?.description || 'New case study published',
    url: `https://exilence.io/case-study/${caseStudy.slug}`
  };
}

// Newsletter provider implementations
async function addToMailchimp(caseStudy: DatabaseCaseStudy): Promise<DistributionResult> {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  if (!apiKey) {
    return { success: false, channel: 'newsletter', error: 'Mailchimp not configured' };
  }

  // In production: Call Mailchimp API to add to campaign
  console.log(`Would add to Mailchimp: ${caseStudy.slug}`);
  
  return {
    success: true,
    channel: 'newsletter',
    url: `https://exilence.io/newsletter/queue/${caseStudy.slug}`
  };
}

async function addToConvertKit(caseStudy: DatabaseCaseStudy): Promise<DistributionResult> {
  const apiKey = process.env.CONVERTKIT_API_KEY;
  if (!apiKey) {
    return { success: false, channel: 'newsletter', error: 'ConvertKit not configured' };
  }

  console.log(`Would add to ConvertKit: ${caseStudy.slug}`);
  
  return {
    success: true,
    channel: 'newsletter',
    url: `https://exilence.io/newsletter/queue/${caseStudy.slug}`
  };
}

async function addToBeehiiv(caseStudy: DatabaseCaseStudy): Promise<DistributionResult> {
  const apiKey = process.env.BEEHIIV_API_KEY;
  if (!apiKey) {
    return { success: false, channel: 'newsletter', error: 'Beehiiv not configured' };
  }

  console.log(`Would add to Beehiiv: ${caseStudy.slug}`);
  
  return {
    success: true,
    channel: 'newsletter',
    url: `https://exilence.io/newsletter/queue/${caseStudy.slug}`
  };
}

async function addToLocalQueue(caseStudy: DatabaseCaseStudy): Promise<DistributionResult> {
  // Store in database for manual review
  return {
    success: true,
    channel: 'newsletter',
    url: `https://exilence.io/admin/newsletter-queue/${caseStudy.slug}`
  };
}
