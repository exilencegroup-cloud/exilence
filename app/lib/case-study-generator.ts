// Case study generator module for compatibility
export interface CaseStudy {
  id: string;
  title: string;
  description: string;
  category: string;
  client: string;
  results: string;
  image: string;
  featured: boolean;
  createdAt: Date;
}

export async function generateCaseStudies(count: number = 5): Promise<CaseStudy[]> {
  return await generateAllCaseStudies(count);
}

export async function generateAllCaseStudies(count: number = 5): Promise<CaseStudy[]> {
  // Mock case studies for compatibility
  return Array.from({ length: count }, (_, i) => ({
    id: `case-${i + 1}`,
    title: `Case Study ${i + 1}`,
    description: `Description for case study ${i + 1}`,
    category: 'Web Development',
    client: `Client ${i + 1}`,
    results: 'Results achieved successfully',
    image: `https://images.unsplash.com/photo-${i + 1}`,
    featured: i === 0,
    createdAt: new Date()
  }));
}

export async function saveCaseStudy(caseStudy: Omit<CaseStudy, 'id' | 'createdAt'>): Promise<CaseStudy> {
  const newCaseStudy: CaseStudy = {
    id: Math.random().toString(36),
    ...caseStudy,
    createdAt: new Date()
  };
  return newCaseStudy;
}
