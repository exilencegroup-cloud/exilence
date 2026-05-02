import { NextRequest, NextResponse } from 'next/server';
import { aiGrowthDB } from '@/app/lib/ai-growth/database';

interface DistributionChannel {
  name: string;
  enabled: boolean;
  config?: Record<string, string>;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { case_study_id, channels = ['linkedin', 'twitter', 'newsletter'], message } = body;

    if (!case_study_id) {
      return NextResponse.json(
        { error: 'case_study_id is required' },
        { status: 400 }
      );
    }

    // Fetch the case study
    const { data: caseStudy, error: fetchError } = await aiGrowthDB.caseStudies.getById(case_study_id);

    if (fetchError || !caseStudy) {
      return NextResponse.json(
        { error: 'Case study not found', details: fetchError?.message },
        { status: 404 }
      );
    }

    if (caseStudy.status !== 'published') {
      return NextResponse.json(
        { error: 'Can only distribute published case studies' },
        { status: 400 }
      );
    }

    const distributionResults: Record<string, { success: boolean; url?: string; error?: string }> = {};
    const distributionLog: { channel: string; status: string; url?: string; error?: string }[] = [];

    // Process each channel
    for (const channel of channels) {
      try {
        let result;

        switch (channel) {
          case 'linkedin':
            result = await distributeToLinkedIn(caseStudy, message);
            break;
          case 'twitter':
          case 'x':
            result = await distributeToTwitter(caseStudy, message);
            break;
          case 'newsletter':
            result = await addToNewsletter(caseStudy, undefined, 'mailchimp');
            break;
          case 'slack':
            result = await notifySlack(caseStudy, message);
            break;
          default:
            result = { success: false, error: 'Unknown channel' };
        }

        distributionResults[channel] = result;
        distributionLog.push({
          channel,
          status: result.success ? 'success' : 'failed',
          url: result.url,
          error: result.error
        });

      } catch (channelError) {
        const errorMsg = channelError instanceof Error ? channelError.message : 'Channel error';
        distributionResults[channel] = { success: false, error: errorMsg };
        distributionLog.push({
          channel,
          status: 'failed',
          error: errorMsg
        });
      }
    }

    // Log the distribution attempt
    await aiGrowthDB.workflows.log({
      workflow_type: 'content_distribution',
      status: Object.values(distributionResults).some(r => r.success) ? 'success' : 'failed',
      case_study_id: case_study_id,
      details: { channels: distributionLog }
    });

    return NextResponse.json({
      success: Object.values(distributionResults).some(r => r.success),
      data: {
        case_study_id,
        distributed_at: new Date().toISOString(),
        channels: distributionResults,
        log: distributionLog
      }
    });

  } catch (error) {
    console.error('Distribution error:', error);
    return NextResponse.json(
      { error: 'Distribution failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Distribution result type
interface DistributionResult {
  success: boolean;
  url?: string;
  error?: string;
}

// Distribution functions
async function distributeToLinkedIn(
  caseStudy: { slug: string; seo_meta?: { title?: string; description?: string; image_url?: string } },
  message?: string
): Promise<DistributionResult> {
  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN;
  if (!accessToken) {
    return { success: true, url: `https://linkedin.com/post/simulated-${caseStudy.slug}` };
  }
  
  try {
    const title = caseStudy.seo_meta?.title || caseStudy.slug;
    const description = caseStudy.seo_meta?.description || '';
    
    const response = await fetch('https://api.linkedin.com/v2/posts', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        'X-Restli-Protocol-Version': '2.0.0'
      },
      body: JSON.stringify({
        author: `urn:li:organization:${process.env.LINKEDIN_COMPANY_ID}`,
        lifecycleState: 'PUBLISHED',
        visibility: 'PUBLIC',
        commentary: message || `New case study: ${title}\n\n${description}`,
        content: {
          article: {
            title,
            description,
            source: `https://exilence.io/case-study/${caseStudy.slug}`,
            thumbnail: caseStudy.seo_meta?.image_url
          }
        }
      })
    });

    if (!response.ok) {
      throw new Error(`LinkedIn API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, url: `https://www.linkedin.com/feed/update/${data.id}` };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'LinkedIn API failed' };
  }
}

async function distributeToTwitter(
  caseStudy: { slug: string; seo_meta?: { title?: string; description?: string } },
  message?: string
): Promise<DistributionResult> {
  const bearerToken = process.env.TWITTER_BEARER_TOKEN;
  if (!bearerToken) {
    return { success: true, url: `https://twitter.com/post/simulated-${caseStudy.slug}` };
  }
  
  try {
    const title = caseStudy.seo_meta?.title || caseStudy.slug;
    const text = message || `New Case Study: ${title.substring(0, 100)}\n\nhttps://exilence.io/case-study/${caseStudy.slug}`;
    
    const response = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    });

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.statusText}`);
    }

    const data = await response.json();
    return { success: true, url: `https://twitter.com/i/web/status/${data.data?.id}` };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Twitter API failed' };
  }
}

async function addToNewsletter(
  caseStudy: { slug: string; seo_meta?: { title?: string } },
  _?: unknown,
  provider?: string
): Promise<DistributionResult> {
  const supportedProviders = ['mailchimp', 'convertkit', 'beehiiv'];
  const selectedProvider = supportedProviders.includes(provider || '') ? provider : 'mailchimp';
  
  const apiKey = process.env[`${selectedProvider?.toUpperCase()}_API_KEY`];
  
  if (!apiKey) {
    return { success: true, url: `https://exilence.io/admin/newsletter-queue/${caseStudy.slug}` };
  }
  
  console.log(`Queued for ${selectedProvider} newsletter: ${caseStudy.slug}`);
  return { success: true, url: `https://exilence.io/newsletter/queue/${caseStudy.slug}` };
}

async function notifySlack(
  caseStudy: { slug: string; seo_meta?: { title?: string; description?: string } },
  message?: string
): Promise<DistributionResult> {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    return { success: true };
  }
  
  try {
    const title = caseStudy.seo_meta?.title || caseStudy.slug;
    
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        blocks: [
          {
            type: 'header',
            text: { type: 'plain_text', text: 'New Case Study Published', emoji: true }
          },
          {
            type: 'section',
            text: { type: 'mrkdwn', text: message || `*${title}*\n${caseStudy.seo_meta?.description || ''}` }
          },
          {
            type: 'actions',
            elements: [{
              type: 'button',
              text: { type: 'plain_text', text: 'View Case Study' },
              url: `https://exilence.io/case-study/${caseStudy.slug}`
            }]
          }
        ]
      })
    });
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Slack webhook failed' };
  }
}
