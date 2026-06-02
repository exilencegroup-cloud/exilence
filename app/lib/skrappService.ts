/**
 * Skrapp API Service - Lead Generation Integration
 * Replaces Apollo.io with cost-effective solution
 */

export interface SkrappLead {
  email: string;
  first_name: string;
  last_name: string;
  company?: string;
  confidence_score?: number;
  position?: string;
  linkedin_url?: string;
}

interface SkrappSearchResult {
  data: SkrappLead[];
  total: number;
  page: number;
  per_page: number;
}

interface SkrappSearchParams {
  domain?: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  page?: number;
  per_page?: number;
}

/**
 * Search for leads using Skrapp API
 */
export async function searchLeads(params: SkrappSearchParams): Promise<SkrappSearchResult> {
  const apiKey = process.env.SKRAPP_API_KEY;
  
  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Skrapp API key is not configured');
    }

    // Return mock data for testing
    console.log('🔧 Using mock Skrapp search data for testing');
    return {
      data: [
        {
          email: 'john@saascompany.com',
          first_name: 'John',
          last_name: 'Doe',
          company: params.company || 'SaaS Company',
          confidence_score: 95,
          position: 'CEO',
          linkedin_url: 'https://linkedin.com/in/johndoe'
        },
        {
          email: 'jane@saascompany.com',
          first_name: 'Jane',
          last_name: 'Smith',
          company: params.company || 'SaaS Company',
          confidence_score: 92,
          position: 'CTO',
          linkedin_url: 'https://linkedin.com/in/janesmith'
        }
      ],
      total: 2,
      page: 1,
      per_page: 50
    };
  }

  try {
    // Build query parameters
    const queryParams = new URLSearchParams();
    
    if (params.domain) queryParams.append('domain', params.domain);
    if (params.first_name) queryParams.append('firstName', params.first_name);
    if (params.last_name) queryParams.append('lastName', params.last_name);
    if (params.company) queryParams.append('company', params.company);
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.per_page) queryParams.append('limit', params.per_page.toString());

    const url = `https://api.skrapp.io/api/v2/emails?${queryParams.toString()}`;
    
    console.log('🔍 Searching leads with Skrapp:', { url, params });

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Skrapp API error:', response.status, errorText);
      throw new Error(`Skrapp API error: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    console.log('✅ Skrapp search successful:', { total: result.total, leads: result.data?.length || 0 });
    
    return result;
  } catch (error) {
    console.error('❌ Skrapp search failed:', error);
    throw error;
  }
}

/**
 * Search leads by company domain
 */
export async function searchLeadsByDomain(domain: string, limit: number = 50): Promise<SkrappSearchResult> {
  return searchLeads({
    domain,
    per_page: limit,
    page: 1
  });
}

/**
 * Search leads by company name
 */
export async function searchLeadsByCompany(company: string, limit: number = 50): Promise<SkrappSearchResult> {
  return searchLeads({
    company,
    per_page: limit,
    page: 1
  });
}

/**
 * Verify email using Skrapp
 */
export async function verifyEmail(email: string): Promise<{ email: string; status: string; score: number }> {
  const apiKey = process.env.SKRAPP_API_KEY;
  
  if (!apiKey) {
    throw new Error('Skrapp API key not configured');
  }

  try {
    const url = `https://api.skrapp.io/api/v2/verify?email=${encodeURIComponent(email)}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Skrapp verification error: ${response.status}`);
    }

    const result = await response.json();
    console.log('✅ Email verified:', { email, status: result.status, score: result.score });
    
    return result;
  } catch (error) {
    console.error('❌ Email verification failed:', error);
    throw error;
  }
}

/**
 * Get account information and credits
 */
export async function getAccountInfo(): Promise<{ credits: number; plan: string; email: string }> {
  const apiKey = process.env.SKRAPP_API_KEY;
  
  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Skrapp API key is not configured');
    }

    // Return mock data for testing
    console.log('🔧 Using mock Skrapp data for testing');
    return {
      credits: 1000,
      plan: 'Professional',
      email: 'test@exilence.tech'
    };
  }

  try {
    const url = 'https://api.skrapp.io/api/v2/account';
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Skrapp account error: ${response.status}`);
    }

    const result = await response.json();
    console.log('📊 Account info:', { credits: result.credits, plan: result.plan });
    
    return result;
  } catch (error) {
    console.error('❌ Account info failed:', error);
    throw error;
  }
}

/**
 * Convert Skrapp lead to our standard lead format
 */
export function convertSkrappLead(lead: SkrappLead): any {
  return {
    name: `${lead.first_name} ${lead.last_name}`,
    email: lead.email,
    company: lead.company || '',
    title: lead.position || '',
    confidence_score: lead.confidence_score || 0,
    linkedin_url: lead.linkedin_url || '',
    source: 'skrapp',
    created_at: new Date().toISOString(),
    status: 'new',
    score: calculateLeadScore(lead)
  };
}

/**
 * Calculate lead score based on Skrapp data
 */
function calculateLeadScore(lead: SkrappLead): number {
  let score = 3; // Base score

  // Email confidence score
  if (lead.confidence_score && lead.confidence_score > 90) score += 2;
  else if (lead.confidence_score && lead.confidence_score > 80) score += 1;

  // Position-based scoring
  if (lead.position) {
    const position = lead.position.toLowerCase();
    if (position.includes('ceo') || position.includes('founder')) score += 3;
    else if (position.includes('cto') || position.includes('vp')) score += 2;
    else if (position.includes('director') || position.includes('manager')) score += 1;
  }

  // Company-based scoring (if known)
  if (lead.company) {
    const company = lead.company.toLowerCase();
    if (company.includes('tech') || company.includes('software')) score += 1;
  }

  return Math.min(score, 10);
}

/**
 * Bulk search for leads from multiple companies
 */
export async function bulkSearchLeads(domains: string[]): Promise<any[]> {
  const apiKey = process.env.SKRAPP_API_KEY;
  
  if (!apiKey) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Skrapp API key is not configured');
    }

    // Return mock data for testing
    console.log('🔧 Using mock Skrapp bulk search data for testing');
    return [
      {
        name: 'John Doe',
        email: 'john@saascompany.com',
        company: 'SaaS Company',
        title: 'CEO',
        confidence_score: 95,
        linkedin_url: 'https://linkedin.com/in/johndoe',
        source: 'skrapp',
        created_at: new Date().toISOString(),
        status: 'new',
        score: 8
      },
      {
        name: 'Jane Smith',
        email: 'jane@startupcorp.com',
        company: 'Startup Corp',
        title: 'CTO',
        confidence_score: 92,
        linkedin_url: 'https://linkedin.com/in/janesmith',
        source: 'skrapp',
        created_at: new Date().toISOString(),
        status: 'new',
        score: 7
      }
    ];
  }

  const allLeads: any[] = [];
  
  for (const domain of domains) {
    try {
      console.log(`🔍 Searching leads for domain: ${domain}`);
      const result = await searchLeadsByDomain(domain, 25);
      
      const convertedLeads = result.data.map(lead => convertSkrappLead(lead));
      allLeads.push(...convertedLeads);
      
      // Add delay to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`❌ Failed to search domain ${domain}:`, error);
    }
  }
  
  console.log(`✅ Bulk search completed: ${allLeads.length} leads found`);
  return allLeads;
}

export default {
  searchLeads,
  searchLeadsByDomain,
  searchLeadsByCompany,
  verifyEmail,
  getAccountInfo,
  convertSkrappLead,
  bulkSearchLeads
};
