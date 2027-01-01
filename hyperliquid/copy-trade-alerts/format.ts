// One fill, as returned by filter.js.
type Fill = { wallet: string; coin: string; dir: string; sz: string; px: string; closedPnl: string };
// One transaction or receipt from the Quicknode EVM wallet Webhook.
type EvmItem = { hash?: string; transactionHash?: string; from: string; to: string | null; value?: string };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;

const isFill = (v: unknown): v is Fill =>
  isObject(v) && ['wallet', 'coin', 'dir', 'sz', 'px'].every(k => typeof v[k] === 'string');

function formatFill(f: Fill): string {
  const usd = Math.round(Number(f.sz) * Number(f.px)).toLocaleString('en-US');
  const pnl = Number(f.closedPnl);
  const pnlText = pnl ? `, PnL ${pnl > 0 ? '+' : ''}${pnl.toFixed(2)}` : '';
  return `${short(f.wallet)} ${f.dir.toLowerCase()} ${f.coin} ${f.sz} @ ${f.px} ($${usd}${pnlText})`;
}

function formatWalletAlert(txs: EvmItem[], receipts: EvmItem[]): string {
  // A transaction can appear in both arrays. Keep one line per hash.
  const byHash = new Map<string, EvmItem>();
  for (const t of [...receipts, ...txs]) byHash.set(t.hash ?? t.transactionHash ?? '', t);
  return [...byHash].map(([hash, t]) => {
    const eth = t.value && BigInt(t.value) > 0n ? ` ${(Number(BigInt(t.value)) / 1e18).toFixed(4)} ETH` : '';
    return `${short(t.from)} -> ${t.to ? short(t.to) : 'new contract'}${eth} (tx ${hash})`;
  }).join('\n');
}

// Agents often write a filter that returns ready text in a "message" or "text" field.
function findMessages(v: unknown): string[] {
  if (Array.isArray(v)) return v.flatMap(findMessages);
  if (!isObject(v)) return [];
  const text = v.message ?? v.text;
  return typeof text === 'string' ? [text] : Object.values(v).flatMap(findMessages);
}

// Returns the text for any alert body. An unknown shape comes back as readable JSON.
export function formatAlert(payload: unknown): string {
  if (typeof payload === 'string') return payload;
  if (Array.isArray(payload) && payload.length > 0 && payload.every(isFill)) return payload.map(formatFill).join('\n');
  if (isObject(payload) && ('matchingTransactions' in payload || 'matchingReceipts' in payload)) {
    return formatWalletAlert(
      (payload.matchingTransactions ?? []) as EvmItem[],
      (payload.matchingReceipts ?? []) as EvmItem[],
    );
  }
  const messages = findMessages(payload);
  return messages.length > 0 ? messages.join('\n') : JSON.stringify(payload, null, 2);
}
