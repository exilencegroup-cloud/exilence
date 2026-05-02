"use client";

import FloatingNav from "./FloatingNav";
import AIConsultantChat from "./AIConsultantChat";
import ScrollToTop from "./ScrollToTop";
import PageDurationTracker from "./PageDurationTracker";
import { usePathname } from "next/navigation";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminPage = pathname?.startsWith("/admin") || pathname?.startsWith("/login");

  return (
    <>
      {!isAdminPage && <PageDurationTracker />}
      {!isAdminPage && <ScrollToTop />}
      {!isAdminPage && <FloatingNav />}
      {children}
      {!isAdminPage && <AIConsultantChat />}
    </>
  );
}
