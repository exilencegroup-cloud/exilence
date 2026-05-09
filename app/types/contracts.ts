/**
 * Unified Data Contracts - Single Source of Truth
 * This file defines all data structures used in the case study system
 */

// ===== CORE DATA TYPES =====

export interface ClientInfo {
  type: string;
  industry: string;
  location: string;
  size?: string;
}

export interface Metric {
  value: string;
  label: string;
}

export interface Testimonial {
  quote: string;
  author: string;
  company: string;
}

export interface UseCase {
  title: string;
  description: string;
  impact: string;
  icon?: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

// ===== SECTION DATA TYPES =====

export interface HeroData {
  h1: string;
  headline: string;
  subtext: string;
  clientInfo: ClientInfo;
  stats: Metric[];
}

export interface OverviewData {
  clientInfo: ClientInfo;
  results: Metric[];
}

export interface ProblemData {
  title: string;
  challenges: string[];
  description: string;
}

export interface SolutionData {
  title: string;
  description: string;
  components: UseCase[];
  keywords: string[];
  label: string;
}

export interface ImplementationData {
  title: string;
  phases: string[];
  description: string;
}

export interface UseCasesData {
  title: string;
  description: string;
  cases: UseCase[];
  label: string;
}

export interface ResultsData {
  title: string;
  description: string;
  metrics: Metric[];
  testimonial: Testimonial;
  label: string;
}

export interface TechStackData {
  title: string;
  technologies: string[];
  description: string;
}

export interface GlobalData {
  title: string;
  regions: string[];
  description: string;
}

export interface FAQData {
  title: string;
  description: string;
  faqs: FAQ[];
  label: string;
}

export interface FinalCTAData {
  title: string;
  subtitle: string;
  cta: string;
  description: string;
}

// ===== MAIN CASE STUDY TYPE =====

export interface CaseStudyData {
  slug: string;
  heroData: HeroData;
  overviewData: OverviewData;
  problemData: ProblemData;
  solutionData: SolutionData;
  implementationData: ImplementationData;
  useCasesData: UseCasesData;
  resultsData: ResultsData;
  techStackData: TechStackData;
  globalData: GlobalData;
  faqData: FAQData;
  finalCtaData: FinalCTAData;
  status?: string;
  created_at?: string;
  published_at?: string;
  ai_generated?: boolean;
}

// ===== FALLBACK CASE STUDY =====

export const FALLBACK_CASE_STUDY: CaseStudyData = {
  slug: 'fallback-case-study',
  heroData: {
    h1: 'AI Implementation',
    headline: 'AI-Powered Solution',
    subtext: 'Comprehensive AI system implementation',
    clientInfo: {
      type: 'Technology',
      industry: 'Software Development',
      location: 'Global',
      size: 'Enterprise'
    },
    stats: [
      { label: 'Efficiency', value: '85%' },
      { label: 'Accuracy', value: '98%' }
    ]
  },
  overviewData: {
    clientInfo: {
      type: 'Technology',
      industry: 'Software Development',
      location: 'Global'
    },
    results: [
      { label: 'Efficiency', value: '85%' },
      { label: 'Accuracy', value: '98%' }
    ]
  },
  problemData: {
    title: 'Implementation Challenge',
    challenges: ['Complex integration', 'Data consistency', 'Performance optimization'],
    description: 'Overcoming technical challenges in AI implementation'
  },
  solutionData: {
    title: 'AI Solution',
    description: 'Comprehensive AI solution implementation',
    components: [
      { title: 'Process Automation', description: 'Automated manual processes', impact: 'High', icon: 'automation' },
      { title: 'Data Analysis', description: 'Advanced data insights', impact: 'Medium', icon: 'analytics' }
    ],
    keywords: ['AI Solution', 'Automation', 'Business Intelligence'],
    label: 'Solution'
  },
  implementationData: {
    title: 'Implementation Process',
    phases: [
      'Discovery and Analysis',
      'Solution Design',
      'Development and Testing',
      'Deployment and Training',
      'Optimization and Support'
    ],
    description: 'Structured implementation process ensuring successful adoption and maximum impact.'
  },
  useCasesData: {
    title: 'AI Implementation Use Cases',
    description: 'Key applications of AI in this implementation',
    cases: [
      { title: 'Process Automation', description: 'Automated manual processes', impact: 'High', icon: 'automation' },
      { title: 'Data Analysis', description: 'Advanced data insights', impact: 'Medium', icon: 'analytics' }
    ],
    label: 'Use Cases'
  },
  resultsData: {
    title: 'Transformative Results',
    description: 'Measurable improvements across key performance indicators demonstrating the impact of AI implementation.',
    metrics: [
      { value: '95%', label: 'Efficiency Improvement' },
      { value: '60%', label: 'Cost Reduction' },
      { value: '30%', label: 'Time Savings' },
      { value: '99%', label: 'User Satisfaction' }
    ],
    testimonial: {
      quote: 'This AI solution has transformed our operations and delivered exceptional results.',
      author: 'CEO',
      company: 'Technology Company'
    },
    label: 'Results'
  },
  techStackData: {
    title: 'Technology Stack',
    technologies: [
      'Machine Learning',
      'Natural Language Processing',
      'Cloud Computing',
      'API Integration',
      'Data Analytics',
      'Automation Tools'
    ],
    description: 'Cutting-edge technology stack powering AI solution with scalability and reliability.'
  },
  globalData: {
    title: 'Global Impact',
    regions: [
      'North America',
      'Europe',
      'Asia Pacific',
      'Latin America'
    ],
    description: 'Successfully deployed across multiple regions with consistent performance and results.'
  },
  faqData: {
    title: 'Frequently Asked Questions',
    description: 'Common questions about our AI implementation process and solutions',
    faqs: [
      {
        question: 'How long does implementation typically take?',
        answer: 'Implementation timeline varies from 3-6 months depending on complexity and scope.'
      },
      {
        question: 'What is the typical ROI timeline?',
        answer: 'Most clients see ROI within 12 months, with some achieving positive returns in as little as 6 months.'
      },
      {
        question: 'How do you ensure data security and privacy?',
        answer: 'We implement enterprise-grade security measures including encryption, access controls, and compliance with data protection regulations.'
      },
      {
        question: 'What kind of training and support is provided?',
        answer: 'Comprehensive training programs and ongoing support ensure your team can maximize the value of the AI solution.'
      }
    ],
    label: 'FAQ'
  },
  finalCtaData: {
    title: 'Ready to Transform Your Business?',
    subtitle: 'Discover how AI can revolutionize your operations and drive exceptional growth',
    cta: 'Start Your AI Journey',
    description: 'Contact our team to learn how we can help you achieve similar results.'
  },
  status: 'published',
  created_at: undefined,
  published_at: undefined,
  ai_generated: false
};

// ===== VALIDATION UTILITIES =====

export function validateCaseStudyData(input: unknown): CaseStudyData {
  if (!input || typeof input !== 'object') {
    console.warn('Invalid case study data provided, using fallback');
    return FALLBACK_CASE_STUDY;
  }

  const data = input as Record<string, unknown>;

  try {
    return {
      slug: typeof data.slug === 'string' ? data.slug : 'unknown-case-study',
      heroData: {
        h1: typeof (data.heroData as any)?.h1 === 'string' ? (data.heroData as any).h1 : FALLBACK_CASE_STUDY.heroData.h1,
        headline: typeof (data.heroData as any)?.headline === 'string' ? (data.heroData as any).headline : FALLBACK_CASE_STUDY.heroData.headline,
        subtext: typeof (data.heroData as any)?.subtext === 'string' ? (data.heroData as any).subtext : FALLBACK_CASE_STUDY.heroData.subtext,
        clientInfo: {
          type: typeof (data.heroData as any)?.clientInfo?.type === 'string' ? (data.heroData.clientInfo as any).type : FALLBACK_CASE_STUDY.heroData.clientInfo.type,
          industry: typeof (data.heroData as any)?.clientInfo?.industry === 'string' ? (data.heroData.clientInfo as any).industry : FALLBACK_CASE_STUDY.heroData.clientInfo.industry,
          location: typeof (data.heroData as any)?.clientInfo?.location === 'string' ? (data.heroData.clientInfo as any).location : FALLBACK_CASE_STUDY.heroData.clientInfo.location,
          size: typeof (data.heroData as any)?.clientInfo?.size === 'string' ? (data.heroData.clientInfo as any).size : FALLBACK_CASE_STUDY.heroData.clientInfo.size
        },
        stats: Array.isArray((data.heroData as any)?.stats) && (data.heroData as any).stats.length > 0 ? (data.heroData as any).stats.slice(0, 3).map(item => ({
          value: typeof (item as any).value === 'string' ? (item as any).value : FALLBACK_CASE_STUDY.heroData.stats[0].value,
          label: typeof (item as any).label === 'string' ? (item as any).label : FALLBACK_CASE_STUDY.heroData.stats[0].label
        })) : FALLBACK_CASE_STUDY.heroData.stats
      },
      overviewData: {
        clientInfo: {
          type: typeof (data.overviewData as any)?.clientInfo?.type === 'string' ? (data.overviewData.clientInfo as any).type : FALLBACK_CASE_STUDY.overviewData.clientInfo.type,
          industry: typeof (data.overviewData as any)?.clientInfo?.industry === 'string' ? (data.overviewData.clientInfo as any).industry : FALLBACK_CASE_STUDY.overviewData.clientInfo.industry,
          location: typeof (data.overviewData as any)?.clientInfo?.location === 'string' ? (data.overviewData.clientInfo as any).location : FALLBACK_CASE_STUDY.overviewData.clientInfo.location
        },
        results: Array.isArray((data.overviewData as any)?.results) && (data.overviewData as any).results.length > 0 ? (data.overviewData as any).results.slice(0, 3).map(item => ({
          value: typeof (item as any).value === 'string' ? (item as any).value : FALLBACK_CASE_STUDY.overviewData.results[0].value,
          label: typeof (item as any).label === 'string' ? (item as any).label : FALLBACK_CASE_STUDY.overviewData.results[0].label
        })) : FALLBACK_CASE_STUDY.overviewData.results
      },
      problemData: {
        title: typeof (data.problemData as any)?.title === 'string' ? (data.problemData as any).title : FALLBACK_CASE_STUDY.problemData.title,
        challenges: Array.isArray((data.problemData as any)?.challenges) && (data.problemData as any).challenges.length > 0 ? (data.problemData as any).challenges.filter(item => typeof item === 'string').slice(0, 4) : FALLBACK_CASE_STUDY.problemData.challenges,
        description: typeof (data.problemData as any)?.description === 'string' ? (data.problemData as any).description : FALLBACK_CASE_STUDY.problemData.description
      },
      solutionData: {
        title: typeof (data.solutionData as any)?.title === 'string' ? (data.solutionData as any).title : FALLBACK_CASE_STUDY.solutionData.title,
        description: typeof (data.solutionData as any)?.description === 'string' ? (data.solutionData as any).description : FALLBACK_CASE_STUDY.solutionData.description,
        components: Array.isArray((data.solutionData as any)?.components) && (data.solutionData as any).components.length > 0 ? (data.solutionData as any).components.slice(0, 4).map(item => ({
          title: typeof (item as any).title === 'string' ? (item as any).title : FALLBACK_CASE_STUDY.solutionData.components[0].title,
          description: typeof (item as any).description === 'string' ? (item as any).description : FALLBACK_CASE_STUDY.solutionData.components[0].description,
          impact: typeof (item as any).impact === 'string' ? (item as any).impact : FALLBACK_CASE_STUDY.solutionData.components[0].impact,
          icon: typeof (item as any).icon === 'string' ? (item as any).icon : FALLBACK_CASE_STUDY.solutionData.components[0].icon
        })) : FALLBACK_CASE_STUDY.solutionData.components,
        keywords: Array.isArray((data.solutionData as any)?.keywords) && (data.solutionData as any).keywords.length > 0 ? (data.solutionData as any).keywords.filter(item => typeof item === 'string').slice(0, 4) : FALLBACK_CASE_STUDY.solutionData.keywords,
        label: typeof (data.solutionData as any)?.label === 'string' ? (data.solutionData.label as any).label : FALLBACK_CASE_STUDY.solutionData.label
      },
      implementationData: {
        title: typeof (data.implementationData as any)?.title === 'string' ? (data.implementationData as any).title : FALLBACK_CASE_STUDY.implementationData.title,
        phases: Array.isArray((data.implementationData as any)?.phases) && (data.implementationData as any).phases.length > 0 ? (data.implementationData as any).phases.filter(item => typeof item === 'string') : FALLBACK_CASE_STUDY.implementationData.phases,
        description: typeof (data.implementationData as any)?.description === 'string' ? (data.implementationData as any).description : FALLBACK_CASE_STUDY.implementationData.description
      },
      useCasesData: {
        title: typeof (data.useCasesData as any)?.title === 'string' ? (data.useCasesData as any).title : FALLBACK_CASE_STUDY.useCasesData.title,
        description: typeof (data.useCasesData as any)?.description === 'string' ? (data.useCasesData as any).description : FALLBACK_CASE_STUDY.useCasesData.description,
        cases: Array.isArray((data.useCasesData as any)?.cases) && (data.useCasesData as any).cases.length > 0 ? (data.useCasesData as any).cases.slice(0, 4).map(item => ({
          title: typeof (item as any).title === 'string' ? (item as any).title : FALLBACK_CASE_STUDY.useCasesData.cases[0].title,
          description: typeof (item as any).description === 'string' ? (item as any).description : FALLBACK_CASE_STUDY.useCasesData.cases[0].description,
          impact: typeof (item as any).impact === 'string' ? (item as any).impact : FALLBACK_CASE_STUDY.useCasesData.cases[0].impact,
          icon: typeof (item as any).icon === 'string' ? (item as any).icon : FALLBACK_CASE_STUDY.useCasesData.cases[0].icon
        })) : FALLBACK_CASE_STUDY.useCasesData.cases,
        label: typeof (data.useCasesData as any)?.label === 'string' ? (data.useCasesData.label as any).label : FALLBACK_CASE_STUDY.useCasesData.label
      },
      resultsData: {
        title: typeof (data.resultsData as any)?.title === 'string' ? (data.resultsData as any).title : FALLBACK_CASE_STUDY.resultsData.title,
        description: typeof (data.resultsData as any)?.description === 'string' ? (data.resultsData as any).description : FALLBACK_CASE_STUDY.resultsData.description,
        metrics: Array.isArray((data.resultsData as any)?.metrics) && (data.resultsData as any).metrics.length > 0 ? (data.resultsData as any).metrics.slice(0, 4).map(item => ({
          value: typeof (item as any).value === 'string' ? (item as any).value : FALLBACK_CASE_STUDY.resultsData.metrics[0].value,
          label: typeof (item as any).label === 'string' ? (item as any).label : FALLBACK_CASE_STUDY.resultsData.metrics[0].label
        })) : FALLBACK_CASE_STUDY.resultsData.metrics,
        testimonial: {
          quote: typeof (data.resultsData as any)?.testimonial?.quote === 'string' ? (data.resultsData.testimonial as any).quote : FALLBACK_CASE_STUDY.resultsData.testimonial.quote,
          author: typeof (data.resultsData as any)?.testimonial?.author === 'string' ? (data.resultsData.testimonial as any).author : FALLBACK_CASE_STUDY.resultsData.testimonial.author,
          company: typeof (data.resultsData as any)?.testimonial?.company === 'string' ? (data.resultsData.testimonial as any).company : FALLBACK_CASE_STUDY.resultsData.testimonial.company
        },
        label: typeof (data.resultsData as any)?.label === 'string' ? (data.resultsData.label as any).label : FALLBACK_CASE_STUDY.resultsData.label
      },
      techStackData: {
        title: typeof (data.techStackData as any)?.title === 'string' ? (data.techStackData as any).title : FALLBACK_CASE_STUDY.techStackData.title,
        technologies: Array.isArray((data.techStackData as any)?.technologies) && (data.techStackData as any).technologies.length > 0 ? (data.techStackData as any).technologies.filter(item => typeof item === 'string').slice(0, 6) : FALLBACK_CASE_STUDY.techStackData.technologies,
        description: typeof (data.techStackData as any)?.description === 'string' ? (data.techStackData as any).description : FALLBACK_CASE_STUDY.techStackData.description
      },
      globalData: {
        title: typeof (data.globalData as any)?.title === 'string' ? (data.globalData as any).title : FALLBACK_CASE_STUDY.globalData.title,
        regions: Array.isArray((data.globalData as any)?.regions) && (data.globalData as any).regions.length > 0 ? (data.globalData as any).regions.filter(item => typeof item === 'string').slice(0, 4) : FALLBACK_CASE_STUDY.globalData.regions,
        description: typeof (data.globalData as any)?.description === 'string' ? (data.globalData as any).description : FALLBACK_CASE_STUDY.globalData.description
      },
      faqData: {
        title: typeof (data.faqData as any)?.title === 'string' ? (data.faqData as any).title : FALLBACK_CASE_STUDY.faqData.title,
        description: typeof (data.faqData as any)?.description === 'string' ? (data.faqData as any).description : FALLBACK_CASE_STUDY.faqData.description,
        faqs: Array.isArray((data.faqData as any)?.faqs) && (data.faqData as any).faqs.length > 0 ? (data.faqData as any).faqs.slice(0, 4).map(item => ({
          question: typeof (item as any).question === 'string' ? (item as any).question : FALLBACK_CASE_STUDY.faqData.faqs[0].question,
          answer: typeof (item as any).answer === 'string' ? (item as any).answer : FALLBACK_CASE_STUDY.faqData.faqs[0].answer
        })) : FALLBACK_CASE_STUDY.faqData.faqs,
        label: typeof (data.faqData as any)?.label === 'string' ? (data.faqData.label as any).label : FALLBACK_CASE_STUDY.faqData.label
      },
      finalCtaData: {
        title: typeof (data.finalCtaData as any)?.title === 'string' ? (data.finalCtaData as any).title : FALLBACK_CASE_STUDY.finalCtaData.title,
        subtitle: typeof (data.finalCtaData as any)?.subtitle === 'string' ? (data.finalCtaData as any).subtitle : FALLBACK_CASE_STUDY.finalCtaData.subtitle,
        cta: typeof (data.finalCtaData as any)?.cta === 'string' ? (data.finalCtaData as any).cta : FALLBACK_CASE_STUDY.finalCtaData.cta,
        description: typeof (data.finalCtaData as any)?.description === 'string' ? (data.finalCtaData as any).description : FALLBACK_CASE_STUDY.finalCtaData.description
      },
      status: typeof data.status === 'string' ? data.status : FALLBACK_CASE_STUDY.status,
      created_at: typeof data.created_at === 'string' ? data.created_at : FALLBACK_CASE_STUDY.created_at,
      published_at: typeof data.published_at === 'string' ? data.published_at : FALLBACK_CASE_STUDY.published_at,
      ai_generated: Boolean(data.ai_generated)
    };
  } catch (error) {
    console.error('Error validating case study data:', error);
    return FALLBACK_CASE_STUDY;
  }
}
