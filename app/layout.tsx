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
  title: "AI Automation Company for Custom AI Agents & Workflows | Exilence",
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
    icon: [{ url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: "/brand/apple-touch-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    title: "AI Automation Company for Custom AI Agents & Workflows | Exilence",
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
    title: "AI Automation Company for Custom AI Agents & Workflows | Exilence",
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
        {/* New "Pick your bottleneck" intro: cover the homepage before React draws on a first visit (gives up after 4s if intro.js can't load) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.EXI_INTRO={base:'/intro/',logo:'/logo.png'};try{var d=document.documentElement;if(location.pathname==='/'&&(/[?&]intro=1/.test(location.search)||(!localStorage.getItem('exilence-intro-seen-v1')&&!matchMedia('(prefers-reduced-motion: reduce)').matches))){d.classList.add('exi-intro-on');setTimeout(function(){if(!document.querySelector('.exi'))d.classList.remove('exi-intro-on')},4000)}}catch(e){}`,
          }}
        />
        <style
          dangerouslySetInnerHTML={{
            __html: `html.exi-intro-on::after{content:"";position:fixed;inset:0;z-index:2147482999;background:#0b0b0c}`,
          }}
        />
        <link rel="stylesheet" href="/intro/intro.css?v=1" />
        <link rel="preload" href="/logo.png" as="image" />
        {/* Images below the fold come from Unsplash; a cheap DNS lookup is enough */}
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        {/* Loader robot is the LCP image; must match the exact URL used in WebsiteLoader */}
        <link rel="preload" href="/agents/final/atom-final.webp" as="image" type="image/webp" fetchPriority="high" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              "name": "Exilence",
              "description": "Exilence designs and deploys custom AI agents, workflow automation, and intelligent business systems that help companies reduce manual work, improve decisions, and accelerate growth.",
              "url": "https://exilence.tech",
              "@id": "https://exilence.tech/#organization",
              "logo": "https://exilence.tech/logo.png",
              "foundingDate": "2020",
              "slogan": "AI automation and AI agent development",
              "knowsAbout": [
                "AI automation",
                "AI agent development",
                "Agentic AI",
                "n8n workflow automation",
                "Business process automation",
                "AI integration",
                "AI consulting",
                "AI sales automation",
                "Custom software development",
                "Mobile app development"
              ],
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
                "https://www.linkedin.com/company/exilencegroups/",
                "https://www.instagram.com/exilencegroups/"
              ]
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
