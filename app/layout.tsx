import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import LenisProvider from "./providers/LenisProvider";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import { requireValidEnvironment } from "./lib/config/validation";

// Validate environment at startup
requireValidEnvironment();

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  adjustFontFallback: false,
});

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://exilence.tech'),
  title: "AI Automation & AI Agent Development Company | Exilence",
  description: "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
  keywords: [
    "AI automation company",
    "AI agent development company",
    "custom AI development company",
    "AI automation services",
    "AI systems development",
    "business process automation with AI",
  ],
  icons: {
    icon: "/Exilence Mobile.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "AI Automation & AI Agent Development Company | Exilence",
    description: "Custom AI agents, workflow automation, and intelligent business systems built to reduce manual work and drive growth.",
    type: "website",
    url: "https://exilence.tech",
    siteName: "EXILENCE",
    images: [
      {
        url: "https://exilence.tech/exilence-og.png",
        width: 1200,
        height: 630,
        alt: "Exilence AI automation and AI agent development company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation & AI Agent Development Company | Exilence",
    description: "Custom AI agents, workflow automation, and intelligent business systems built for growth.",
    images: ["https://exilence.tech/exilence-twitter.png"],
  },
  alternates: {
    canonical: "https://exilence.tech",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* Preconnect to critical domains */}
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="preconnect" href="https://assets.calendly.com" />
        
        {/* Preconnect to Supabase */}
        <link rel="preconnect" href="https://*.supabase.co" />
        <link rel="dns-prefetch" href="https://*.supabase.co" />
        
        {/* Preload critical resources */}
        <link rel="preload" href="/logo.png" as="image" fetchPriority="high" />
        <link rel="preload" href="/agents/final/atom-final.png" as="image" fetchPriority="high" />
        
        {/* Prefetch likely navigation pages */}
        <link rel="prefetch" href="/services" />
        <link rel="prefetch" href="/work" />
        <link rel="prefetch" href="/contact" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Exilence",
              "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
              "url": "https://exilence.tech",
              "logo": "https://exilence.tech/logo.png",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+91-9313020476",
                "contactType": "sales",
                "email": "exilencegroup@gmail.com",
                "areaServed": ["USA", "Canada", "UK", "UAE", "Australia", "New Zealand", "Europe"]
              },
              "areaServed": [
                {
                  "@type": "Country",
                  "name": "United States"
                },
                {
                  "@type": "Country",
                  "name": "Canada"
                },
                {
                  "@type": "Country",
                  "name": "United Kingdom"
                },
                {
                  "@type": "Country",
                  "name": "United Arab Emirates"
                },
                {
                  "@type": "Country",
                  "name": "Australia"
                },
                {
                  "@type": "Country",
                  "name": "New Zealand"
                }
              ],
              "sameAs": [
                "https://www.linkedin.com/company/exilence",
                "https://twitter.com/exilence",
                "https://www.instagram.com/exilence"
              ]
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              "name": "Exilence",
              "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
              "url": "https://exilence.tech",
              "logo": "https://exilence.tech/logo.png",
              "contactPoint": {
                "@type": "ContactPoint",
                "telephone": "+91-9313020476",
                "contactType": "sales",
                "email": "exilencegroup@gmail.com",
                "areaServed": ["USA", "Canada", "UK", "UAE", "Australia", "New Zealand", "Europe"]
              },
              "areaServed": [
                {
                  "@type": "Country",
                  "name": "United States"
                },
                {
                  "@type": "Country",
                  "name": "Canada"
                },
                {
                  "@type": "Country",
                  "name": "United Kingdom"
                },
                {
                  "@type": "Country",
                  "name": "United Arab Emirates"
                },
                {
                  "@type": "Country",
                  "name": "Australia"
                },
                {
                  "@type": "Country",
                  "name": "New Zealand"
                }
              ],
              "serviceArea": {
                "@type": "GeoCircle",
                "geoMidpoint": {
                  "@type": "GeoCoordinates",
                  "latitude": "40.7128",
                  "longitude": "-74.0060"
                },
                "geoRadius": "10000000"
              },
              "sameAs": [
                "https://www.linkedin.com/company/exilence",
                "https://twitter.com/exilence",
                "https://www.instagram.com/exilence"
              ]
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Exilence - USA",
              "description": "AI automation company building AI agents, workflow automation, and intelligent business systems.",
              "url": "https://exilence.tech",
              "telephone": "+91-9313020476",
              "email": "exilencegroup@gmail.com",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "US"
              },
              "areaServed": {
                "@type": "Country",
                "name": "United States"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Exilence - UK",
              "description": "AI automation company building AI agents, workflow automation, and intelligent business systems.",
              "url": "https://exilence.tech",
              "telephone": "+91-9313020476",
              "email": "exilencegroup@gmail.com",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "GB"
              },
              "areaServed": {
                "@type": "Country",
                "name": "United Kingdom"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Exilence - UAE",
              "description": "AI automation company building AI agents, workflow automation, and intelligent business systems.",
              "url": "https://exilence.tech",
              "telephone": "+91-9313020476",
              "email": "exilencegroup@gmail.com",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "AE"
              },
              "areaServed": {
                "@type": "Country",
                "name": "United Arab Emirates"
              }
            })
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              "name": "Exilence - India",
              "description": "AI automation company building AI agents, workflow automation, and intelligent business systems.",
              "url": "https://exilence.tech",
              "telephone": "+91-9313020476",
              "email": "exilencegroup@gmail.com",
              "address": {
                "@type": "PostalAddress",
                "addressCountry": "IN"
              },
              "areaServed": {
                "@type": "Country",
                "name": "India"
              }
            })
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`} suppressHydrationWarning>
        <ServiceWorkerRegister />
        <LenisProvider>
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
