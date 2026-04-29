import { NextRequest, NextResponse } from 'next/server';
import { processDiscordMessage } from '../../../lib/discordBotService';

// Discord webhook endpoint to receive messages and reply
export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();

    console.log('Webhook received payload:', JSON.stringify(payload, null, 2));

    // Handle Discord ping (for webhook verification)
    if (payload.type === 1) {
      return NextResponse.json({ type: 1 });
    }

    // Extract message content and user info
    const message = payload.message?.content || payload.content || '';
    const userId = payload.message?.author?.id || payload.author?.id || 'unknown';
    const channelId = payload.channel_id;

    console.log('Discord message received:', message, 'from user:', userId, 'channel:', channelId);

    if (!message) {
      console.error('No message content found in payload');
      return NextResponse.json({ error: 'No message content' }, { status: 400 });
    }

    // Process the message and get AI response
    console.log('Calling processDiscordMessage...');
    const response = await processDiscordMessage(message, userId);
    console.log('AI response:', response);

    // Send reply back to Discord
    if (response && response.trim()) {
      const botToken = process.env.DISCORD_BOT_TOKEN;
      
      if (!botToken) {
        console.error('Discord bot token not configured');
        return NextResponse.json({ error: 'Bot not configured' }, { status: 500 });
      }

      const discordResponse = await fetch(`https://discord.com/api/v10/channels/${channelId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bot ${botToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: response,
        }),
      });

      if (!discordResponse.ok) {
        const errorText = await discordResponse.text();
        console.error('Failed to send Discord reply:', discordResponse.status, errorText);
        return NextResponse.json({ error: 'Failed to send reply', details: errorText }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Discord webhook error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack');
    return NextResponse.json({ error: 'Internal server error', details: String(error) }, { status: 500 });
  }
}
