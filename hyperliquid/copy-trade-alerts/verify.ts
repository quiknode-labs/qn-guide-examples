import { createHmac, timingSafeEqual } from 'node:crypto';

const MAX_AGE_SECONDS = 300;
const seenNonces = new Map<string, number>();

// Quicknode signs nonce + timestamp + raw body with HMAC-SHA256, keyed by the alert's security token.
export function verifySignature(
  token: string,
  nonce: string | undefined,
  timestamp: string | undefined,
  signature: string | undefined,
  rawBody: Buffer,
  now = Date.now() / 1000,
): boolean {
  if (!nonce || !timestamp || !signature) return false;

  // Reject old or replayed requests.
  const age = now - Number(timestamp);
  if (!Number.isFinite(age) || Math.abs(age) > MAX_AGE_SECONDS) return false;
  if (seenNonces.has(nonce)) return false;

  const expected = createHmac('sha256', token).update(nonce).update(timestamp).update(rawBody).digest();
  const received = Buffer.from(signature, 'hex');
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return false;

  seenNonces.set(nonce, now);
  for (const [n, t] of seenNonces) if (now - t > MAX_AGE_SECONDS) seenNonces.delete(n);
  return true;
}
