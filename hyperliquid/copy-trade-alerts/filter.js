// Stream filter for the Hyperliquid (HyperCore) Trades dataset.
// Keeps only fills from wallets in the Key-Value Store list "copytrade-watchlist".
async function main(stream) {
  const watched = new Set((await qnLib.qnGetList('copytrade-watchlist')).map(a => a.toLowerCase()));
  const out = [];
  for (const block of stream.data) {
    for (const [user, f] of block.events || []) {
      if (!watched.has(user.toLowerCase())) continue;
      out.push({ block: block.block_number, time: block.block_time, wallet: user, coin: f.coin, side: f.side, dir: f.dir, sz: f.sz, px: f.px, closedPnl: f.closedPnl });
    }
  }
  // Returning null sends nothing for this batch.
  return out.length ? out : null;
}
