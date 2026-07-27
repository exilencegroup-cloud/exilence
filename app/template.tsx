'use client';

import { Suspense, lazy } from 'react';
import FloatingNav from './components/FloatingNav';
import ScrollToTop from './components/ScrollToTop';
import PageDurationTracker from './components/PageDurationTracker';
import AITeamIntro from './components/AITeamIntro';
import WebsiteLoader from './components/WebsiteLoader';
import { AIConsultantProvider } from './context/AIConsultantContext';
import { usePathname } from 'next/navigation';

// Lazy load heavy components
const AIConsultantChat = lazy(() => import('./components/AIConsultantChat'));
const Analytics = lazy(() => import('@vercel/analytics/react').then(mod => ({ default: mod.Analytics })));
const SpeedInsights = lazy(() => import('@vercel/speed-insights/next').then(mod => ({ default: mod.SpeedInsights })));

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith('/admin') || pathname?.startsWith('/login');
  const isStandalonePage = pathname?.startsWith('/visiting-card');
  const isHomePage = pathname === '/';
  const showGlobalChrome = !isAdminPage && !isStandalonePage;

  return (
    <AIConsultantProvider>
      {children}
      <WebsiteLoader
        key={isHomePage ? 'home-loader' : 'site-loader'}
        enabled={showGlobalChrome}
        oncePerSession={!isHomePage}
      />
      {showGlobalChrome && <AITeamIntro />}
      {showGlobalChrome && <PageDurationTracker />}
      {showGlobalChrome && <ScrollToTop />}
      {showGlobalChrome && <FloatingNav />}
      {showGlobalChrome && (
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
