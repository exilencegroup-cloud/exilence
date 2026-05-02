"use client";

import { AIConsultantProvider } from "../context/AIConsultantContext";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import ClientLayout from "./ClientLayout";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AIConsultantProvider>
      <ClientLayout>
        {children}
      </ClientLayout>
      <Analytics />
      <SpeedInsights />
    </AIConsultantProvider>
  );
}
