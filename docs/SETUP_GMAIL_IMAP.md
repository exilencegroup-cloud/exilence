# Gmail IMAP Setup for Email Reply Handler

This guide explains how to configure Gmail IMAP credentials for the automatic email reply handler.

## Prerequisites

- A Gmail account (use `exilencegroup@gmail.com` or your business email)
- 2-Step Verification enabled on the Google Account

## Step 1: Enable 2-Step Verification

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Sign in with your Google account
3. Under "Signing in to Google", click **2-Step Verification**
4. If not enabled, click **Get Started** and follow the prompts
5. Once enabled, proceed to Step 2

## Step 2: Generate App Password

1. While still on the 2-Step Verification page, scroll down to "App passwords"
2. Click **App passwords**
3. You may need to sign in again
4. In the "Select app" dropdown, choose **Mail** or **Custom (custom name)**
5. If choosing Custom, enter a name like "Exilence Email Handler"
6. Click **Generate**
7. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
8. **Important:** This password will only be shown once. Save it securely.

## Step 3: Add to Environment Variables

Add the following to your `.env.local` file:

```bash
GMAIL_IMAP_USER=exilencegroup@gmail.com
GMAIL_IMAP_PASSWORD=your_16_char_app_password_here
```

**Note:** Remove any spaces from the app password when adding to `.env.local`

Example:
```bash
GMAIL_IMAP_USER=exilencegroup@gmail.com
GMAIL_IMAP_PASSWORD=abcdefghijklmn
```

## Step 4: Test the Configuration

You can test the email reply handler by running:

```bash
curl -X POST http://localhost:3000/api/email/replyHandler
```

Or navigate to the endpoint in your browser (POST request required).

## Step 5: Set Up Automated Checking (Optional)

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

This checks for new email replies every 15 minutes.

### Option B: External Cron Service

Use a service like cron-job.org or EasyCron to call:
```
POST https://exilence.com/api/email/replyHandler
```

## How It Works

The email reply handler:

1. Connects to Gmail via IMAP
2. Fetches unread emails
3. Classifies each email using AI:
   - **Interested** → Sends Calendly link
   - **Not Now** → Schedules follow-up, marks lead as nurturing
   - **Not Interested** → Stops sequence, marks lead as lost
   - **Question** → Generates AI response
4. Sends auto-response based on classification
5. Updates lead status in CRM
6. Marks email as read

## Troubleshooting

### "Authentication failed" error

- Verify 2-Step Verification is enabled
- Regenerate the App Password
- Ensure no spaces in the password in `.env.local`
- Check that the email address is correct

### "Connection timeout" error

- Check your network connection
- Verify Gmail IMAP is accessible (imap.gmail.com:993)
- Check if firewall is blocking the connection

### No emails being processed

- Ensure there are unread emails in the inbox
- Check the cron job is running (if configured)
- Review server logs for errors

## Security Notes

- **Never commit `.env.local` to version control**
- **Never share your App Password**
- App Passwords can be revoked from Google Account Security page
- Consider using a dedicated Gmail account for this purpose

## Revoking Access

If you need to revoke access:

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Scroll to "App passwords"
3. Click the trash icon next to the password you want to revoke
4. Generate a new password and update your `.env.local`
