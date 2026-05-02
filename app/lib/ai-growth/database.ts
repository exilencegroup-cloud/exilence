/**
 * AI GROWTH ENGINE - DATABASE OPERATIONS
 * 
 * Supabase integration for AI-generated content
 */

import { createClient } from '@supabase/supabase-js';
import type { 
  DatabaseCaseStudy, 
  TopicOpportunity, 
  LearningData, 
  WorkflowLog,
  PerformanceMetrics 
} from './types';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Case Study Database Operations
 */
export const caseStudyDB = {
  /**
   * Create a new case study
   */
  async create(data: DatabaseCaseStudy): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    try {
      const { data: result, error } = await supabase
        .from('ai_case_studies')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: result as DatabaseCaseStudy, error: null };
    } catch (error) {
      console.error('Failed to create case study:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get case study by slug
   */
  async getBySlug(slug: string): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_case_studies')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      return { data: data as DatabaseCaseStudy, error: null };
    } catch (error) {
      console.error('Failed to get case study:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get case study by ID
   */
  async getById(id: string): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_case_studies')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return { data: data as DatabaseCaseStudy, error: null };
    } catch (error) {
      console.error('Failed to get case study:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * List all case studies with optional filters
   */
  async list(options?: {
    status?: 'draft' | 'published' | 'archived';
    limit?: number;
    offset?: number;
    orderBy?: 'created_at' | 'published_at' | 'updated_at';
    order?: 'asc' | 'desc';
  }): Promise<{ data: DatabaseCaseStudy[]; error: Error | null; count: number | null }> {
    try {
      let query = supabase
        .from('ai_case_studies')
        .select('*', { count: 'exact' });

      if (options?.status) {
        query = query.eq('status', options.status);
      }

      if (options?.orderBy) {
        query = query.order(options.orderBy, { ascending: options.order === 'asc' });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      if (options?.offset) {
        query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
      }

      const { data, error, count } = await query;

      if (error) throw error;
      return { data: (data || []) as DatabaseCaseStudy[], error: null, count };
    } catch (error) {
      console.error('Failed to list case studies:', error);
      return { data: [], error: error as Error, count: null };
    }
  },

  /**
   * Update case study
   */
  async update(
    id: string, 
    updates: Partial<DatabaseCaseStudy>
  ): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_case_studies')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as DatabaseCaseStudy, error: null };
    } catch (error) {
      console.error('Failed to update case study:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Publish case study
   */
  async publish(id: string): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    return this.update(id, {
      status: 'published',
      published_at: new Date().toISOString(),
    });
  },

  /**
   * Archive case study
   */
  async archive(id: string): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    return this.update(id, { status: 'archived' });
  },

  /**
   * Delete case study
   */
  async delete(id: string): Promise<{ success: boolean; error: Error | null }> {
    try {
      const { error } = await supabase
        .from('ai_case_studies')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return { success: true, error: null };
    } catch (error) {
      console.error('Failed to delete case study:', error);
      return { success: false, error: error as Error };
    }
  },

  /**
   * Update performance metrics
   */
  async updatePerformance(
    id: string, 
    metrics: Partial<PerformanceMetrics>
  ): Promise<{ data: DatabaseCaseStudy | null; error: Error | null }> {
    try {
      // First get current performance
      const { data: current } = await this.getById(id);
      if (!current) {
        return { data: null, error: new Error('Case study not found') };
      }

      const updatedPerformance = {
        clicks: current.performance?.clicks || 0,
        impressions: current.performance?.impressions || 0,
        ctr: current.performance?.ctr || 0,
        position: current.performance?.position || 0,
        conversions: current.performance?.conversions || 0,
        lastUpdated: new Date().toISOString(),
        ...metrics,
      };

      return this.update(id, { performance: updatedPerformance });
    } catch (error) {
      console.error('Failed to update performance:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get published case studies for public API
   */
  async getPublished(limit: number = 10): Promise<{ data: DatabaseCaseStudy[]; error: Error | null }> {
    return this.list({ status: 'published', limit, orderBy: 'published_at', order: 'desc' });
  },

  /**
   * Check if slug exists
   */
  async slugExists(slug: string): Promise<boolean> {
    const { data } = await this.getBySlug(slug);
    return data !== null;
  },

  /**
   * Generate unique slug
   */
  async generateUniqueSlug(baseSlug: string): Promise<string> {
    let slug = baseSlug;
    let counter = 1;

    while (await this.slugExists(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    return slug;
  },

  /**
   * Get case studies by status
   */
  async getByStatus(
    status: string, 
    limit: number = 50
  ): Promise<DatabaseCaseStudy[]> {
    try {
      const { data, error } = await supabase
        .from('ai_case_studies')
        .select('*')
        .eq('status', status)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []) as DatabaseCaseStudy[];
    } catch (error) {
      console.error('Failed to get case studies by status:', error);
      return [];
    }
  },
};

/**
 * Topic Database Operations
 */
export const topicDB = {
  /**
   * Create new topic opportunity
   */
  async create(data: TopicOpportunity): Promise<{ data: TopicOpportunity | null; error: Error | null }> {
    try {
      const { data: result, error } = await supabase
        .from('ai_topics')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: result as TopicOpportunity, error: null };
    } catch (error) {
      console.error('Failed to create topic:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get pending topics
   */
  async getPending(limit: number = 20): Promise<{ data: TopicOpportunity[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_topics')
        .select('*')
        .eq('status', 'pending')
        .order('opportunity_score', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data: (data || []) as TopicOpportunity[], error: null };
    } catch (error) {
      console.error('Failed to get pending topics:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Get selected topics
   */
  async getSelected(limit: number = 10): Promise<{ data: TopicOpportunity[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_topics')
        .select('*')
        .eq('status', 'selected')
        .order('selected_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data: (data || []) as TopicOpportunity[], error: null };
    } catch (error) {
      console.error('Failed to get selected topics:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Get all topics with optional filters
   */
  async getAll(options?: { status?: 'pending' | 'approved' | 'rejected' | 'used'; limit?: number; orderBy?: string }): Promise<{ data: TopicOpportunity[]; error: Error | null }> {
    try {
      let query = supabase.from('ai_topics').select('*');

      if (options?.status) {
        query = query.eq('status', options.status);
      }

      const orderColumn = options?.orderBy || 'opportunity_score';
      query = query.order(orderColumn, { ascending: false });

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      const { data, error } = await query;

      if (error) throw error;
      return { data: (data || []) as TopicOpportunity[], error: null };
    } catch (error) {
      console.error('Failed to get topics:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Mark topic as selected
   */
  async select(id: string): Promise<{ data: TopicOpportunity | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_topics')
        .update({
          status: 'selected',
          selected_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as TopicOpportunity, error: null };
    } catch (error) {
      console.error('Failed to select topic:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Mark topic as completed
   */
  async complete(id: string): Promise<{ data: TopicOpportunity | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_topics')
        .update({
          status: 'completed',
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as TopicOpportunity, error: null };
    } catch (error) {
      console.error('Failed to complete topic:', error);
      return { data: null, error: error as Error };
    }
  },
};

/**
 * Learning Database Operations
 */
export const learningDB = {
  /**
   * Create learning entry
   */
  async create(data: LearningData): Promise<{ data: LearningData | null; error: Error | null }> {
    try {
      const { data: result, error } = await supabase
        .from('ai_learnings')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: result as LearningData, error: null };
    } catch (error) {
      console.error('Failed to create learning:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get latest learning
   */
  async getLatest(): Promise<{ data: LearningData | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_learnings')
        .select('*')
        .order('analysis_date', { ascending: false })
        .limit(1)
        .single();

      if (error) throw error;
      return { data: data as LearningData, error: null };
    } catch (error) {
      console.error('Failed to get latest learning:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Get unapplied learnings
   */
  async getUnapplied(): Promise<{ data: LearningData[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_learnings')
        .select('*')
        .eq('applied', false)
        .order('analysis_date', { ascending: false });

      if (error) throw error;
      return { data: (data || []) as LearningData[], error: null };
    } catch (error) {
      console.error('Failed to get unapplied learnings:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Mark learning as applied
   */
  async markApplied(id: string): Promise<{ data: LearningData | null; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_learnings')
        .update({
          applied: true,
          applied_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { data: data as LearningData, error: null };
    } catch (error) {
      console.error('Failed to mark learning applied:', error);
      return { data: null, error: error as Error };
    }
  },
};

/**
 * Workflow Log Operations
 */
export const workflowDB = {
  /**
   * Log workflow execution
   */
  async log(data: WorkflowLog): Promise<{ data: WorkflowLog | null; error: Error | null }> {
    try {
      const { data: result, error } = await supabase
        .from('ai_workflow_logs')
        .insert([{
          ...data,
          created_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (error) throw error;
      return { data: result as WorkflowLog, error: null };
    } catch (error) {
      console.error('Failed to log workflow:', error);
      return { data: null, error: error as Error };
    }
  },

  /**
   * Update workflow status
   */
  async updateStatus(
    id: string, 
    status: WorkflowLog['status'], 
    data?: { errorMessage?: string; errorStack?: string; outputData?: Record<string, unknown> }
  ): Promise<{ success: boolean; error: Error | null }> {
    try {
      const updates: Record<string, unknown> = {
        status,
        completed_at: new Date().toISOString(),
      };

      if (data?.errorMessage) updates.error_message = data.errorMessage;
      if (data?.errorStack) updates.error_stack = data.errorStack;
      if (data?.outputData) updates.output_data = data.outputData;

      const { error } = await supabase
        .from('ai_workflow_logs')
        .update(updates)
        .eq('id', id);

      if (error) throw error;
      return { success: true, error: null };
    } catch (error) {
      console.error('Failed to update workflow status:', error);
      return { success: false, error: error as Error };
    }
  },

  /**
   * Get recent workflow logs
   */
  async getRecent(days: number = 7): Promise<{ data: WorkflowLog[]; error: Error | null }> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const { data, error } = await supabase
        .from('ai_workflow_logs')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data: (data || []) as WorkflowLog[], error: null };
    } catch (error) {
      console.error('Failed to get workflow logs:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Get recent logs by count
   */
  async getRecentByLimit(limit: number = 50): Promise<{ data: WorkflowLog[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_workflow_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data: (data || []) as WorkflowLog[], error: null };
    } catch (error) {
      console.error('Failed to get recent logs:', error);
      return { data: [], error: error as Error };
    }
  },

  /**
   * Get failed workflows
   */
  async getFailed(limit: number = 20): Promise<{ data: WorkflowLog[]; error: Error | null }> {
    try {
      const { data, error } = await supabase
        .from('ai_workflow_logs')
        .select('*')
        .eq('status', 'failed')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return { data: (data || []) as WorkflowLog[], error: null };
    } catch (error) {
      console.error('Failed to get failed workflows:', error);
      return { data: [], error: error as Error };
    }
  },
};

/**
 * Standalone function to log workflow events
 */
export async function logWorkflowEvent(data: Partial<WorkflowLog>): Promise<void> {
  try {
    await supabase
      .from('ai_workflow_logs')
      .insert([{
        workflow_type: data.workflow_type || 'unknown',
        status: data.status || 'running',
        case_study_id: data.case_study_id,
        topic_id: data.topic_id,
        error_message: data.errorMessage,
        error_stack: data.errorStack,
        output_data: data.outputData,
        metadata: data.details || data.metadata,
        created_at: new Date().toISOString(),
      }]);
  } catch (error) {
    console.error('Failed to log workflow event:', error);
  }
}

// Export all database operations
export const aiGrowthDB = {
  caseStudies: caseStudyDB,
  topics: topicDB,
  learning: learningDB,
  workflows: workflowDB,
};

export default aiGrowthDB;
