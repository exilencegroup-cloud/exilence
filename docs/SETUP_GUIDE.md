# Exilence Inbound Sales System - Setup Guide

This guide covers the complete setup of the inbound sales system including contact forms, AI chat, Calendly integration, email automation, and Discord notifications.

## Quick Start Checklist

- [ ] Copy `.env.example` to `.env.local`
- [ ] Configure OpenAI API key
- [ ] Configure Supabase database
- [ ] Configure Email Service (Resend)
- [ ] Configure Gmail IMAP (for email reply handler)
- [ ] Configure Discord Bot (for notifications)
- [ ] Configure Calendly Webhook
- [ ] Set up Calendly custom questions
- [ ] Test contact form submission
- [ ] Test Exile Agent chat
- [ ] Test Calendly booking
- [ ] Set up cron job for email reply handler

## Step 1: Environment Variables

Copy the example file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and fill in the required values. See the detailed guides below for each service.

## Step 2: OpenAI API Key

Required for: Exile Agent AI chat, email classification, strategy generation

1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Click **Create new secret key**
3. Copy the key
4. Add to `.env.local`:

```bash
OPENAI_API_KEY=sk-your-openai-key-here
```

## Step 3: Supabase Database

Required for: Lead storage, CRM, activity logs, meetings, quotes

1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Go to Project Settings > API
4. Copy the following:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`
5. Add to `.env.local`

6. Run the database migration script (if provided) or create tables manually:
   - `leads`
   - `email_logs`
   - `meetings`
   - `quotes`
   - `contracts`
   - `activity_log`

## Step 4: Email Service (Resend)

Required for: Email sequences, auto-responses

1. Go to [Resend](https://resend.com)
2. Create an account
3. Go to API Keys
4. Create a new API key
5. Add to `.env.local`:

```bash
EMAIL_API_KEY=re_your-resend-key-here
EMAIL_FROM=exile@exilence.app
EMAIL_FROM_NAME=Exilence
```

6. Verify your sender domain in Resend settings

## Step 5: Gmail IMAP (Email Reply Handler)

Required for: Automatic email reply classification and auto-responses

**Detailed Guide:** See [SETUP_GMAIL_IMAP.md](./SETUP_GMAIL_IMAP.md)

Quick steps:
1. Enable 2-Step Verification on Google Account
2. Generate App Password
3. Add to `.env.local`:

```bash
GMAIL_IMAP_USER=exilencegroup@gmail.com
GMAIL_IMAP_PASSWORD=your_app_password_here
```

## Step 6: Discord Bot (Notifications)

Required for: Lead notifications, high-value lead alerts

**Detailed Guide:** See [SETUP_DISCORD_BOT.md](./SETUP_DISCORD_BOT.md)

Quick steps:
1. Create Discord Application at [Discord Developer Portal](https://discord.com/developers/applications)
2. Create Bot User
3. Invite bot to your server
4. Get Channel ID and Guild ID
5. Add to `.env.local`:

```bash
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here
DISCORD_CHANNEL_ID=your_channel_id_here
```

**Alternative:** Use Discord Webhook (simpler):

```bash
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/xxx/yyy
```

## Step 7: Calendly Webhook

Required for: Automatic meeting booking capture

1. Go to [Calendly Integrations](https://calendly.com/app/integrations)
2. Click **Webhook** > **Add New Webhook**
3. Enter URL: `https://exilence.com/api/calendly/webhook`
4. Select events:
   - ✅ `invitee.created` (new booking)
   - ✅ `invitee.canceled` (canceled booking)
5. Save and copy the **Signing Secret**
6. Add to `.env.local`:

```bash
CALENDLY_WEBHOOK_SECRET=your_signing_secret_here
```

## Step 8: Calendly Custom Questions

Required for: Capturing complete lead data from Calendly bookings

1. Go to Calendly > Event Types > Edit your event
2. Add these custom questions:

### Required Questions:
- **Company Name** (Text)
- **Industry** (Dropdown: Ecommerce, SaaS, Fintech, Healthcare, Education, Manufacturing, Retail, Other)
- **Website** (URL, optional)
- **What are you looking to build?** (Dropdown: AI Product, AI Automation, AI Agents, AI Growth System, Branding & Website, Other)
- **Project Budget** (Dropdown: $5K-$10K, $10K-$25K, $25K-$50K, $50K+)
- **Timeline** (Dropdown: ASAP, 1-3 months, 3-6 months, 6+ months)
- **Tell us about your project** (Text area)

The webhook will automatically parse these questions and save the data to your CRM.

## Step 9: Test the System

### Test Contact Form
1. Navigate to `/contact`
2. Fill out the form with test data
3. Submit
4. Check:
   - Lead appears in database
   - Discord notification received
   - Email sequence triggered

### Test Exile Agent
1. Click the AI chat button
2. Start a conversation
3. Fill in the contact form in chat
4. Check:
   - Lead appears in database
   - Discord notification received
   - Strategy generated

### Test Calendly
1. Book a test meeting via Calendly
2. Check:
   - Webhook receives event
   - Lead created/updated in database
   - Meeting record created
   - Discord notification received

## Step 10: Set Up Automated Email Checking

### Option A: Vercel Cron Jobs

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/email/replyHandler",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

### Option B: External Cron Service

Use cron-job.org or EasyCron to call:
```
POST https://exilence.com/api/email/replyHandler
```

## System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     INBOUND CHANNELS                         │
├─────────────────┬─────────────────┬─────────────────────────┤
│  1. Exile Agent │  2. Contact Form│  3. Calendly Direct     │
│   (AI Chat)     │   (Website)     │    (Booking)            │
└────────┬────────┴────────┬────────┴────────────┬────────────┘
         │                 │                     │
         └─────────────────┴─────────────────────┘
                           │
                           ▼
              ┌──────────────────────┐
              │   /api/crm/saveLead  │
              │   /api/calendly/...  │
              └──────────┬───────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    ┌─────────┐    ┌──────────┐   ┌──────────┐
    │Supabase │    │ Discord  │   │  Email   │
    │  CRM    │    │  Alert   │   │ Sequence│
    └─────────┘    └──────────┘   └──────────┘
```

## Data Flow

1. **Lead Capture** → Contact Form / Exile Agent / Calendly
2. **Lead Scoring** → Based on revenue, industry, intent, automation level
3. **CRM Storage** → Supabase database
4. **Discord Alert** → Standard notification + High-value alert (score 8+)
5. **Email Sequence** → Automated nurture emails via Resend
6. **Meeting Booking** → Calendly webhook updates CRM
7. **Email Replies** → IMAP handler classifies and auto-responds

## Troubleshooting

### Common Issues

**Leads not saving to database:**
- Check Supabase credentials
- Verify database tables exist
- Check server logs for errors

**Discord notifications not appearing:**
- Verify bot token/channel ID
- Check bot permissions
- Ensure bot is in the server

**Email sequences not sending:**
- Check Resend API key
- Verify sender domain is verified
- Check email logs in Resend dashboard

**Calendly webhook not receiving events:**
- Verify webhook URL is correct
- Check webhook is active in Calendly
- Test with a real booking

**Email reply handler not working:**
- Verify Gmail IMAP credentials
- Check 2-Step Verification is enabled
- Ensure App Password is correct

## Support

For detailed setup guides for specific services:
- [Gmail IMAP Setup](./SETUP_GMAIL_IMAP.md)
- [Discord Bot Setup](./SETUP_DISCORD_BOT.md)

## Security Best Practices

- **Never commit `.env.local` to version control**
- Use separate API keys for development and production
- Rotate API keys regularly
- Monitor API usage for unusual activity
- Use read-only database keys where possible
- Enable IP restrictions on API keys if available
