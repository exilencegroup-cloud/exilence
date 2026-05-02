'use client';

import { Suspense, lazy } from 'react';
import FloatingNav from './components/FloatingNav';
import ScrollToTop from './components/ScrollToTop';
import PageDurationTracker from './components/PageDurationTracker';
import { AIConsultantProvider } from './context/AIConsultantContext';
import { usePathname } from 'next/navigation';

// Lazy load heavy components
const AIConsultantChat = lazy(() => import('./components/AIConsultantChat'));
const Analytics = lazy(() => import('@vercel/analytics/react').then(mod => ({ default: mod.Analytics })));
const SpeedInsights = lazy(() => import('@vercel/speed-insights/next').then(mod => ({ default: mod.SpeedInsights })));

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin') || pathname?.startsWith('/login');

  return (
    <AIConsultantProvider>
      {!isAdminPage && <PageDurationTracker />}
      {!isAdminPage && <ScrollToTop />}
      {!isAdminPage && <FloatingNav />}
      {children}
      {!isAdminPage && (
        <Suspense fallback={null}>
          <AIConsultantChat />
        </Suspense>
      )}
      <Suspense fallback={null}>
        <Analytics />
      </Suspense>
      <Suspense fallback={null}>
        <SpeedInsights />
      </Suspense>
    </AIConsultantProvider>
  );
}
