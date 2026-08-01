import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Footer from "../sections/Footer";
import { blogPosts } from "../data/blogPosts";

const baseUrl = "https://exilence.tech";

export const metadata: Metadata = {
  title: "AI Automation Blog | Exilence",
  description:
    "Practical AI automation articles, comparisons, and implementation guides for businesses building AI agents, automation systems, and intelligent workflows.",
  alternates: {
    canonical: `${baseUrl}/blog`,
  },
  openGraph: {
    title: "AI Automation Blog | Exilence",
    description:
      "Practical AI automation articles, comparisons, and implementation guides for businesses building AI systems.",
    url: `${baseUrl}/blog`,
    type: "website",
    images: [
      {
        url: `${baseUrl}/exilence-og.png`,
        width: 1200,
        height: 630,
        alt: "Exilence AI Automation Blog",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Automation Blog | Exilence",
    description:
      "Practical AI automation articles, comparisons, and implementation guides for businesses building AI systems.",
    images: [`${baseUrl}/exilence-twitter.png`],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function BlogIndexPage() {
  const sortedPosts = [...blogPosts].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  const featured = sortedPosts[0];

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white">
      <section className="relative overflow-hidden border-b border-white/10 px-6 pb-16 pt-32 sm:px-10 lg:px-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(64,224,208,0.18),transparent_26%),radial-gradient(circle_at_82%_20%,rgba(255,255,255,0.08),transparent_28%)]" />
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
        }} />
        <div className="relative mx-auto max-w-[1160px]">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.24em] text-[#40E0D0]">
            Exilence blog
          </p>
          <h1 className="max-w-5xl text-4xl font-semibold leading-tight sm:text-5xl lg:text-7xl">
            AI automation thinking for operators building real systems.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#D4D4D8]">
            Comparisons, implementation guides, and practical decision frameworks
            for businesses adopting AI agents, workflow automation, and custom AI
            products.
          </p>
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10 lg:px-20">
        <div className="mx-auto max-w-[1160px]">
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/45">
                Featured
              </p>
              <h2 className="mt-3 text-3xl font-semibold">Latest article</h2>
            </div>
            <p className="text-sm text-white/45">{blogPosts.length} articles published</p>
          </div>

          <Link
            href={`/blog/${featured.slug}`}
            className="group grid gap-8 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-[#40E0D0]/40 hover:bg-white/[0.06] lg:grid-cols-[0.85fr_1.15fr] lg:p-8"
          >
            <div className="relative min-h-[260px] overflow-hidden rounded-lg border border-white/10 bg-[#101414] p-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(64,224,208,0.26),transparent_34%)]" />
              <div className="absolute bottom-8 left-8 right-8">
                <p className="text-sm uppercase tracking-[0.22em] text-[#40E0D0]">
                  {featured.category}
                </p>
                <p className="mt-5 text-5xl font-semibold tracking-tight text-white/95">
                  EXILENCE
                </p>
                <p className="mt-3 text-sm text-white/55">
                  AI systems, automation, and digital products
                </p>
              </div>
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-sm text-white/45">
                  <span>{featured.publishedAt}</span>
                  <span className="h-1 w-1 rounded-full bg-white/30" />
                  <span>{featured.readTime}</span>
                </div>
                <h3 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">
                  {featured.title}
                </h3>
                <p className="mt-5 max-w-2xl leading-8 text-[#D4D4D8]">
                  {featured.excerpt}
                </p>
              </div>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#40E0D0]">
                Read article
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </span>
            </div>
          </Link>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {sortedPosts.slice(1).map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-white/25 hover:bg-white/[0.06]"
              >
                <p className="text-sm uppercase tracking-[0.18em] text-white/45">
                  {post.category}
                </p>
                <h2 className="mt-4 text-2xl font-semibold">{post.title}</h2>
                <p className="mt-4 leading-7 text-[#D4D4D8]">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
