# Discord Bot Setup for Lead Notifications

This guide explains how to configure a Discord bot to receive lead notifications and high-value lead alerts.

## Prerequisites

- A Discord account
- A Discord server where you want to receive notifications
- Admin permissions on the server

## Step 1: Create Discord Application

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application**
3. Enter a name (e.g., "Exilence Lead Bot")
4. Click **Create**

## Step 2: Create Bot User

1. In the left sidebar, click **Bot**
2. Click **Add Bot**
3. Confirm by clicking **Yes, do it!**
4. Configure bot settings:
   - **Public Bot**: Off (recommended for private use)
   - **Message Content Intent**: Enable this (required for bot to read messages)
   - **Server Members Intent**: Enable if needed
   - **Presence Intent**: Enable if needed
5. Click **Save Changes**

## Step 3: Generate Bot Token

1. On the Bot page, click **Reset Token** (or copy existing token)
2. Copy the token (e.g., `MTAw...`)
3. **Important:** This token will only be shown once. Save it securely.

## Step 4: Invite Bot to Your Server

1. In the left sidebar, click **OAuth2** > **URL Generator**
2. Under **Scopes**, check:
   - `bot`
   - `applications.commands`
3. Under **Bot Permissions**, check:
   - `Send Messages`
   - `Embed Links`
   - `Read Messages/View Channels`
   - `Read Message History`
4. Copy the generated URL at the bottom
5. Paste the URL in your browser
6. Select your server from the dropdown
7. Click **Authorize**
8. Complete the CAPTCHA if prompted

## Step 5: Get Channel ID

1. Go to your Discord server
2. Navigate to the channel where you want notifications
3. Enable Developer Mode in Discord:
   - User Settings (gear icon) > Advanced > Enable Developer Mode
4. Right-click on the channel
5. Select **Copy ID**
6. Save this ID (e.g., `123456789012345678`)

## Step 6: Get Server (Guild) ID

1. Right-click on your server name in the top-left
2. Select **Copy ID**
3. Save this ID (e.g., `987654321098765432`)

## Step 7: Get Client ID

1. Go back to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. On the **General Information** page, copy the **Application ID**
4. This is your Client ID

## Step 8: Add to Environment Variables

Add the following to your `.env.local` file:

```bash
DISCORD_BOT_TOKEN=your_bot_token_here
DISCORD_CLIENT_ID=your_client_id_here
DISCORD_GUILD_ID=your_guild_id_here
DISCORD_CHANNEL_ID=your_channel_id_here
```

Example:
```bash
DISCORD_BOT_TOKEN=MTAwNjM2MjM4NDM4NjI3MjQxMQ.GxXxxx.xxx
DISCORD_CLIENT_ID=1006362384386272411
DISCORD_GUILD_ID=987654321098765432
DISCORD_CHANNEL_ID=123456789012345678
```

## Alternative: Use Discord Webhook (Simpler)

If you don't need a full bot, you can use a webhook:

1. Go to your Discord server
2. Click the gear icon next to the channel name
3. Go to **Integrations** > **Webhooks**
4. Click **New Webhook**
5. Name it (e.g., "Exilence Notifications")
6. Copy the Webhook URL
7. Add to `.env.local`:

```bash
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/123456/xxxxx
```

## Step 9: Test the Configuration

Create a test lead via the contact form or Exile Agent to trigger a notification.

## How Notifications Work

The Discord bot sends notifications for:

### Standard Notifications
- **New Lead** - When a lead is created
- **Email Opened** - When a lead opens an email
- **Email Clicked** - When a lead clicks a link in an email
- **Meeting Scheduled** - When a meeting is booked
- **Meeting Completed** - When a meeting is finished
- **Quote Sent** - When a quote is generated
- **Quote Viewed** - When a lead views a quote
- **Contract Signed** - When a contract is signed

### High-Value Lead Alerts (Score 8+)
- Urgent red notification with 🚨 emoji
- Full lead details (name, email, company, industry, revenue, source, project type, timeline)
- Direct link to admin dashboard
- Triggers automatically when lead score ≥ 8

## Notification Format

### Standard Notification
```
🔔 **New Lead: John Doe**

**Lead: John Doe**
- Email: john@example.com
- Company: Acme Inc
- Industry: Ecommerce
- Score: 7/10
- Status: new
- Created: 1/1/2026

💬 **Reply to this message to ask details or suggest actions.**
```

### High-Value Alert
```
🚨 **HIGH-VALUE LEAD ALERT** 🚨

**John Doe** - Score: 9/10

⚡ **Action Required: Prioritize this lead immediately!**

🔥 High-Value Lead Detected
This lead scored 9/10 and should be prioritized for immediate follow-up.
```

## Interactive Commands

The bot supports these commands (when using bot token, not webhook):

- `/lead [id]` - Get lead details
- `/schedule [id] [time]` - Schedule meeting
- `/quote [id]` - Generate quote
- `/status [id]` - Get lead status

## Troubleshooting

### "Invalid Token" error

- Verify the bot token is correct
- Regenerate the token if needed
- Ensure no extra spaces in `.env.local`

### "Missing Permissions" error

- Re-invite the bot with correct permissions
- Ensure bot has "Send Messages" and "Embed Links" permissions
- Check bot role in server settings

### No notifications appearing

- Verify channel ID is correct
- Check bot is in the server
- Ensure bot has permission to post in the channel
- Check server logs for errors
- Verify environment variables are loaded

### High-value alerts not triggering

- Verify lead score is ≥ 8
- Check `sendHighValueLeadAlert` is being called
- Review Discord bot service logs

## Security Notes

- **Never commit `.env.local` to version control**
- **Never share your bot token**
- Bot tokens can be regenerated from Discord Developer Portal
- Consider using a private server for sensitive notifications
- Revoke tokens if compromised

## Revoking Access

If you need to revoke access:

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Select your application
3. Go to **Bot** section
4. Click **Reset Token** to invalidate the old token
5. Update your `.env.local` with the new token
6. Or delete the application entirely

## Additional Features

### Custom Notification Channel

You can set up different channels for different notification types by modifying the `sendDiscordNotification` function in `app/lib/discordBotService.ts`.

### Notification Filtering

To filter notifications by lead score or other criteria, modify the notification logic in `app/api/crm/saveLead/route.ts`.

### Custom Embed Styling

The notification embeds can be customized in the `formatNotificationMessage` function in `app/lib/discordBotService.ts`.
