import { randomUUID } from 'node:crypto';
import tls from 'node:tls';

interface BrevoSmtpMessage {
  to: string | string[];
  from: string;
  subject: string;
  html?: string;
  text?: string;
  replyTo?: string;
}

interface BrevoSmtpResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider: 'Brevo SMTP';
}

const SMTP_HOST = 'smtp-relay.brevo.com';
const SMTP_PORT = 465;

export async function sendEmailViaBrevoSmtp(message: BrevoSmtpMessage): Promise<BrevoSmtpResult> {
  const password = process.env.BREVO_SMTP_KEY;
  const login = process.env.BREVO_SMTP_LOGIN;

  if (!password) {
    return {
      success: false,
      error: 'BREVO_SMTP_KEY is not configured',
      provider: 'Brevo SMTP',
    };
  }

  if (!login) {
    return {
      success: false,
      error: 'BREVO_SMTP_LOGIN is not configured. Brevo SMTP requires the SMTP login email as username and the SMTP key as password.',
      provider: 'Brevo SMTP',
    };
  }

  try {
    const recipients = Array.isArray(message.to) ? message.to : [message.to];
    const messageId = `<business-opportunity-${randomUUID()}@exilence.tech>`;
    const email = buildMimeMessage(message, recipients, messageId);
    const socket = await connectSmtp();

    try {
      await readSmtpResponse(socket);
      await sendCommand(socket, `EHLO exilence.tech`, 250);
      await sendCommand(socket, 'AUTH LOGIN', 334);
      await sendCommand(socket, Buffer.from(login).toString('base64'), 334);
      await sendCommand(socket, Buffer.from(password).toString('base64'), 235);
      await sendCommand(socket, `MAIL FROM:<${message.from}>`, 250);

      for (const recipient of recipients) {
        await sendCommand(socket, `RCPT TO:<${recipient}>`, [250, 251]);
      }

      await sendCommand(socket, 'DATA', 354);
      await sendCommand(socket, `${email}\r\n.`, 250);
      await sendCommand(socket, 'QUIT', 221);
    } finally {
      socket.end();
      socket.destroy();
    }

    return {
      success: true,
      messageId,
      provider: 'Brevo SMTP',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Brevo SMTP send failed',
      provider: 'Brevo SMTP',
    };
  }
}

function connectSmtp() {
  return new Promise<tls.TLSSocket>((resolve, reject) => {
    const socket = tls.connect(
      {
        host: SMTP_HOST,
        port: Number(process.env.BREVO_SMTP_PORT || SMTP_PORT),
        servername: SMTP_HOST,
      },
      () => resolve(socket)
    );

    socket.setTimeout(30000);
    socket.once('error', reject);
    socket.once('timeout', () => reject(new Error('Brevo SMTP connection timed out')));
  });
}

function sendCommand(socket: tls.TLSSocket, command: string, expected: number | number[]) {
  return new Promise<string>((resolve, reject) => {
    const expectedCodes = Array.isArray(expected) ? expected : [expected];

    readSmtpResponse(socket)
      .then((response) => {
        const code = Number(response.slice(0, 3));
        if (!expectedCodes.includes(code)) {
          reject(new Error(`SMTP command failed after ${sanitizeCommand(command)}: ${response}`));
          return;
        }
        resolve(response);
      })
      .catch(reject);

    socket.write(`${command}\r\n`);
  });
}

function readSmtpResponse(socket: tls.TLSSocket) {
  return new Promise<string>((resolve, reject) => {
    let buffer = '';

    const onData = (chunk: Buffer) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split(/\r?\n/).filter(Boolean);
      const lastLine = lines[lines.length - 1] || '';

      if (/^\d{3}\s/.test(lastLine)) {
        cleanup();
        resolve(buffer.trim());
      }
    };

    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };

    const onTimeout = () => {
      cleanup();
      reject(new Error('Brevo SMTP response timed out'));
    };

    const cleanup = () => {
      socket.off('data', onData);
      socket.off('error', onError);
      socket.off('timeout', onTimeout);
    };

    socket.on('data', onData);
    socket.once('error', onError);
    socket.once('timeout', onTimeout);
  });
}

function buildMimeMessage(message: BrevoSmtpMessage, recipients: string[], messageId: string) {
  const boundary = `exilence-${randomUUID()}`;
  const text = message.text || stripHtml(message.html || '');
  const html = message.html || textToHtml(text);
  const headers = [
    `From: EXILENCE <${message.from}>`,
    `To: ${recipients.join(', ')}`,
    message.replyTo ? `Reply-To: ${message.replyTo}` : '',
    `Subject: ${encodeHeader(message.subject)}`,
    `Message-ID: ${messageId}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].filter(Boolean);

  return [
    headers.join('\r\n'),
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    text,
    `--${boundary}`,
    'Content-Type: text/html; charset=utf-8',
    'Content-Transfer-Encoding: 8bit',
    '',
    html,
    `--${boundary}--`,
  ].join('\r\n');
}

function textToHtml(value: string) {
  return value
    .split('\n')
    .map((line) => line ? escapeHtml(line) : '&nbsp;')
    .join('<br />');
}

function stripHtml(value: string) {
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function encodeHeader(value: string) {
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

function sanitizeCommand(command: string) {
  if (/^[A-Za-z0-9+/=]+$/.test(command) && command.length > 20) return '[secret]';
  return command.replace(/AUTH\s+.*/i, 'AUTH [redacted]');
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
