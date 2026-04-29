"use client";

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { usePageDuration } from '../hooks/usePageDuration';
import { trackPageView } from '../lib/analytics';

export default function PageDurationTracker() {
  const pathname = usePathname();
  const { getTimeOnPage } = usePageDuration(pathname);

  // Track page view on mount
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  // Expose time on page to window for manual tracking
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).getTimeOnPage = getTimeOnPage;
    }
  }, [getTimeOnPage]);

  return null;
}
