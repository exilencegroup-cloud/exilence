# API Testing Guide

This guide provides test commands for the post-meeting sales workflow APIs.

## Prerequisites

1. Run the database migration in Supabase SQL Editor:
   - Open `docs/DATABASE_MIGRATION.sql`
   - Copy and paste into Supabase SQL Editor
   - Execute the script

2. Ensure environment variables are configured:
   - `OPENAI_API_KEY` - Required for quote generation and transcription
   - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` - Required for database operations
   - `DISCORD_BOT_TOKEN` and `DISCORD_CHANNEL_ID` - Required for notifications

---

## Test 1: Meeting Completion API

**Endpoint:** `POST /api/meetings/complete`

```bash
curl -X POST http://localhost:3000/api/meetings/complete \
  -H "Content-Type: application/json" \
  -d '{
    "meetingId": "your-meeting-id",
    "duration": 30,
    "notes": "Great meeting, client is interested in AI automation",
    "outcome": "qualified",
    "nextSteps": "Send detailed proposal",
    "recordingUrl": "https://example.com/recording"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "meeting": { ... },
  "lead": { ... }
}
```

---

## Test 2: Quote Generation API

**Endpoint:** `POST /api/quotes/generate`

```bash
curl -X POST http://localhost:3000/api/quotes/generate \
  -H "Content-Type: application/json" \
  -d '{
    "leadId": "your-lead-id",
    "meetingId": "your-meeting-id"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "quote": {
    "id": "...",
    "title": "AI Implementation Quote - Company Name",
    "items": [ ... ],
    "total": 45000,
    "status": "sent"
  },
  "pdfUrl": null
}
```

---

## Test 3: Quote Tracking API

**Endpoint:** `POST /api/quotes/track-view`

```bash
curl -X POST http://localhost:3000/api/quotes/track-view \
  -H "Content-Type: application/json" \
  -d '{
    "quoteId": "your-quote-id",
    "leadId": "your-lead-id"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "quote": {
    "id": "...",
    "status": "viewed",
    "viewed_at": "2026-04-25T...",
    "view_count": 1
  }
}
```

---

## Test 4: Contract Creation API

**Endpoint:** `POST /api/contracts/create`

```bash
curl -X POST http://localhost:3000/api/contracts/create \
  -H "Content-Type: application/json" \
  -d '{
    "leadId": "your-lead-id",
    "quoteId": "your-quote-id"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "contract": {
    "id": "...",
    "lead_id": "...",
    "quote_id": "...",
    "status": "pending"
  },
  "signingUrl": "https://exilence.com/contracts/.../sign"
}
```

---

## Test 5: Contract Webhook API

**Endpoint:** `POST /api/contracts/webhook`

```bash
curl -X POST http://localhost:3000/api/contracts/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "event": "signed",
    "contractId": "your-contract-id",
    "envelopeId": "envelope-123"
  }'
```

**Expected Response:**
```json
{
  "success": true
}
```

---

## Test 6: Meeting Transcription API

**Endpoint:** `POST /api/meetings/transcribe`

```bash
curl -X POST http://localhost:3000/api/meetings/transcribe \
  -F "meetingId=your-meeting-id" \
  -F "audioFile=@/path/to/audio.mp3"
```

Or with transcript:

```bash
curl -X POST http://localhost:3000/api/meetings/transcribe \
  -F "meetingId=your-meeting-id" \
  -F "transcript=This is the meeting transcript..."
```

**Expected Response:**
```json
{
  "success": true,
  "summary": {
    "keyPoints": ["..."],
    "actionItems": ["..."],
    "sentiment": "positive",
    "budgetMentioned": "$25,000",
    "timelineMentioned": "3 months",
    "objections": [],
    "nextSteps": ["..."],
    "quoteRecommendations": [...]
  }
}
```

---

## Test Data Setup

To test these APIs, you'll need:

1. **A lead in the database:**
   - Create via Contact Form or Exile Agent
   - Or insert directly via Supabase

2. **A meeting for the lead:**
   - Book via Calendly
   - Or insert directly via Supabase

3. **A quote for the lead:**
   - Generate via Quote Generation API
   - Or insert directly via Supabase

---

## Manual Database Setup (for testing)

If you need to create test data manually in Supabase:

```sql
-- Create a test lead
INSERT INTO leads (id, name, email, company, industry, status, score, created_at, updated_at)
VALUES (
  'test-lead-1',
  'Test User',
  'test@example.com',
  'Test Company',
  'Technology',
  'new',
  8,
  NOW(),
  NOW()
);

-- Create a test meeting
INSERT INTO meetings (id, lead_id, type, scheduled_at, duration, status, created_at, updated_at)
VALUES (
  'test-meeting-1',
  'test-lead-1',
  'strategy_call',
  NOW() + INTERVAL '1 day',
  30,
  'scheduled',
  NOW(),
  NOW()
);
```

---

## Verification Checklist

After running tests, verify:

- [ ] Meeting status updated to 'completed'
- [ ] Lead status updated based on outcome
- [ ] Quote created with AI-generated items
- [ ] Quote email sent to lead
- [ ] Discord notifications received
- [ ] Contract created with signing URL
- [ ] Contract webhook updates status correctly
- [ ] Transcription saved to meeting notes
- [ ] Activity logs created for all events

---

## Troubleshooting

**"Lead not found" error:**
- Verify lead ID exists in database
- Check Supabase connection

**"Meeting not found" error:**
- Verify meeting ID exists in database
- Check meeting belongs to the lead

**"OpenAI API error" (quote generation):**
- Verify OPENAI_API_KEY is set
- Check API key has credits

**"OpenAI Whisper API error" (transcription):**
- Verify OPENAI_API_KEY is set
- Check audio file format (mp3, wav, m4a supported)

**Discord notification not sent:**
- Verify DISCORD_BOT_TOKEN and DISCORD_CHANNEL_ID
- Check bot has permission to post in channel

**Email not sent:**
- Verify EMAIL_API_KEY (Resend)
- Check sender domain is verified in Resend
