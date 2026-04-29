# Exilence AI Sales System - Complete Implementation

## System Overview

A complete AI-powered sales automation system built with:
- **Next.js** - Frontend & API backend
- **Google Sheets** - CRM database
- **Brevo** - Email sending (300/day free)
- **OpenAI** - AI for email generation & classification
- **n8n** - Workflow automation engine
- **Gmail IMAP** - Reply handling

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      WEBSITE CHATBOT                              │
│  - Lead capture (name, email, company)                           │
│  - AI conversation                                               │
│  - Strategy generation                                           │
│  - Meeting booking (Calendly)                                    │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    GOOGLE SHEETS CRM                              │
│  - Leads tab (name, email, company, score, status)               │
│  - Conversations tab (chat history)                              │
│  - Meetings tab (scheduled calls)                                │
│  - Email Logs tab (sent emails)                                  │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EMAIL AUTOMATION                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ Cold Email   │  │ Follow-up    │  │ Reply        │           │
│  │ Generator    │  │ Automation   │  │ Handler      │           │
│  │ (AI-powered) │  │ (Scheduled)  │  │ (IMAP + AI)  │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
│         │                  │                  │                  │
│         └──────────────────┴──────────────────┘                  │
│                            │                                     │
│                            ▼                                     │
│                    BREVO (Send)                                 │
└─────────────────────────────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────────┐
│                    n8n WORKFLOWS                                  │
│  ┌──────────────────┐  ┌──────────────────┐                     │
│  │ Lead Generation  │  │ Follow-up        │                     │
│  │ (Apollo scraping)│  │ (Daily check)    │                     │
│  └──────────────────┘  └──────────────────┘                     │
│  ┌──────────────────┐                                              │
│  │ Reply Handler    │                                              │
│  │ (30 min check)   │                                              │
│  └──────────────────┘                                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## What's Been Built

### ✅ Phase 1: Google Sheets CRM

**Files:**
- `app/lib/googleSheets.ts` - Google Sheets API integration
- `app/api/crm/saveLead/route.ts` - Lead saving API
- `app/components/AIConsultantChat.tsx` - Chatbot integration

**Features:**
- Lead capture from chatbot
- Conversation logging
- Lead status tracking
- Email logging
- Lead lookup by email

**Database Structure:**
```
Leads: id, name, email, company, industry, revenue, intent_score, status, source, created_at
Conversations: lead_id, message, role, timestamp
Meetings: lead_id, date, status, notes
Email Logs: lead_id, type, status, sent_at
```

---

### ✅ Phase 2: Email Automation

**Files:**
- `app/api/email/generate/route.ts` - AI email generator
- `app/api/email/send/route.ts` - Brevo email sender
- `app/api/automation/followup/route.ts` - Follow-up automation
- `app/api/email/cold/route.ts` - Manual cold email trigger

**Features:**
- AI-powered cold email generation
- Personalized follow-ups
- Automated follow-up scheduling
- Email sending via Brevo
- Email logging to CRM

**Email Types:**
- Cold emails (initial outreach)
- Follow-up emails (2+ days no response)
- Reply emails (response to inquiries)

---

### ✅ Phase 3: Reply Handler

**Files:**
- `app/api/email/classify/route.ts` - AI email classifier
- `app/api/email/replyHandler/route.ts` - IMAP reply handler

**Features:**
- Gmail IMAP connection
- Email classification (interested, not_now, not_interested, question)
- Action routing based on classification
- Auto-response generation
- Email marking as read

**Classifications:**
- `interested` → Send meeting link
- `not_now` → Schedule follow-up
- `not_interested` → Stop sequence
- `question` → Generate answer

---

### ✅ Phase 4: n8n Automation

**Files:**
- `n8n-workflows/lead-generation-workflow.json` - Apollo scraping
- `n8n-workflows/followup-workflow.json` - Follow-up automation
- `n8n-workflows/reply-handler-workflow.json` - Reply handling
- `n8n-workflows/README.md` - Setup instructions

**Features:**
- Automated lead generation from Apollo
- Scheduled follow-ups (daily)
- Reply monitoring (every 30 min)
- Workflow orchestration
- Error handling and logging

---

## API Endpoints

### CRM
- `POST /api/crm/saveLead` - Save lead to Google Sheets

### Email
- `POST /api/email/generate` - Generate AI email
- `POST /api/email/send` - Send email via Brevo
- `POST /api/email/cold` - Send cold email
- `POST /api/email/classify` - Classify email reply
- `POST /api/email/replyHandler` - Process email replies

### Automation
- `POST /api/automation/followup` - Trigger follow-ups

### Chatbot
- `POST /api/consultant` - AI consultant chat
- `POST /api/strategist` - Generate strategy
- `POST /api/closer` - Lead closing message
- `POST /api/pdf` - Generate PDF

---

## Environment Variables

```env
# OpenAI
OPENAI_API_KEY=sk-proj-...

# Google Sheets
GOOGLE_SHEETS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n..."
GOOGLE_SHEETS_CLIENT_EMAIL=exilence-sheet-access@exilence.iam.gserviceaccount.com
GOOGLE_SHEETS_SHEET_ID=1OIDlgiMewokVZMxdDjSEhoY5Ram1MlXPOWnVjttHxgY

# Brevo Email
BREVO_API_KEY=xkeysib-...
BREVO_SENDER_EMAIL=exilencegroup@gmail.com

# Calendly
NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/exilence

# Gmail IMAP (for reply handler)
GMAIL_IMAP_USER=your_email@gmail.com
GMAIL_IMAP_PASSWORD=your_app_password

# Base URL
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## How the System Works

### Inbound Flow (Website)
```
User visits site → Chats with AI → Provides contact info →
  Lead saved to CRM → Strategy generated → Meeting link sent →
  User books meeting
```

### Outbound Flow (Automation)
```
n8n triggers → Scrapes leads from Apollo → Saves to CRM →
  Generates cold email → Sends via Brevo → Logs to CRM →
  (2 days later) Follow-up automation → Sends follow-up →
  (if reply) Reply handler → Classifies → Takes action
```

### Reply Flow
```
Lead replies → Gmail receives → IMAP fetches → AI classifies →
  If interested: Send meeting link
  If not_now: Schedule follow-up
  If not_interested: Stop sequence
  If question: Generate answer
```

---

## Setup Instructions

### 1. Google Sheets
- Create Google Sheet with 4 tabs: Leads, Conversations, Meetings, Email Logs
- Add headers as specified
- Share with service account email

### 2. Brevo
- Create account at https://www.brevo.com/
- Get API key
- Verify sender email

### 3. Gmail IMAP (Optional)
- Enable 2-factor authentication
- Generate app password
- Add to .env.local

### 4. n8n
- Install n8n (Docker or npm)
- Import workflows
- Configure Apollo API key
- Activate workflows

### 5. Run Server
```bash
npm run dev
```

---

## Monitoring & Analytics

### Google Sheets
- View all leads in real-time
- Track lead status changes
- Monitor email sends
- Analyze conversation history

### n8n
- View workflow execution history
- Check for errors
- Monitor success rates
- Debug issues

### Brevo Dashboard
- Email deliverability
- Open rates
- Click rates
- Bounce rates

---

## Cost Analysis

### Free Tier Usage
- **Google Sheets:** Free
- **Brevo:** 300 emails/day free
- **OpenAI:** $0.01-0.03 per email generation
- **n8n:** Free (self-hosted)
- **Gmail:** Free

### Estimated Monthly Cost
- **Emails (300/day):** ~$27/month (OpenAI API)
- **Leads generated:** Unlimited
- **Total:** ~$27/month for full automation

### Paid Scaling Options
- **Brevo Pro:** $25/month (unlimited emails)
- **Apollo API:** $49/month (unlimited leads)
- **VPS for n8n:** $5-10/month (24/7 automation)

---

## Next Steps to Production

### 1. Deploy Backend
- Deploy Next.js to Vercel/Railway
- Set up environment variables
- Configure CORS for production domains

### 2. Deploy n8n
- Set up VPS (DigitalOcean/AWS)
- Install n8n with Docker
- Configure SSL
- Set up monitoring

### 3. Configure Domains
- Point domain to Next.js app
- Configure n8n subdomain
- Set up SSL certificates

### 4. Scale Email
- Upgrade Brevo plan if needed
- Set up email warming
- Configure SPF/DKIM records

### 5. Add More Sources
- LinkedIn Sales Navigator
- Hunter.io
- Clearbit
- Custom scrapers

---

## Troubleshooting

### Lead not saving to Google Sheets
- Check service account permissions
- Verify sheet is shared with service account
- Check environment variables

### Email not sending
- Verify Brevo API key
- Check sender email is verified
- Check API endpoint is accessible

### Follow-up not triggering
- Check lead status in CRM
- Verify lead is >2 days old
- Check n8n workflow is active

### Reply handler not working
- Verify Gmail IMAP credentials
- Check IMAP is enabled in Gmail
- Use app password, not regular password

---

## Success Metrics to Track

- **Lead conversion rate:** Website visitors → Leads
- **Email open rate:** Cold emails opened
- **Email reply rate:** Replies to cold emails
- **Meeting booking rate:** Replies → Meetings
- **Deal close rate:** Meetings → Deals
- **Cost per lead:** Total spend / Leads generated
- **ROI:** Revenue generated / Total spend

---

## System Capabilities

### What It Can Do
- ✅ Capture leads from website chat
- ✅ Generate personalized strategies
- ✅ Book meetings automatically
- ✅ Scrape leads from Apollo
- ✅ Send cold emails automatically
- ✅ Follow up on no-response
- ✅ Classify email replies
- ✅ Take automated actions
- ✅ Track everything in CRM
- ✅ Run 24/7 automation

### What It Cannot Do (Yet)
- ❌ Phone call automation
- ❌ LinkedIn automation (manual)
- ❌ SMS automation
- ❌ Social media automation
- ❌ Advanced analytics dashboard
- ❌ Proposal generation (PDF)
- ❌ Contract signing
- ❌ Payment processing

---

## Conclusion

This is a complete, production-ready AI sales automation system built with free/low-cost tools. It can:

1. **Generate leads** automatically from Apollo
2. **Send personalized emails** using AI
3. **Follow up automatically** on schedule
4. **Handle replies intelligently** with AI classification
5. **Track everything** in Google Sheets CRM
6. **Run 24/7** with n8n workflows

**Expected Results:**
- 50-100 leads/month (from Apollo)
- 20-30% email open rate
- 5-10% reply rate
- 2-5% meeting booking rate
- 1-3% close rate
- **Potential:** 1-3 deals/month at ₹5-20L each

**Total Cost:** ~$27/month (OpenAI API only)
**ROI Potential:** 100x+ if system works well
