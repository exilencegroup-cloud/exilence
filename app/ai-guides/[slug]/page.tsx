import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Footer from "../../sections/Footer";
import { aiGuidePages, aiGuideRelatedResources, getAiGuidePage } from "../../data/seoLandingPages";
import { AI_GUIDES_PUBLISHED_AT, AI_GUIDES_UPDATED_AT } from "../../data/aiGuideEnhancements";

const baseUrl = "https://exilence.tech";

interface AiGuidePageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return aiGuidePages.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({
  params,
}: AiGuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getAiGuidePage(slug);

  if (!page) {
    return {
      title: "AI Guide Not Found | Exilence",
    };
  }

  const url = `${baseUrl}/ai-guides/${page.slug}`;

  return {
    title: `${page.question} | Exilence AI Guide`,
    description: page.description,
    keywords: [
      page.question,
      page.title,
      "AI Automation Services",
      "Business Process Automation Services",
      "AI Consulting Services",
      "AI Workflow Automation",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: `${page.question} | Exilence AI Guide`,
      description: page.description,
      url,
      type: "article",
      images: [
        {
          url: `${baseUrl}/exilence-og.png`,
          width: 1200,
          height: 630,
          alt: `${page.question} - Exilence AI Guide`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.question} | Exilence AI Guide`,
      description: page.description,
      images: [`${baseUrl}/exilence-twitter.png`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function AiGuidePage({ params }: AiGuidePageProps) {
  const { slug } = await params;
  const page = getAiGuidePage(slug);

  if (!page) {
    notFound();
  }

  const url = `${baseUrl}/ai-guides/${page.slug}`;
  const relatedResources = aiGuideRelatedResources[page.slug] ?? [];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "AI Guides",
        item: `${baseUrl}/ai-guides`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: page.question,
        item: url,
      },
    ],
  };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: page.question,
    description: page.description,
    datePublished: AI_GUIDES_PUBLISHED_AT,
    dateModified: AI_GUIDES_UPDATED_AT,
    inLanguage: "en",
    // Marks the question and short answer for voice assistants and answer engines.
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='question']", "[data-speakable='answer']"],
    },
    author: {
      "@type": "Organization",
      name: "Exilence",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Exilence",
      logo: {
        "@type": "ImageObject",
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: url,
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <main className="bg-[#0B0B0C] text-white">
        <article>
          <section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 sm:px-10 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(255,255,255,0.1),transparent_26%),radial-gradient(circle_at_80%_20%,rgba(58,117,255,0.16),transparent_30%)]" />
            <div className="relative mx-auto max-w-[1020px]">
              <Link
                href="/services"
                className="mb-8 inline-flex text-sm font-medium text-white/70 transition-colors hover:text-white"
              >
                Back to services
              </Link>
              <p className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-white/50">
                AI automation guide
              </p>
              <h1 data-speakable="question" className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
                {page.question}
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D4D4D8]">
                {page.description}
              </p>
            </div>
          </section>

          <section className="px-6 py-14 sm:px-10 lg:px-20">
            <div className="mx-auto grid max-w-[1020px] gap-8 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Short answer
                </p>
                <h2 className="mt-4 text-3xl font-semibold">{page.title}</h2>
              </div>
              <p data-speakable="answer" className="text-lg leading-8 text-[#D4D4D8]">{page.summary}</p>
            </div>
          </section>

          <section className="border-y border-white/10 bg-white/[0.03] px-6 py-14 sm:px-10 lg:px-20">
            <div className="mx-auto max-w-[1020px]">
              <div className="grid gap-5">
                {page.sections.map((section) => (
                  <section
                    key={section.heading}
                    className="rounded-lg border border-white/10 bg-[#0B0B0C]/70 p-6"
                  >
                    <h2 className="text-2xl font-semibold">{section.heading}</h2>
                    <p className="mt-4 leading-8 text-[#D4D4D8]">
                      {section.body}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          </section>

          <section className="px-6 py-14 sm:px-10 lg:px-20">
            <div className="mx-auto max-w-[1020px]">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                Implementation path
              </p>
              <h2 className="mt-4 text-3xl font-semibold">
                What to do next
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {page.actionSteps.map((step, index) => (
                  <div
                    key={step}
                    className="rounded-lg border border-white/10 bg-white/[0.04] p-5"
                  >
                    <span className="text-sm font-semibold text-white/45">
                      0{index + 1}
                    </span>
                    <p className="mt-3 leading-7 text-[#D4D4D8]">{step}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="border-y border-white/10 bg-white/[0.03] px-6 py-14 sm:px-10 lg:px-20">
            <div className="mx-auto max-w-[920px]">
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                FAQ
              </p>
              <h2 className="mt-4 text-3xl font-semibold">Related questions</h2>
              <div className="mt-8 divide-y divide-white/10 rounded-lg border border-white/10 bg-[#0B0B0C]/70">
                {page.faqs.map((faq) => (
                  <div key={faq.question} className="p-6">
                    <h3 className="text-lg font-semibold">{faq.question}</h3>
                    <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {relatedResources.length > 0 && (
            <section className="px-6 pt-14 sm:px-10 lg:px-20">
              <div className="mx-auto max-w-[1020px]">
                <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                  Related
                </p>
                <h2 className="mt-4 text-3xl font-semibold">Keep exploring</h2>
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {relatedResources.map((resource) => (
                    <Link
                      key={resource.href}
                      href={resource.href}
                      className="rounded-lg border border-white/10 bg-white/[0.04] p-5 font-medium leading-7 text-[#D4D4D8] transition-colors hover:border-white/25 hover:text-white"
                    >
                      {resource.label} →
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="px-6 py-16 sm:px-10 lg:px-20">
            <div className="mx-auto flex max-w-[1020px] flex-col gap-5 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-2xl font-semibold">
                  Want this mapped to your business?
                </p>
                <p className="mt-2 text-[#D4D4D8]">
                  Exilence can turn the guide into a practical AI roadmap.
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]"
              >
                Talk to Exilence
              </Link>
            </div>
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
