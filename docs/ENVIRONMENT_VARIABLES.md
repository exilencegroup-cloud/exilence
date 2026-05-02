# AI Growth Engine - Environment Variables

## Required Variables

### Supabase (Database)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### OpenAI (Content Generation)
```bash
OPENAI_API_KEY=sk-...
```

### Internal API Security
```bash
INTERNAL_API_KEY=your-secure-random-key-for-cron-jobs
```

## Optional Variables

### Distribution Channels
```bash
# LinkedIn
LINKEDIN_ACCESS_TOKEN=...
LINKEDIN_COMPANY_ID=...

# Twitter/X
TWITTER_API_KEY=...
TWITTER_API_SECRET=...
TWITTER_ACCESS_TOKEN=...
TWITTER_ACCESS_SECRET=...
TWITTER_BEARER_TOKEN=...

# Newsletters
MAILCHIMP_API_KEY=...
CONVERTKIT_API_KEY=...
BEEHIIV_API_KEY=...

# Slack Notifications
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

### Analytics (Performance Tracking)
```bash
GOOGLE_ANALYTICS_PROPERTY_ID=G-XXXXXXXX
GOOGLE_SEARCH_CONSOLE_API_KEY=...
```

### Rate Limiting (Optional)
```bash
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

## Vercel Deployment Setup

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project
3. Go to **Settings** → **Environment Variables**
4. Add each variable from the lists above

## Local Development

Create `.env.local` file:
```bash
# Copy from .env.example
cp .env.example .env.local

# Edit and add your values
nano .env.local
```

## Verification

After setting variables, verify with:
```bash
npm run build
npm start
```

## Security Notes

- **Never commit** `.env.local` to git
- **Rotate keys** regularly
- **Use different keys** for production vs development
- **Restrict SUPABASE_SERVICE_ROLE_KEY** - it bypasses RLS
