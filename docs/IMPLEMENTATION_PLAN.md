# Implementation Plan: Post-Meeting Sales Workflow

This document outlines the implementation plan for meeting completion, quote generation, quote tracking, contract signing, and AI meeting assistance.

---

## 1. Meeting Completion Workflow

### Objective
Allow admins to mark meetings as completed after the actual call, triggering quote generation.

### API Endpoint
**POST** `/api/meetings/complete`

### Request Body
```typescript
{
  meetingId: string;
  leadId: string;
  duration: number; // Actual duration in minutes
  notes: string; // Meeting notes
  outcome: 'qualified' | 'follow_up' | 'not_interested' | 'needs_info';
  nextSteps?: string;
  recordingUrl?: string; // Optional: Link to meeting recording
}
```

### Response
```typescript
{
  success: boolean;
  meeting: Meeting;
  lead: Lead;
}
```

### Implementation Steps
1. Create API route: `app/api/meetings/complete/route.ts`
2. Validate meeting exists and belongs to lead
3. Update meeting status to 'completed'
4. Update lead status based on outcome:
   - 'qualified' → 'meeting_complete'
   - 'follow_up' → 'nurturing'
   - 'not_interested' → 'lost'
   - 'needs_info' → 'engaged'
5. Save meeting notes to database
6. Log activity: `meeting_completed`
7. Send Discord notification: `notifyMeetingCompleted()`
8. If outcome is 'qualified', trigger quote generation (optional)

### Database Changes
- Add to `meetings` table:
  - `status` (enum: 'scheduled', 'completed', 'canceled')
  - `actual_duration` (integer)
  - `notes` (text)
  - `outcome` (enum: 'qualified', 'follow_up', 'not_interested', 'needs_info')
  - `recording_url` (text, nullable)

### Dependencies
- Supabase database (meetings table)
- Discord bot service
- Quote generation API (optional auto-trigger)

### Frontend Integration
- Admin dashboard: Add "Complete Meeting" button on meeting details
- Modal form: Enter notes, outcome, duration
- Auto-redirect to quote generation if qualified

---

## 2. Quote Generation System

### Objective
Generate quotes automatically after qualified meetings, with AI-powered pricing recommendations.

### API Endpoint
**POST** `/api/quotes/generate`

### Request Body
```typescript
{
  leadId: string;
  meetingId?: string; // Optional: Generate from meeting context
  customItems?: QuoteItem[]; // Optional: Override AI suggestions
}
```

### Response
```typescript
{
  success: boolean;
  quote: Quote;
  pdfUrl?: string;
}
```

### Quote Item Structure
```typescript
interface QuoteItem {
  title: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}
```

### Implementation Steps
1. Create API route: `app/api/quotes/generate/route.ts`
2. Fetch lead data (industry, project type, budget, timeline)
3. Fetch meeting notes (if meetingId provided)
4. Use AI to generate quote items based on:
   - Project type (AI Product, AI Automation, etc.)
   - Industry complexity
   - Timeline urgency
   - Budget range
5. Calculate pricing tiers:
   - Basic ($5K-$10K)
   - Standard ($10K-$25K)
   - Premium ($25K-$50K)
   - Enterprise ($50K+)
6. Create quote in database
7. Generate PDF (using jsPDF or similar)
8. Update lead status to 'quote_sent'
9. Log activity: `quote_generated`
10. Send Discord notification: `notifyQuoteSent()`
11. Send email to lead with quote PDF

### AI Prompt for Quote Generation
```
Generate a quote for a {industry} company looking to build a {project_type}.
Budget range: {budget}
Timeline: {timeline}
Meeting notes: {meeting_notes}

Provide 3-5 line items with descriptions and estimated pricing.
```

### Database Changes
- Ensure `quotes` table has:
  - `id` (uuid, primary key)
  - `lead_id` (uuid, foreign key)
  - `meeting_id` (uuid, nullable, foreign key)
  - `title` (text)
  - `items` (jsonb array of QuoteItem)
  - `subtotal` (decimal)
  - `tax` (decimal)
  - `total` (decimal)
  - `valid_until` (timestamp)
  - `status` (enum: 'draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired')
  - `pdf_url` (text, nullable)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

### Dependencies
- OpenAI API (for AI quote generation)
- jsPDF or PDFKit (for PDF generation)
- Email service (Resend)
- Discord bot service
- Supabase database

### Frontend Integration
- Admin dashboard: "Generate Quote" button on lead/meeting details
- Quote editor: Review and edit AI-generated items
- Preview: Show quote preview before sending
- Send: One-click send to lead

---

## 3. Quote Tracking System

### Objective
Track when leads view quotes and measure engagement.

### API Endpoint
**POST** `/api/quotes/track-view`

### Request Body
```typescript
{
  quoteId: string;
  leadId: string;
}
```

### Response
```typescript
{
  success: boolean;
  quote: Quote;
}
```

### Implementation Steps
1. Create API route: `app/api/quotes/track-view/route.ts`
2. Validate quote exists and belongs to lead
3. Update quote status to 'viewed'
4. Update `viewed_at` timestamp
5. Increment view count
6. Log activity: `quote_viewed`
7. Send Discord notification: `notifyQuoteViewed()`
8. If quote not viewed within 7 days, trigger follow-up email

### Database Changes
- Add to `quotes` table:
  - `viewed_at` (timestamp, nullable)
  - `view_count` (integer, default 0)
  - `last_viewed_ip` (text, nullable)

### Tracking Method
Option A: Pixel tracking (invisible 1x1 image in email)
Option B: Link tracking (unique URL parameters)
Option C: Page view tracking (when quote page loads)

Recommended: Option B (link tracking) + Option C (page view)

### Frontend Integration
- Quote page: Call tracking API on page load
- Email: Use tracking links in quote email
- Admin dashboard: Show view count and last viewed time

---

## 4. Contract Signing Integration

### Objective
Integrate with e-signature services (DocuSign/HelloSign) for contract signing.

### API Endpoints

**POST** `/api/contracts/create`
```typescript
{
  leadId: string;
  quoteId: string;
  templateId?: string; // Optional: Use predefined template
}
```

**POST** `/api/contracts/webhook` (for DocuSign/HelloSign events)
```typescript
{
  event: 'signed' | 'declined' | 'viewed';
  contractId: string;
  envelopeId?: string;
}
```

### Implementation Steps

#### Step 1: Contract Creation
1. Create API route: `app/api/contracts/create/route.ts`
2. Fetch lead and quote data
3. Generate contract document (PDF)
4. Send to e-signature service (DocuSign or HelloSign)
5. Get signing URL
6. Save contract to database with status 'pending'
7. Send signing URL to lead via email
8. Log activity: `contract_created`
9. Send Discord notification

#### Step 2: Webhook Handler
1. Create API route: `app/api/contracts/webhook/route.ts`
2. Validate webhook signature
3. Process events:
   - 'signed' → Update status to 'signed', lead to 'customer'
   - 'declined' → Update status to 'declined', lead to 'lost'
   - 'viewed' → Update status to 'viewed'
4. Log activity
5. Send Discord notification

### Database Changes
- Ensure `contracts` table has:
  - `id` (uuid, primary key)
  - `lead_id` (uuid, foreign key)
  - `quote_id` (uuid, foreign key)
  - `status` (enum: 'draft', 'pending', 'viewed', 'signed', 'declined', 'expired')
  - `envelope_id` (text, nullable) // DocuSign/HelloSign ID
  - `signing_url` (text, nullable)
  - `signed_at` (timestamp, nullable)
  - `pdf_url` (text, nullable)
  - `created_at` (timestamp)
  - `updated_at` (timestamp)

### Dependencies
- DocuSign API or HelloSign API
- Environment variables:
  - `DOCUSIGN_API_KEY` or `HELLOSIGN_API_KEY`
  - `DOCUSIGN_ACCOUNT_ID` or `HELLOSIGN_CLIENT_ID`
- Email service
- Discord bot service

### Frontend Integration
- Admin dashboard: "Send Contract" button on quote details
- Contract template editor (optional)
- Contract status tracking
- Signed contract download

---

## 5. AI Meeting Assistance

### Objective
Provide AI transcription, summarization, and coaching during or after meetings.

### Options

#### Option A: Post-Meeting AI Summary (Recommended - Simpler)
- Upload recording/transcript after meeting
- AI generates summary and action items
- Auto-save to CRM
- Quote recommendations

#### Option B: Real-Time AI Coaching (Advanced)
- AI bot joins meeting via Zoom/Google Meet
- Real-time transcription
- Live coaching suggestions
- Auto-generated quote after call

#### Option C: Integration with Fireflies/Otter (External Service)
- Connect to Fireflies.ai or Otter.ai
- Auto-sync transcriptions to CRM
- AI-generated meeting summaries

### Implementation Plan (Option A - Post-Meeting Summary)

#### API Endpoint
**POST** `/api/meetings/transcribe`

#### Request Body
```typescript
{
  meetingId: string;
  audioFile?: File; // Upload audio file
  transcript?: string; // Or provide transcript
  recordingUrl?: string; // Or provide recording URL
}
```

#### Response
```typescript
{
  success: boolean;
  summary: {
    keyPoints: string[];
    actionItems: string[];
    sentiment: 'positive' | 'neutral' | 'negative';
    budgetMentioned?: string;
    timelineMentioned?: string;
    objections?: string[];
    nextSteps?: string[];
  };
  quoteRecommendations?: QuoteItem[];
}
```

#### Implementation Steps
1. Create API route: `app/api/meetings/transcribe/route.ts`
2. If audio file provided:
   - Transcribe using OpenAI Whisper API
3. If transcript provided, skip transcription
4. Send transcript to GPT-4 for analysis:
   - Extract key points
   - Identify action items
   - Analyze sentiment
   - Extract budget/timeline mentions
   - Identify objections
   - Suggest next steps
5. Generate quote recommendations based on discussion
6. Save summary to meeting notes
7. Log activity: `meeting_transcribed`
8. Send Discord notification with summary

#### AI Prompt for Meeting Analysis
```
Analyze this meeting transcript and provide:
1. Key points discussed (3-5 bullet points)
2. Action items (with owner if mentioned)
3. Overall sentiment (positive/neutral/negative)
4. Budget mentioned (if any)
5. Timeline mentioned (if any)
6. Objections raised (if any)
7. Suggested next steps
8. Quote recommendations based on project scope discussed

Transcript: {transcript}
```

### Dependencies
- OpenAI Whisper API (for transcription)
- OpenAI GPT-4 API (for analysis)
- Supabase database
- Discord bot service

### Environment Variables
```bash
OPENAI_API_KEY=sk-xxx
WHISPER_MODEL=whisper-1
```

### Frontend Integration
- Admin dashboard: "Upload Recording" button on meeting details
- Progress indicator during transcription
- Summary display after processing
- One-click generate quote from recommendations

---

## Implementation Order

### Phase 1: Core Workflow (Priority: High)
1. **Meeting Completion Workflow** - Basic functionality
2. **Quote Generation System** - Manual + AI suggestions
3. **Quote Tracking** - Basic view tracking

### Phase 2: Contract Integration (Priority: Medium)
4. **Contract Signing** - DocuSign/HelloSign integration

### Phase 3: AI Enhancement (Priority: Low)
5. **AI Meeting Assistance** - Post-meeting summary

---

## File Structure

```
app/api/
├── meetings/
│   ├── complete/
│   │   └── route.ts
│   └── transcribe/
│       └── route.ts
├── quotes/
│   ├── generate/
│   │   └── route.ts
│   └── track-view/
│       └── route.ts
└── contracts/
    ├── create/
    │   └── route.ts
    └── webhook/
        └── route.ts

app/lib/
├── quoteService.ts (new)
├── contractService.ts (new)
└── meetingTranscriptionService.ts (new)
```

---

## Database Migration Script

```sql
-- Update meetings table
ALTER TABLE meetings
ADD COLUMN status TEXT DEFAULT 'scheduled',
ADD COLUMN actual_duration INTEGER,
ADD COLUMN notes TEXT,
ADD COLUMN outcome TEXT,
ADD COLUMN recording_url TEXT;

-- Update quotes table
ALTER TABLE quotes
ADD COLUMN viewed_at TIMESTAMP,
ADD COLUMN view_count INTEGER DEFAULT 0,
ADD COLUMN last_viewed_ip TEXT;

-- Ensure contracts table exists
CREATE TABLE IF NOT EXISTS contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id),
  quote_id UUID REFERENCES quotes(id),
  status TEXT DEFAULT 'draft',
  envelope_id TEXT,
  signing_url TEXT,
  signed_at TIMESTAMP,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## Testing Checklist

### Meeting Completion
- [ ] Complete meeting with valid data
- [ ] Update lead status correctly
- [ ] Discord notification sent
- [ ] Activity logged

### Quote Generation
- [ ] Generate quote from lead data
- [ ] AI generates relevant items
- [ ] PDF generated successfully
- [ ] Email sent to lead
- [ ] Discord notification sent

### Quote Tracking
- [ ] Track quote view
- [ ] Update view count
- [ ] Discord notification sent
- [ ] Follow-up email triggered (if needed)

### Contract Signing
- [ ] Create contract from quote
- [ ] Send signing URL to lead
- [ ] Webhook receives signed event
- [ ] Lead status updated to customer
- [ ] Discord notification sent

### AI Meeting Assistance
- [ ] Upload audio file
- [ ] Transcription completes
- [ ] Summary generated
- [ ] Quote recommendations accurate
- [ ] Summary saved to CRM

---

## Notes

- All APIs should include error handling and validation
- Use environment variables for sensitive data
- Implement rate limiting for public endpoints
- Add logging for debugging
- Consider caching for frequently accessed data
- Test with real data before production deployment
