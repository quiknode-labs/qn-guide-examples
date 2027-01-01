import { createServer, type IncomingMessage } from 'node:http';
import { verifySignature } from './verify.js';
import { formatAlert } from './format.js';
import { sendAlert } from './notify.js';

// One token per alert, separated by commas.
const tokens = (process.env.QN_SECURITY_TOKEN ?? '').split(',').map(t => t.trim()).filter(Boolean);
if (tokens.length === 0) {
  console.error('Set QN_SECURITY_TOKEN in .env');
  process.exit(1);
}
const port = Number(process.env.PORT ?? 3000);
const MAX_BODY_BYTES = 5 * 1024 * 1024;

// Your endpoint logic goes here. Swap sendAlert for a trading bot, a queue, or any service.
async function handleAlert(payload: unknown, source: string): Promise<void> {
  await sendAlert(`Onchain alert (${source})\n${formatAlert(payload)}`);
}

const header = (req: IncomingMessage, name: string) => {
  const v = req.headers[name];
  return Array.isArray(v) ? v[0] : v;
};

createServer(async (req, res) => {
  if (req.method !== 'POST') {
    res.writeHead(405).end();
    return;
  }

  // Keep the raw bytes: the signature covers the body exactly as sent.
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      res.writeHead(413).end();
      req.destroy();
      return;
    }
    chunks.push(chunk);
  }
  const rawBody = Buffer.concat(chunks);

  const ok = tokens.some(token => verifySignature(
    token,
    header(req, 'x-qn-nonce'),
    header(req, 'x-qn-timestamp'),
    header(req, 'x-qn-signature'),
    rawBody,
  ));
  if (!ok) {
    console.warn('Rejected a request: missing, old, or invalid signature');
    res.writeHead(401).end();
    return;
  }

  // Reply first so a slow Telegram call does not hold the delivery open.
  res.writeHead(200).end();

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    console.warn('Signed body is not JSON');
    return;
  }

  try {
    await handleAlert(payload, header(req, 'stream-name') ?? 'Quicknode');
  } catch (err) {
    console.error('Alert failed:', err instanceof Error ? err.message : err);
  }
}).listen(port, () => console.log(`Receiver listening on http://localhost:${port}`));
