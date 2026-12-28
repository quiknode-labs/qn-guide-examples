// Sends one signed sample delivery and one tampered copy to the local receiver.
import { createHmac, randomBytes } from 'node:crypto';

const token = process.env.QN_SECURITY_TOKEN?.split(',')[0]?.trim();
if (!token) throw new Error('Set QN_SECURITY_TOKEN in .env');
const url = `http://localhost:${process.env.PORT ?? 3000}`;

// A real fill from a test run on Hyperliquid mainnet.
const body = JSON.stringify([
  { block: 1262428968, time: '2026-12-18T16:15:07.355742294', wallet: '0x6a9e481d930f8502e651baab32bf3fc7a1a313a6', coin: 'xyz:SOXL', side: 'B', dir: 'Open Long', sz: '39.51', px: '43.118', closedPnl: '0.0' },
]);

async function post(payload: string, label: string) {
  const nonce = randomBytes(16).toString('hex');
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHmac('sha256', token!).update(nonce + timestamp + body).digest('hex');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'stream-name': 'send-test', 'x-qn-nonce': nonce, 'x-qn-timestamp': timestamp, 'x-qn-signature': signature },
    body: payload,
  });
  console.log(`${label}: HTTP ${res.status}`);
}

await post(body, 'Signed sample');
await post(body.replace('39.51', '3951'), 'Tampered body');
