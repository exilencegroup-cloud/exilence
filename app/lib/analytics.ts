import { track } from '@vercel/analytics';

export interface AnalyticsEvent {
  event: string;
  data?: Record<string, string | number | boolean>;
}

// Track custom events (Vercel Analytics + server API)
export async function trackEvent(eventName: string, data?: Record<string, string | number | boolean>) {
  try {
    // Filter out undefined values
    const cleanData = data ? Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value !== undefined)
    ) : undefined;

    // Track with Vercel Analytics
    track(eventName, cleanData);

    // Send to API route for database storage (handles auth server-side)
    // Fire and forget - don't block or throw
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_type: getEventType(eventName),
        event_name: eventName,
        data: cleanData,
        page: typeof cleanData?.page === 'string' ? cleanData.page : window.location.pathname,
        session_id: getSessionId(),
        user_agent: navigator.userAgent,
        referrer: document.referrer || undefined,
      }),
    }).catch(() => {
      // Silently fail - analytics shouldn't break UX
    });
  } catch (error) {
    // Silently fail - analytics should not break the user experience
  }
}

function getEventType(eventName: string): AnalyticsEventType {
  if (eventName === 'page_view') return 'page_view';
  if (eventName === 'page_duration') return 'page_duration';
  if (eventName === 'button_click') return 'button_click';
  if (eventName === 'link_click') return 'link_click';
  if (eventName === 'form_submit') return 'form_submit';
  if (eventName === 'quote_action') return 'quote_action';
  if (eventName === 'meeting_action') return 'meeting_action';
  if (eventName === 'lead_action') return 'lead_action';
  if (eventName === 'service_view') return 'service_view';
  if (eventName === 'case_study_view') return 'case_study_view';
  if (eventName === 'ai_consultant_action') return 'ai_consultant_action';
  return 'page_view';
}

type AnalyticsEventType = 'page_view' | 'page_duration' | 'button_click' | 'link_click' | 'form_submit' | 'quote_action' | 'meeting_action' | 'lead_action' | 'service_view' | 'case_study_view' | 'ai_consultant_action';

function getSessionId(): string {
  if (typeof window === 'undefined') return '';
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
}

// Track button clicks
export async function trackButtonClick(buttonName: string, location: string, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    button: buttonName,
    location,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('button_click', data);
}

// Track link clicks
export async function trackLinkClick(linkText: string, url: string, location: string, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    link: linkText,
    url,
    location,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('link_click', data);
}

// Track form submissions
export async function trackFormSubmit(formName: string, success: boolean, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    form: formName,
    success,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('form_submit', data);
}

// Track page navigation
export async function trackPageView(page: string) {
  await trackEvent('page_view', { page });
}

// Track page duration when leaving
export async function trackPageDuration(page: string, duration: number) {
  await trackEvent('page_duration', { page, duration: `${duration}s` });
}

// Track quote actions
export async function trackQuoteAction(action: 'viewed' | 'accepted' | 'rejected', quoteId: string, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    action,
    quoteId,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('quote_action', data);
}

// Track meeting actions
export async function trackMeetingAction(action: 'scheduled' | 'completed' | 'cancelled', meetingId: string, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    action,
    meetingId,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('meeting_action', data);
}

// Track lead actions
export async function trackLeadAction(action: 'created' | 'contacted' | 'converted', leadId: string, timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    action,
    leadId,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('lead_action', data);
}

// Track service page views
export async function trackServiceView(serviceName: string) {
  await trackEvent('service_view', { service: serviceName });
}

// Track portfolio case study views
export async function trackCaseStudyView(caseStudySlug: string) {
  await trackEvent('case_study_view', { caseStudy: caseStudySlug });
}

// Track AI consultant interactions
export async function trackAIConsultantAction(action: 'opened' | 'message_sent' | 'closed', timeOnPage?: number) {
  const data: Record<string, string | number | boolean> = {
    action,
  };
  if (timeOnPage !== undefined) {
    data.timeOnPage = `${timeOnPage}s`;
  }
  await trackEvent('ai_consultant_action', data);
}
