require('dotenv').config();
const CHANNEL_ID = "1496592847435202607";
console.log("CHANNEL_ID:", CHANNEL_ID);

console.log("CHANNEL:", process.env.DISCORD_CHANNEL_ID);
console.log("TOKEN:", process.env.DISCORD_BOT_TOKEN);

const { Client, GatewayIntentBits } = require('discord.js');
require('dotenv').config({ path: '.env.local' });

// Configuration
const WEBHOOK_URL = process.env.NEXT_PUBLIC_BASE_URL 
  ? `${process.env.NEXT_PUBLIC_BASE_URL}/api/discord/webhook`
  : 'http://localhost:3001/api/discord/webhook';

const DISCORD_CHANNEL_ID = process.env.DISCORD_CHANNEL_ID;
const DISCORD_BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;

if (!DISCORD_BOT_TOKEN) {
  console.error('DISCORD_BOT_TOKEN not found in .env.local');
  process.exit(1);
}

if (!DISCORD_CHANNEL_ID) {
  console.error('DISCORD_CHANNEL_ID not found in .env.local');
  process.exit(1);
}

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  console.log(`📡 Listening for messages in channel: ${DISCORD_CHANNEL_ID}`);
  console.log(`🔗 Webhook URL: ${WEBHOOK_URL}`);
});

client.on('messageCreate', async (message) => {
  if (message.channel.id !== CHANNEL_ID) return;
  // Ignore messages from bots
  if (message.author.bot) return;

  // Only process messages from the specified channel
  if (message.channelId !== DISCORD_CHANNEL_ID) return;

  // Ignore command messages (start with /)
  if (message.content.startsWith('/')) return;

  console.log(`📩 Message received: ${message.content}`);

  try {
    const payload = {
      content: message.content,
      author: {
        id: message.author.id,
        username: message.author.username,
      },
      channel_id: message.channelId,
      message_id: message.id,
    };
    
    console.log('📤 Sending payload to webhook:', JSON.stringify(payload, null, 2));
    
    // Send message to webhook for AI processing
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Webhook error:', response.status, errorText);
      message.reply('Sorry, I encountered an error processing your message.').catch(err => {
        console.error('Failed to send error reply:', err);
      });
      return;
    }

    const data = await response.json();
    console.log('✅ Webhook response:', data);

    // The webhook handles the reply directly, so we don't need to do anything here
  } catch (error) {
    console.error('❌ Error processing message:', error);
    message.reply('Sorry, I encountered an error processing your message.').catch(err => {
      console.error('Failed to send error reply:', err);
    });
  }
});

// Login to Discord
client.login(process.env.DISCORD_BOT_TOKEN);

// Handle errors
client.on('error', (error) => {
  console.error('Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});
