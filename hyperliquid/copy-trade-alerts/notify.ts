const TELEGRAM_MAX_CHARS = 4096;

// Prints the alert, and posts it to Telegram when both Telegram values are set.
export async function sendAlert(text: string): Promise<void> {
  console.log(text);
  const bot = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!bot || !chat) return;

  const res = await fetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text: text.slice(0, TELEGRAM_MAX_CHARS) }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) console.warn(`Telegram returned HTTP ${res.status}`);
}
