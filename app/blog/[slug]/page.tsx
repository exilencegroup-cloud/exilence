import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import Footer from "../../sections/Footer";
import { blogPosts, getBlogPost } from "../../data/blogPosts";

const baseUrl = "https://exilence.tech";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    return {
      title: "Blog Post Not Found | Exilence",
    };
  }

  const url = `${baseUrl}/blog/${post.slug}`;

  return {
    title: post.seoTitle,
    description: post.description,
    keywords: [
      post.primaryKeyword,
      ...(post.supportingKeywords ?? []),
      "AI Automation Services",
      "AI Automation Companies",
      "AI Agent Development",
      "Business Process Automation",
      "AI Consulting Services",
    ],
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.seoTitle,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: ["Exilence"],
      images: [
        {
          url: `${baseUrl}/exilence-og.png`,
          width: 1200,
          height: 630,
          alt: `${post.title} - Exilence`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.description,
      images: [`${baseUrl}/exilence-twitter.png`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const url = `${baseUrl}/blog/${post.slug}`;
  const isGuide = post.articleType === "guide";
  const tableOfContents = isGuide
    ? [
        ...(post.sections ?? []).map((section) => ({
          id: section.id,
          label: section.label,
        })),
        { id: "faq", label: "FAQ" },
      ]
    : [
        { id: "selection", label: "Selection criteria" },
        { id: "companies", label: "Top companies" },
        { id: "comparison", label: "Comparison table" },
        { id: "choose", label: "How to choose" },
        { id: "benefits", label: "Benefits" },
        { id: "faq", label: "FAQ" },
      ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: `${baseUrl}/exilence-og.png`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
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
    mainEntity: post.faqs.map((faq) => ({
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
          <section className="relative min-h-[82vh] overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 sm:px-10 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_22%_18%,rgba(64,224,208,0.18),transparent_28%),radial-gradient(circle_at_78%_18%,rgba(255,255,255,0.08),transparent_28%)]" />
            <div className="absolute inset-0 opacity-[0.04]" style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)",
              backgroundSize: "92px 92px",
            }} />
            <div className="relative mx-auto max-w-[1120px]">
              <Link
                href="/blog"
                className="mb-8 inline-flex text-sm font-medium text-white/65 transition-colors hover:text-white"
              >
                Back to blog
              </Link>
              <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-[#40E0D0]">
                {post.heroKicker}
              </p>
              <h1 className="max-w-5xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
                {post.title}
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D4D4D8]">
                {post.description}
              </p>
              <div className="mt-8 flex flex-wrap gap-3 text-sm text-white/55">
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
                  {post.category}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
                  {post.readTime}
                </span>
                <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2">
                  Updated {post.updatedAt}
                </span>
              </div>
            </div>
          </section>

          <section className="px-6 py-14 sm:px-10 lg:px-20">
            <div className="mx-auto grid max-w-[1120px] gap-10 lg:grid-cols-[280px_minmax(0,1fr)]">
              <aside className="hidden lg:block">
                <div className="sticky top-28 rounded-lg border border-white/10 bg-white/[0.04] p-5">
                  <p className="text-sm font-semibold text-white">Table of contents</p>
                  <nav className="mt-4 flex flex-col gap-3">
                    {tableOfContents.map((item) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        className="text-sm text-white/55 transition-colors hover:text-[#40E0D0]"
                      >
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </div>
              </aside>

              <div className="min-w-0">
                <section className="space-y-5 text-lg leading-8 text-[#D4D4D8]">
                  {post.intro.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </section>

                {isGuide ? (
                  <>
                    {(post.sections ?? []).map((section) => (
                      <section key={section.id} id={section.id} className="mt-16 scroll-mt-28">
                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                          {section.label}
                        </p>
                        <h2 className="mt-4 text-3xl font-semibold">{section.heading}</h2>
                        {section.intro && (
                          <div className="mt-5 space-y-5 leading-8 text-[#D4D4D8]">
                            {section.intro.map((paragraph) => (
                              <p key={paragraph}>{paragraph}</p>
                            ))}
                          </div>
                        )}
                        {section.bullets && (
                          <div className="mt-7 grid gap-3 sm:grid-cols-2">
                            {section.bullets.map((item) => (
                              <div
                                key={item}
                                className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4"
                              >
                                <Check className="mt-1 h-4 w-4 flex-none text-[#40E0D0]" />
                                <span className="text-sm leading-6 text-[#D4D4D8]">{item}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {section.cards && (
                          <div className="mt-8 grid gap-5 md:grid-cols-2">
                            {section.cards.map((card) => (
                              <div
                                key={card.title}
                                className="rounded-lg border border-white/10 bg-white/[0.04] p-6"
                              >
                                <h3 className="text-xl font-semibold">{card.title}</h3>
                                <p className="mt-4 leading-7 text-[#D4D4D8]">{card.body}</p>
                              </div>
                            ))}
                          </div>
                        )}
                        {section.table && (
                          <div className="mt-8 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
                            <div className="overflow-x-auto">
                              <table className="w-full min-w-[760px]">
                                <thead>
                                  <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.16em] text-white/45">
                                    {section.table.columns.map((column) => (
                                      <th key={column} className="px-5 py-4">
                                        {column}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10 text-sm text-[#D4D4D8]">
                                  {section.table.rows.map((row) => (
                                    <tr key={row.join("-")} className="hover:bg-white/[0.03]">
                                      {row.map((cell, index) => (
                                        <td
                                          key={`${row.join("-")}-${cell}-${index}`}
                                          className={`px-5 py-4 ${index === 0 ? "font-semibold text-white" : ""}`}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </section>
                    ))}

                    <section id="faq" className="mt-16 scroll-mt-28">
                      <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                        FAQ
                      </p>
                      <h2 className="mt-4 text-3xl font-semibold">Frequently asked questions</h2>
                      <div className="mt-8 divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.04]">
                        {post.faqs.map((faq) => (
                          <div key={faq.question} className="p-6">
                            <h3 className="text-lg font-semibold">{faq.question}</h3>
                            <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {post.finalThoughts && (
                      <section className="mt-16 rounded-lg border border-white/10 bg-white/[0.04] p-6">
                        <h2 className="text-3xl font-semibold">Final thoughts</h2>
                        <div className="mt-6 space-y-5 leading-8 text-[#D4D4D8]">
                          {post.finalThoughts.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}
                        </div>
                      </section>
                    )}

                    <section className="mt-16 grid gap-8 rounded-lg border border-[#40E0D0]/25 bg-[#40E0D0]/[0.06] p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                      <div>
                        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#40E0D0]">
                          {post.cta?.kicker ?? "Next step"}
                        </p>
                        <h2 className="mt-3 text-3xl font-semibold">
                          {post.cta?.heading ?? "Want an AI automation roadmap?"}
                        </h2>
                        <p className="mt-4 max-w-2xl leading-7 text-[#D4D4D8]">
                          {post.cta?.body ??
                            "Exilence can help identify the workflows with the highest automation ROI and turn them into practical AI systems."}
                        </p>
                      </div>
                      <Link
                        href={post.cta?.href ?? "/contact"}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]"
                      >
                        {post.cta?.label ?? "Book a Strategy Call"}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </section>
                  </>
                ) : (
                  <>
                <section id="selection" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    Method
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">How we selected these companies</h2>
                  <p className="mt-5 leading-8 text-[#D4D4D8]">
                    This comparison is based on publicly available information and
                    focuses on practical evaluation criteria for business buyers.
                    The companies are listed for informational purposes and are not
                    ranked in a specific order. Disclosure: this guide is published by
                    Exilence, which is one of the companies listed.
                  </p>
                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {(post.selectionCriteria ?? []).map((item) => (
                      <div key={item} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4">
                        <Check className="mt-1 h-4 w-4 flex-none text-[#40E0D0]" />
                        <span className="text-sm leading-6 text-[#D4D4D8]">{item}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section id="companies" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    Providers
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">Top AI automation companies</h2>
                  <div className="mt-8 grid gap-5">
                    {(post.companies ?? []).map((company, index) => (
                      <section
                        key={company.name}
                        className="rounded-lg border border-white/10 bg-white/[0.04] p-6"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-sm font-semibold text-[#40E0D0]">
                              {String(index + 1).padStart(2, "0")}
                            </p>
                            <h3 className="mt-2 text-2xl font-semibold">{company.name}</h3>
                          </div>
                          <p className="max-w-md text-sm leading-6 text-white/60">
                            <span className="font-semibold text-white/80">Best for:</span>{" "}
                            {company.bestFor}
                          </p>
                        </div>
                        <p className="mt-5 leading-8 text-[#D4D4D8]">{company.description}</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          {company.strengths.map((strength) => (
                            <span
                              key={strength}
                              className="rounded-full border border-white/10 bg-[#0B0B0C]/70 px-3 py-1 text-xs text-white/65"
                            >
                              {strength}
                            </span>
                          ))}
                        </div>
                        {company.industries && (
                          <div className="mt-5 border-t border-white/10 pt-5">
                            <p className="text-sm font-medium text-white/60">Ideal industries</p>
                            <p className="mt-2 text-sm leading-6 text-[#D4D4D8]">
                              {company.industries.join(", ")}
                            </p>
                          </div>
                        )}
                      </section>
                    ))}
                  </div>
                </section>

                <section id="comparison" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    Comparison
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">Comparison table</h2>
                  <div className="mt-8 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[820px]">
                        <thead>
                          <tr className="border-b border-white/10 text-left text-xs uppercase tracking-[0.16em] text-white/45">
                            <th className="px-5 py-4">Company</th>
                            <th className="px-5 py-4">Best for</th>
                            <th className="px-5 py-4">AI agents</th>
                            <th className="px-5 py-4">Custom dev</th>
                            <th className="px-5 py-4">Enterprise</th>
                            <th className="px-5 py-4">SMB</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/10 text-sm text-[#D4D4D8]">
                          {(post.comparisonRows ?? []).map((row) => (
                            <tr key={row.company} className="hover:bg-white/[0.03]">
                              <td className="px-5 py-4 font-semibold text-white">{row.company}</td>
                              <td className="px-5 py-4">{row.bestFor}</td>
                              <td className="px-5 py-4">{row.aiAgents}</td>
                              <td className="px-5 py-4">{row.customDevelopment}</td>
                              <td className="px-5 py-4">{row.enterprise}</td>
                              <td className="px-5 py-4">{row.smb}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </section>

                <section id="choose" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    Buyer guide
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">How to choose an AI automation company</h2>
                  <div className="mt-8 grid gap-5 md:grid-cols-2">
                    {(post.chooserQuestions ?? []).map((item) => (
                      <div key={item.heading} className="rounded-lg border border-white/10 bg-white/[0.04] p-6">
                        <h3 className="text-xl font-semibold">{item.heading}</h3>
                        <p className="mt-4 leading-7 text-[#D4D4D8]">{item.body}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section id="benefits" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    Outcomes
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">Benefits of AI automation</h2>
                  <div className="mt-8 grid gap-3 sm:grid-cols-2">
                    {(post.benefits ?? []).map((benefit) => (
                      <div key={benefit} className="flex gap-3 rounded-lg border border-white/10 bg-white/[0.04] p-4">
                        <Check className="mt-1 h-4 w-4 flex-none text-[#40E0D0]" />
                        <span className="leading-7 text-[#D4D4D8]">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section id="faq" className="mt-16 scroll-mt-28">
                  <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                    FAQ
                  </p>
                  <h2 className="mt-4 text-3xl font-semibold">Frequently asked questions</h2>
                  <div className="mt-8 divide-y divide-white/10 rounded-lg border border-white/10 bg-white/[0.04]">
                    {post.faqs.map((faq) => (
                      <div key={faq.question} className="p-6">
                        <h3 className="text-lg font-semibold">{faq.question}</h3>
                        <p className="mt-3 leading-7 text-[#D4D4D8]">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="mt-16 rounded-lg border border-white/10 bg-white/[0.04] p-6">
                  <h2 className="text-3xl font-semibold">Final thoughts</h2>
                  <div className="mt-6 space-y-5 leading-8 text-[#D4D4D8]">
                    {(post.finalThoughts ?? []).map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>

                <section className="mt-16 grid gap-8 rounded-lg border border-[#40E0D0]/25 bg-[#40E0D0]/[0.06] p-6 lg:grid-cols-[1fr_auto] lg:items-center">
                  <div>
                    <p className="text-sm font-medium uppercase tracking-[0.18em] text-[#40E0D0]">
                      Next step
                    </p>
                    <h2 className="mt-3 text-3xl font-semibold">Want an AI automation roadmap?</h2>
                    <p className="mt-4 max-w-2xl leading-7 text-[#D4D4D8]">
                      Exilence can help identify the workflows with the highest
                      automation ROI and turn them into practical AI systems.
                    </p>
                  </div>
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#0B0B0C] transition-transform hover:scale-[1.02]"
                  >
                    Book a Strategy Call
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </section>
                  </>
                )}

                <section className="mt-14">
                  <h2 className="text-2xl font-semibold">Related resources</h2>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {post.relatedResources.map((resource) => (
                      <Link
                        key={resource.href}
                        href={resource.href}
                        className="group flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] p-4 text-sm text-[#D4D4D8] transition-colors hover:border-white/25 hover:text-white"
                      >
                        {resource.label}
                        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                      </Link>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </section>
        </article>
        <Footer />
      </main>
    </>
  );
}
