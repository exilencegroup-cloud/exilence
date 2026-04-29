"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const FloatingNav = dynamic(() => import("./FloatingNav"));
const AIConsultantChat = dynamic(() => import("./AIConsultantChat"), {
  loading: () => null,
});
const ScrollToTop = dynamic(() => import("./ScrollToTop"));
const PageDurationTracker = dynamic(() => import("./PageDurationTracker"));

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
