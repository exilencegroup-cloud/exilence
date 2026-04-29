# Database Setup Guide

## Phase 2: Database & Storage Implementation

This guide will help you set up the Supabase database for the fully automated inbound sales system.

## 1. Create Supabase Project

1. Go to https://supabase.com and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project name: `exilence-sales`
5. Set database password (save this securely)
6. Choose region closest to your users
7. Click "Create new project"

## 2. Get API Keys

Once your project is created:

1. Go to Project Settings → API
2. Copy the following values:
   - **Project URL** (for `SUPABASE_URL`)
   - **anon public** key (for `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role secret** key (for `SUPABASE_SERVICE_ROLE_KEY`)

## 3. Update Environment Variables

Add these to your `.env.local` file:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

## 4. Run Database Migrations

### Option A: Using Supabase Dashboard (Recommended for beginners)

1. Go to your Supabase project
2. Navigate to SQL Editor
3. Click "New Query"
4. Copy contents of `supabase/migrations/001_initial_schema.sql`
5. Paste into SQL Editor
6. Click "Run"
7. Repeat for `002_email_sequences_seed.sql`

### Option B: Using Supabase CLI (For developers)

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref your_project_ref

# Run migrations
supabase db push
```

## 5. Verify Setup

After running migrations, verify tables were created:

1. Go to Table Editor in Supabase Dashboard
2. You should see these tables:
   - `leads`
   - `email_sequences`
   - `email_logs`
   - `meetings`
   - `quotes`
   - `contracts`
   - `activity_log`

3. Check that default email sequences were created:
   - High-Value Lead Sequence
   - Medium-Value Lead Sequence
   - Low-Value Lead Sequence
   - Re-engagement Sequence

## 6. Test Database Connection

Create a simple test API route to verify connection:

```typescript
// app/api/test-db/route.ts
import { NextResponse } from 'next/server';
import { db } from '../../lib/database';

export async function GET() {
  try {
    // Test query
    const count = await db.leads.count();
    return NextResponse.json({ 
      success: true, 
      message: 'Database connected successfully',
      leadCount: count 
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
```

Visit `http://localhost:3001/api/test-db` to verify.

## 7. Row Level Security (RLS)

The migrations include basic RLS policies that allow all access. For production, you should restrict these:

### Recommended Production RLS Policies:

```sql
-- Only allow admins to view all leads
CREATE POLICY "Admin full access" ON leads
  FOR ALL
  USING (auth.uid() IN (SELECT id FROM admin_users));

-- Allow leads to view their own data via token
CREATE POLICY "Lead token access" ON leads
  FOR SELECT
  USING (token = current_setting('app.current_token', true));
```

## 8. Enable Real-time (Optional)

For real-time updates in the admin dashboard:

1. Go to Database → Replication
2. Enable Realtime for tables you want to watch:
   - `leads`
   - `email_logs`
   - `meetings`

## 9. Backup Strategy

Set up automated backups:

1. Go to Project Settings → Database
2. Configure backup schedule (daily recommended)
3. Set backup retention period

## 10. Monitoring

Monitor database performance:

1. Go to Project Settings → Database → Usage
2. Set up alerts for:
   - High connection count
   - Storage approaching limit
   - High API usage

## Troubleshooting

### Connection Issues
- Verify environment variables are correct
- Check that service role key is used for server operations
- Ensure IP is not blocked (check Supabase Settings → Database)

### Migration Failures
- Check SQL syntax errors in logs
- Ensure tables don't already exist (drop if needed during development)
- Verify extensions are enabled (uuid-ossp)

### Performance Issues
- Check indexes were created (verify in Table Editor → Indexes)
- Monitor slow queries in Supabase Dashboard
- Consider connection pooling for high traffic

## Next Steps

Once database is set up, proceed to **Phase 3: Automated Email Nurturing**.

The database layer is now ready to:
- Store leads from chat interactions
- Track email sequences and sends
- Log all lead activities
- Support the admin dashboard
- Enable analytics and reporting
