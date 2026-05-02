-- Database Migration Script for Post-Meeting Sales Workflow
-- Run this in your Supabase SQL Editor

-- ============================================
-- AI GROWTH ENGINE TABLES
-- ============================================

-- AI Generated Topics Queue
CREATE TABLE IF NOT EXISTS ai_topics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  topic TEXT NOT NULL,
  intent TEXT NOT NULL CHECK (intent IN ('transactional', 'informational', 'commercial', 'navigational')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('low', 'medium', 'high')),
  opportunity_score DECIMAL(3,1) CHECK (opportunity_score >= 0 AND opportunity_score <= 10),
  keywords TEXT[],
  questions TEXT[],
  competitors TEXT[],
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'selected', 'rejected', 'completed')),
  selected_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS on ai_topics
ALTER TABLE ai_topics ENABLE ROW LEVEL SECURITY;

-- Policy: Service role can manage topics
CREATE POLICY "Service role can manage topics" ON ai_topics
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- AI Generated Case Studies
CREATE TABLE IF NOT EXISTS ai_case_studies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  
  -- SEO Meta
  seo_meta JSONB NOT NULL,
  
  -- AI Signals
  ai_signals JSONB NOT NULL,
  
  -- Content (validated against strict schema)
  content JSONB NOT NULL,
  
  -- Internal linking strategy
  internal_links JSONB DEFAULT '[]',
  
  -- Visual data
  charts JSONB DEFAULT '[]',
  before_after JSONB,
  
  -- Topic reference
  topic_id UUID REFERENCES ai_topics(id),
  
  -- Validation & metadata
  validation_passed BOOLEAN DEFAULT FALSE,
  validation_errors JSONB DEFAULT '[]',
  generated_by TEXT DEFAULT 'ai',
  
  -- Timestamps
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  published_at TIMESTAMP,
  
  -- Performance tracking
  performance JSONB DEFAULT '{"clicks": 0, "impressions": 0, "ctr": 0, "position": 0, "conversions": 0}'
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS idx_ai_case_studies_slug ON ai_case_studies(slug);
CREATE INDEX IF NOT EXISTS idx_ai_case_studies_status ON ai_case_studies(status);
CREATE INDEX IF NOT EXISTS idx_ai_case_studies_created ON ai_case_studies(created_at DESC);

-- Enable RLS on ai_case_studies
ALTER TABLE ai_case_studies ENABLE ROW LEVEL SECURITY;

-- Policy: Public can read published case studies
CREATE POLICY "Public can read published case studies" ON ai_case_studies
  FOR SELECT TO public USING (status = 'published');

-- Policy: Admin can manage all case studies
CREATE POLICY "Admin can manage case studies" ON ai_case_studies
  FOR ALL TO authenticated 
  USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'))
  WITH CHECK (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

-- Policy: Service role can manage all
CREATE POLICY "Service role can manage case studies" ON ai_case_studies
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- AI Learning Data (Self-improvement engine)
CREATE TABLE IF NOT EXISTS ai_learnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  analysis_period TEXT NOT NULL, -- e.g., "2024-W01"
  analysis_date DATE NOT NULL,
  
  -- Performance analysis
  top_performers JSONB,
  underperformers JSONB,
  
  -- Insights
  insights JSONB NOT NULL,
  
  -- Actionable recommendations
  recommendations JSONB NOT NULL,
  
  -- Prompt improvements applied
  prompt_updates JSONB,
  applied BOOLEAN DEFAULT FALSE,
  applied_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS on ai_learnings
ALTER TABLE ai_learnings ENABLE ROW LEVEL SECURITY;

-- Policy: Admin can manage learnings
CREATE POLICY "Admin can manage learnings" ON ai_learnings
  FOR ALL TO authenticated 
  USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'))
  WITH CHECK (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

-- Policy: Service role can manage
CREATE POLICY "Service role can manage learnings" ON ai_learnings
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Workflow Execution Logs (for n8n tracking)
CREATE TABLE IF NOT EXISTS ai_workflow_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_name TEXT NOT NULL,
  execution_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('running', 'success', 'failed', 'retry')),
  
  -- Input/Output data
  input_data JSONB,
  output_data JSONB,
  
  -- Error tracking
  error_message TEXT,
  error_stack TEXT,
  
  -- Performance metrics
  started_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  duration_ms INTEGER,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index for querying recent logs
CREATE INDEX IF NOT EXISTS idx_ai_workflow_logs_created ON ai_workflow_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_workflow_logs_status ON ai_workflow_logs(status);

-- Enable RLS on ai_workflow_logs
ALTER TABLE ai_workflow_logs ENABLE ROW LEVEL SECURITY;

-- Policy: Service role can manage logs
CREATE POLICY "Service role can manage workflow logs" ON ai_workflow_logs
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Policy: Admin can view logs
CREATE POLICY "Admin can view workflow logs" ON ai_workflow_logs
  FOR SELECT TO authenticated 
  USING (auth.uid() IN (SELECT id FROM profiles WHERE role = 'admin'));

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all AI tables
DROP TRIGGER IF EXISTS update_ai_topics_updated_at ON ai_topics;
CREATE TRIGGER update_ai_topics_updated_at
  BEFORE UPDATE ON ai_topics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_case_studies_updated_at ON ai_case_studies;
CREATE TRIGGER update_ai_case_studies_updated_at
  BEFORE UPDATE ON ai_case_studies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- PROFILES TABLE (REQUIRED FOR AUTH)
-- ============================================

-- Create profiles table if it doesn't exist
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  full_name TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own profile
DROP POLICY IF EXISTS "Users can read own profile" ON profiles;
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Users can update their own profile
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Policy: Service role can manage all profiles
DROP POLICY IF EXISTS "Service role can manage profiles" ON profiles;
CREATE POLICY "Service role can manage profiles" ON profiles
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'user')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ANALYTICS EVENTS TABLE (NEW)
-- ============================================

CREATE TABLE IF NOT EXISTS analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (event_type IN ('page_view', 'page_duration', 'button_click', 'link_click', 'form_submit', 'quote_action', 'meeting_action', 'lead_action', 'service_view', 'case_study_view', 'ai_consultant_action')),
  page TEXT,
  data JSONB,
  user_agent TEXT,
  referrer TEXT,
  ip_address TEXT,
  session_id TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_page ON analytics_events(page);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session ON analytics_events(session_id);

-- Enable RLS
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Policy: Allow inserts from service role
DROP POLICY IF EXISTS "Allow analytics inserts" ON analytics_events;
CREATE POLICY "Allow analytics inserts" ON analytics_events
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Policy: Allow reads from authenticated users
DROP POLICY IF EXISTS "Allow analytics reads" ON analytics_events;
CREATE POLICY "Allow analytics reads" ON analytics_events
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- LEADS TABLE UPDATES
-- ============================================

ALTER TABLE leads
ADD COLUMN IF NOT EXISTS country TEXT,
ADD COLUMN IF NOT EXISTS phone_number TEXT,
ADD COLUMN IF NOT EXISTS product_name TEXT,
ADD COLUMN IF NOT EXISTS product_type TEXT,
ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'chatbot',
ADD COLUMN IF NOT EXISTS email_sequence_id UUID,
ADD COLUMN IF NOT EXISTS current_email_step INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_email_sent_at TIMESTAMP;

-- ============================================
-- MEETINGS TABLE UPDATES
-- ============================================

ALTER TABLE meetings
ADD COLUMN IF NOT EXISTS actual_duration INTEGER,
ADD COLUMN IF NOT EXISTS notes TEXT,
ADD COLUMN IF NOT EXISTS outcome TEXT CHECK (outcome IN ('qualified', 'follow_up', 'not_interested', 'needs_info')),
ADD COLUMN IF NOT EXISTS next_steps TEXT,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id),
ADD COLUMN IF NOT EXISTS completed_by UUID REFERENCES auth.users(id);

-- ============================================
-- QUOTES TABLE UPDATES
-- ============================================

ALTER TABLE quotes
ADD COLUMN IF NOT EXISTS title TEXT,
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS meeting_id UUID REFERENCES meetings(id),
ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]',
ADD COLUMN IF NOT EXISTS subtotal NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS total NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS notes TEXT,
ADD COLUMN IF NOT EXISTS valid_until TIMESTAMP,
ADD COLUMN IF NOT EXISTS viewed_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_viewed_ip TEXT,
ADD COLUMN IF NOT EXISTS pdf_url TEXT,
ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id);

-- ============================================
-- CONTRACTS TABLE (Create if not exists)
-- ============================================

CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  quote_id UUID REFERENCES quotes(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending', 'viewed', 'signed', 'declined', 'expired')),
  envelope_id TEXT,
  signing_url TEXT,
  signed_at TIMESTAMP,
  pdf_url TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_contracts_lead_id ON contracts(lead_id);
CREATE INDEX IF NOT EXISTS idx_contracts_quote_id ON contracts(quote_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Meetings
CREATE INDEX IF NOT EXISTS idx_meetings_lead_id ON meetings(lead_id);
CREATE INDEX IF NOT EXISTS idx_meetings_status ON meetings(status);
CREATE INDEX IF NOT EXISTS idx_meetings_scheduled_at ON meetings(scheduled_at);

-- Quotes
CREATE INDEX IF NOT EXISTS idx_quotes_lead_id ON quotes(lead_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_valid_until ON quotes(valid_until);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Policy: Service role can do everything
DROP POLICY IF EXISTS "Service role full access" ON contracts;
CREATE POLICY "Service role full access" ON contracts
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Policy: Authenticated users can read their own contracts (if lead ownership is implemented)
DROP POLICY IF EXISTS "Users can read contracts" ON contracts;
CREATE POLICY "Users can read contracts" ON contracts
  FOR SELECT
  TO authenticated
  USING (true);

-- ============================================
-- TRIGGER FOR UPDATED_AT
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for contracts table
DROP TRIGGER IF EXISTS update_contracts_updated_at ON contracts;
CREATE TRIGGER update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
