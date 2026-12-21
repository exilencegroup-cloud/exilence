import { MetadataRoute } from 'next'
import { blogPosts } from './data/blogPosts'
import { caseStudiesData } from './data/caseStudyData'
import { aiGuidePages, allIndustrySolutionPages } from './data/seoLandingPages'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://exilence.tech'
  // Fixed date so Google trusts lastmod. Bump it when page content actually changes.
  // (new Date() made every URL look updated on every crawl, so Google ignored it.)
  const lastModified = new Date('2026-12-21')

  const portfolioPages = [
    'ai-quick-commerce',
    'brandentify',
    'ai-crypto-exchange',
    'skillshot',
    'ai-clinical-scribe',
  ]

  const servicePages = [
    'dedicated-ai-software-development-team',
    'ai-development-company',
    'custom-software-development',
    'web-development-company',
    'ai-brand-digital-experience',
    'ai-automation',
    'ai-sales-automation',
    'business-process-automation',
    'ai-consulting',
    'ai-integration',
    'ai-product-architecture',
    'autonomous-agent-systems',
    'autonomous-growth-systems',
    'intelligence-decision-systems',
    'mobile-app-development-company',
    'ai-mobile-app-development',
    'n8n-automation',
    'revenue-acceleration',
  ]

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pilot`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/ai-automation-agency`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.94,
    },
    {
      url: `${baseUrl}/ai-sales-automation-agency`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.91,
    },
    ...servicePages.map((slug) => ({
      url: `${baseUrl}/services/${slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.82,
    })),
    {
      url: `${baseUrl}/industries`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...allIndustrySolutionPages.map((page) => ({
      url: `${baseUrl}/industries/${page.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.82,
    })),
    {
      url: `${baseUrl}/work`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...portfolioPages.map((slug) => ({
      url: `${baseUrl}/work/portfolio/${slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: `${baseUrl}/ai-automation-opportunity-finder`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.84,
    },
    ...Object.values(caseStudiesData).map((caseStudy) => ({
      url: `${baseUrl}/case-study/${caseStudy.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.72,
    })),
    {
      url: `${baseUrl}/ai-guides`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.78,
    },
    ...aiGuidePages.map((page) => ({
      url: `${baseUrl}/ai-guides/${page.slug}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.76,
    })),
    {
      url: `${baseUrl}/blog`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.78,
    },
    ...blogPosts.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt || post.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.76,
    })),
    {
      url: `${baseUrl}/contact`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ]
}

