import type { Metadata } from "next";

import ServiceSeoPage from "../../components/ServiceSeoPage";
import { serviceSeoPages } from "../../data/serviceSeoPages";

const config = serviceSeoPages["mobile-app-development-company"];

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  keywords: config.keywords,
  alternates: {
    canonical: `https://exilence.tech/services/${config.slug}`,
  },
  openGraph: {
    title: config.metaTitle,
    description: config.metaDescription,
    url: `https://exilence.tech/services/${config.slug}`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: config.metaTitle,
    description: config.metaDescription,
  },
};

export default function MobileAppDevelopmentCompanyPage() {
  return <ServiceSeoPage config={config} />;
}
