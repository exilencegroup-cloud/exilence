# n8n Workflows - Website Leads Only

## Active Workflows

### 1. Follow-up Automation ✅
**Purpose:** Send follow-ups to website leads who don't respond
**Trigger:** Daily (every 24 hours)
**What it does:**
- Checks Google Sheets CRM for leads >2 days old with no response
- Generates personalized follow-up emails
- Sends automatically
- Updates lead status

**Status:** Activate this workflow

---

### 2. Reply Handler ✅
**Purpose:** Monitor Gmail for email replies
**Trigger:** Every 30 minutes
**What it does:**
- Connects to Gmail via IMAP
- Fetches unread emails
- Classifies with AI
- Takes action based on classification
- Marks emails as read

**Status:** Activate this workflow (after Gmail IMAP setup)

---

## Inactive Workflows

### ❌ Lead Generation - Apollo
**Purpose:** Scrape leads from Apollo API
**Status:** DISABLED - Not using outbound leads yet
**Reason:** Focusing on website leads only

---

## How Website Leads Work

### Inbound Flow
```
User visits site → Chats with AI → Provides email →
  Lead saved to CRM → Strategy generated → Meeting link sent
```

### Follow-up Flow (if no meeting booked)
```
2 days later → Follow-up automation → Sends follow-up email →
  If reply → Reply handler → Classifies → Takes action
```

---

## Setup Instructions

### 1. Activate Follow-up Workflow
1. Open n8n
2. Open "Follow-up Automation" workflow
3. Click toggle switch to ON
4. Save
5. It will now run daily

### 2. Activate Reply Handler (Optional)
**Required:** Gmail IMAP credentials in `.env.local`

1. Open n8n
2. Open "Reply Handler" workflow
3. Click toggle switch to ON
4. Save
5. It will now run every 30 minutes

### 3. Delete/Ignore Apollo Workflow
1. In n8n, go to Workflows
2. Delete "Lead Generation - Apollo" workflow
3. Or leave it inactive (gray toggle)

---

## Testing the System

### Test 1: Website Lead Capture
1. Go to http://localhost:3000
2. Chat with AI consultant
3. Provide email when asked
4. Check Google Sheets "Leads" tab
5. Verify lead was saved

### Test 2: Email Generation
1. Check Brevo dashboard
2. Verify email was sent
3. Check email content

### Test 3: Follow-up Automation
1. Wait 2+ days after lead capture
2. Or manually change lead created_at date in Google Sheets
3. Run follow-up workflow manually
4. Check if follow-up email sent

### Test 4: Reply Handler (Optional)
1. Send a test email to your Gmail
2. Wait 30 minutes
3. Run reply handler workflow
4. Check if email was classified

---

## Monitoring

### Daily Checks
- [ ] Check Google Sheets for new leads
- [ ] Check Brevo for emails sent
- [ ] Check follow-up workflow executions
- [ ] Check reply handler executions

### Weekly Checks
- [ ] Review email open rates
- [ ] Check reply rates
- [ ] Review lead quality
- [ ] Optimize email content

---

## Next Steps (When Ready)

### Phase 2: Add Outbound Leads
When ready to add outbound lead generation:

**Option A:** Upgrade Apollo ($49/month)
- Re-import Apollo workflow
- Upgrade Apollo plan
- Add API key
- Activate workflow

**Option B:** Use Instantly.ai ($37/month)
- Set up Instantly.ai account
- Import leads from their database
- Create campaigns
- Integrate with Google Sheets

**Option C:** Use Hunter.io ($24/month)
- Set up Hunter.io account
- Create Hunter.io workflow
- Import to Google Sheets
- Use existing email automation

---

## Current System Architecture

```
┌─────────────────────────────────────────┐
│         WEBSITE CHATBOT                 │
│  - Lead capture                        │
│  - AI conversation                     │
│  - Strategy generation                 │
│  - Meeting booking                     │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│      GOOGLE SHEETS CRM                  │
│  - Leads tab                            │
│  - Conversations tab                    │
│  - Meetings tab                         │
│  - Email Logs tab                       │
└────────────┬────────────────────────────┘
             │
             ▼
┌─────────────────────────────────────────┐
│         EMAIL AUTOMATION                │
│  - AI email generation                 │
│  - Brevo sending                       │
│  - Follow-up automation (n8n)           │
│  - Reply handler (n8n)                 │
└─────────────────────────────────────────┘
```

---

## Benefits of Website-Only Approach

### ✅ Pros
- Free (no paid lead generation)
- Warm leads (already interested)
- Higher conversion rate
- Simpler system
- Easier to manage
- Better for testing

### ❌ Cons
- Limited volume
- Passive (wait for leads)
- Dependent on website traffic
- Slower growth

---

## Cost Analysis (Website Only)

### Current Monthly Costs
- OpenAI API: ~$27 (email generation)
- Brevo: Free (300/day)
- Google Sheets: Free
- n8n: Free (self-hosted)
- **Total: ~$27/month**

### Future Costs (Adding Outbound)
- Apollo: +$49/month
- OR Instantly.ai: +$37/month
- OR Hunter.io: +$24/month

---

## Success Metrics

### Track These:
- Website visitors → Leads
- Leads → Strategy requests
- Strategy → Meeting bookings
- Meetings → Deals closed
- Cost per lead
- ROI

### Target Metrics:
- Lead conversion: 5-10%
- Meeting booking: 20-30% of leads
- Deal close: 20-30% of meetings
- ROI: 10x+ on $27/month investment
