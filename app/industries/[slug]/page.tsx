import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../sections/Footer";
import {
  allIndustrySolutionPages,
  getAllIndustrySolutionPage,
} from "../../data/seoLandingPages";
import { industrySupport } from "../../data/industrySupport";

const baseUrl = "https://exilence.tech";

interface IndustrySolutionPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return allIndustrySolutionPages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({
  params,
}: IndustrySolutionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getAllIndustrySolutionPage(slug);
  const support = industrySupport[slug];

  if (!page || !support) {
    return {
      title: "Industry AI Solution Not Found | Exilence",
    };
  }

  const url = `${baseUrl}/industries/${page.slug}`;

  return {
    title: `${page.keyword} | Exilence`,
    description: page.description,
    keywords: [
      page.keyword,
      ...page.outcomes,
      ...support.relatedServices.map((service) => service.label),
      "AI Automation Services",
      "AI Workflow Automation",
      "Enterprise AI Solutions",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${page.keyword} | Exilence`,
      description: page.description,
      url,
      type: "website",
      images: [
        {
          url: `${baseUrl}/exilence-og.png`,
          width: 1200,
          height: 630,
          alt: `${page.keyword} by Exilence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.keyword} | Exilence`,
      description: page.description,
      images: [`${baseUrl}/exilence-twitter.png`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function IndustrySolutionPage({
  params,
}: IndustrySolutionPageProps) {
  const { slug } = await params;
  const page = getAllIndustrySolutionPage(slug);
  const support = industrySupport[slug];

  if (!page || !support) {
    notFound();
  }

  const url = `${baseUrl}/industries/${page.slug}`;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Industries", item: `${baseUrl}/industries` },
      { "@type": "ListItem", position: 3, name: page.keyword, item: url },
    ],
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: page.keyword,
    description: page.description,
    provider: { "@type": "Organization", name: "Exilence", url: baseUrl },
    areaServed: "Global",
    serviceType: page.keyword,
    audience: { "@type": "Audience", audienceType: page.audience },
    url,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <main className="bg-[#0B0B0C] text-white">
        <section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 sm:px-10 lg:px-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(90,125,255,0.18),transparent_32%),radial-gradient(circle_at_75%_10%,rgba(255,255,255,0.08),transparent_28%)]" />
          <div className="relative mx-auto max-w-[1180px]">
            <Link href="/industries" className="mb-8 inline-flex text-sm font-medium text-white/70 transition-colors hover:text-white">
              Back to industries
            </Link>
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-white/50">Industry AI systems</p>
            <h1 className="max-w-4xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">{page.keyword}</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D4D4D8]">{page.description}</p>
            <div className="mt-8 flex flex-col gap-3 text-sm text-white/70 sm:flex-row sm:items-center">
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">{page.audience}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2">Built for automation, intelligence, and measurable ROI</span>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Why it matters</p>
              <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">AI systems that match how your industry actually operates.</h2>
            </div>
            <p className="text-lg leading-8 text-[#D4D4D8]">{page.intro}</p>
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.03] px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto max-w-[1180px]">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Common friction</p>
                <h2 className="mt-4 text-3xl font-semibold">Where AI removes drag</h2>
              </div>
              <div className="grid gap-3">
                {page.painPoints.map((point) => (
                  <div key={point} className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-4 text-[#D4D4D8]">{point}</div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto max-w-[1180px]">
            <div className="max-w-3xl">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">What we build</p>
              <h2 className="mt-4 text-3xl font-semibold sm:text-4xl">Practical AI systems, not generic tools.</h2>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {page.systems.map((system) => (
                <div key={system.title} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                  <h3 className="text-xl font-semibold">{system.title}</h3>
                  <p className="mt-4 leading-7 text-[#D4D4D8]">{system.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="border-y border-white/10 bg-white/[0.03] px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto grid max-w-[1180px] gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Workflow blueprint</p>
              <h2 className="mt-4 text-3xl font-semibold">Where AI fits inside the operating model</h2>
              <div className="mt-8 grid gap-3">
                {page.systems.map((system) => (
                  <div key={system.title} className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-4 text-[#D4D4D8]">{system.title}</div>
                ))}
              </div>
            </div>
            <div className="grid gap-8">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Common integrations</p>
                <div className="mt-5 grid gap-3">
                  {support.integrations.map((item) => (
                    <div key={item} className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-4 text-[#D4D4D8]">{item}</div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Design considerations</p>
                <div className="mt-5 grid gap-3">
                  {support.considerations.map((item) => (
                    <div key={item} className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-4 text-[#D4D4D8]">{item}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto max-w-[1180px]">
            <h2 className="text-3xl font-semibold">Business outcomes</h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {page.outcomes.map((outcome) => (
                <div key={outcome} className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-5 text-[#D4D4D8]">{outcome}</div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto grid max-w-[1180px] gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Relevant proof</p>
              {support.relatedCaseStudy ? (
                <>
                  <h2 className="mt-4 text-3xl font-semibold">{support.relatedCaseStudy.title}</h2>
                  <p className="mt-4 leading-8 text-[#D4D4D8]">{support.relatedCaseStudy.description}</p>
                  <Link href={support.relatedCaseStudy.href} className="mt-6 inline-flex rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-white/5">
                    View related case study
                  </Link>
                </>
              ) : null}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">Related services</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {support.relatedServices.map((service) => (
                  <Link key={service.href} href={service.href} className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white/80 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white">
                    {service.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section className="px-6 py-16 sm:px-10 lg:px-20">
          <div className="mx-auto max-w-[920px]">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">FAQ</p>
            <h2 className="mt-4 text-3xl font-semibold">Questions people ask</h2>
            <div className="mt-8 divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.03]">
              {page.faqs.map((faq) => (
                <div key={faq.question} className="p-6">
                  <h3 className="text-lg font-semibold">{faq.question}</h3>
                  <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 pb-20 sm:px-10 lg:px-20">
          <div className="mx-auto flex max-w-[1180px] flex-col gap-5 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-2xl font-semibold">Ready to map the right AI system?</p>
              <p className="mt-2 text-[#D4D4D8]">We will turn your workflows into a practical automation roadmap.</p>
            </div>
            <Link href="/contact" className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]">
              Build Your AI System
            </Link>
          </div>
        </section>
        <Footer />
      </main>
    </>
  );
}
