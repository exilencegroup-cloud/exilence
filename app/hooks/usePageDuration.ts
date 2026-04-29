import { useEffect, useRef } from 'react';
import { trackPageDuration } from '../lib/analytics';

export function usePageDuration(pageName: string) {
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    // Record start time when component mounts
    startTimeRef.current = Date.now();

    // Track page duration when component unmounts
    return () => {
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (duration > 0) {
        trackPageDuration(pageName, duration);
      }
    };
  }, [pageName]);

  // Also track on page visibility change (user switches tabs)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // User is leaving the page
        const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
        if (duration > 0) {
          trackPageDuration(pageName, duration);
        }
      } else {
        // User returned to page, reset timer
        startTimeRef.current = Date.now();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [pageName]);

  // Get current time on page
  const getTimeOnPage = () => {
    return Math.floor((Date.now() - startTimeRef.current) / 1000);
  };

  return { getTimeOnPage };
}
