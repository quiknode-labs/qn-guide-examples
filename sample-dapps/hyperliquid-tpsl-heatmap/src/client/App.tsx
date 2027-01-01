import { useEffect, useMemo, useState } from 'react';
import { BboState, ClientState, ClusterBucket, RecentEvent } from '../shared/types';
import { HeatmapCanvas } from './HeatmapCanvas';
import { QnAlert, QnEmptyState, QnErrorState, QnSelect, QnSkeletonRows, QnStat } from '../qn-kit/react';

function wsUrl(): string {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export function App() {
  const [state, setState] = useState<ClientState | null>(null);
  const [connected, setConnected] = useState(false);
  const [selectedCoin, setSelectedCoin] = useState<string>('');

  useEffect(() => {
    const socket = new WebSocket(wsUrl());
    socket.addEventListener('open', () => setConnected(true));
    socket.addEventListener('close', () => setConnected(false));
    socket.addEventListener('message', (event) => {
      const next = JSON.parse(event.data) as ClientState;
      setState(next);
      setSelectedCoin((current) => current || next.defaultCoin);
    });
    return () => socket.close();
  }, []);

  const coin = selectedCoin || state?.defaultCoin || 'BTC';
  const bbo = state?.bbo[coin];
  const buckets = useMemo(() => state?.buckets[coin] ?? [], [state, coin]);
  const events = state?.recentEvents[coin] ?? [];
  const topBuckets = rankPressureZones(buckets, bbo?.mid).slice(0, 6);
  const bucketSize = state?.bucketSizeByCoin[coin] ?? 0;
  const bucketPct = state?.bucketSizePct ?? 0.75;

  return (
    <div className="hm-screen">
      <div className="hm-toolbar">
        <div className="hm-toolbar__title">
          <h1 className="hm-title">TP/SL heatmap</h1>
          <StatusPill mode={state?.mode ?? 'demo'} connected={connected} status={state?.status ?? 'Connecting'} />
        </div>
        <AssetPicker
          coins={state?.coins ?? ['BTC']}
          selectedCoin={coin}
          onSelect={setSelectedCoin}
        />
      </div>

      <ScreenNotice state={state} connected={connected} />

      <section className="qn-statbar" aria-label="Market summary">
        <Metric label="Best bid" value={price(bbo?.bid)} accent="green" />
        <Metric label="Best ask" value={price(bbo?.ask)} accent="ask" />
        <Metric label="Spread" value={bps(bbo?.spreadBps)} />
        <Metric label="Visible notional" value={compact(sumNotional(buckets))} />
        <Metric label="Bucket" value={`~${price(bucketSize)} / ${bucketPct}%`} />
      </section>

      <section className="workspace">
        <div className="chartPanel qn-card qn-card--app qn-card--flush">
          <div className="qn-card__bar">
            <h2 className="qn-card__title">Resting TP/SL clusters</h2>
            <span className="qn-badge qn-badge--outline">{coin}</span>
            <div className="qn-card__bar-meta">
              <IntensityLegend />
            </div>
          </div>
          {state ? (
            <HeatmapCanvas buckets={buckets} bbo={bbo} />
          ) : (
            <div className="hm-pad"><QnSkeletonRows rows={14} height={18} /></div>
          )}
        </div>

        <aside className="sideRail">
          <TopBuckets buckets={topBuckets} mid={bbo?.mid} loading={!state} />
          <EventFeed events={events} loading={!state} />
        </aside>
      </section>
    </div>
  );
}

// Demo mode (no credentials, or DEMO_MODE=true), a dropped connection to the local server,
// or a gRPC stream error reported by the server (its status ends in "Reconnecting in Ns").
function ScreenNotice({ state, connected }: { state: ClientState | null; connected: boolean }) {
  if (state && !connected) {
    return (
      <QnErrorState
        title="Lost the connection to the local server"
        error="The WebSocket to /ws closed. Check the terminal running the server, then reload."
        onRetry={() => window.location.reload()}
      />
    );
  }
  if (state?.mode === 'demo') {
    return (
      <QnAlert tone="warning" title="Showing demo data. Add your Quicknode gRPC endpoint for live TP/SL orders">
        <p>
          Set <code className="qn-mono">QUICKNODE_GRPC_ENDPOINT</code> and <code className="qn-mono">QUICKNODE_GRPC_TOKEN</code> in{' '}
          <code className="qn-mono">.env</code> (and <code className="qn-mono">DEMO_MODE=false</code>), then restart the server.
        </p>
      </QnAlert>
    );
  }
  if (state?.mode === 'live' && /Reconnecting in/.test(state.status)) {
    return <QnErrorState title="A Quicknode gRPC stream failed" error={state.status} />;
  }
  return null;
}

function AssetPicker({
  coins,
  selectedCoin,
  onSelect,
}: {
  coins: string[];
  selectedCoin: string;
  onSelect: (coin: string) => void;
}) {
  return (
    <QnSelect
      aria-label="Select asset"
      value={selectedCoin}
      onChange={(event) => onSelect(event.target.value)}
      className="qn-mono"
    >
      {coins.map((coin) => (
        <option key={coin} value={coin}>{coin}</option>
      ))}
    </QnSelect>
  );
}

function IntensityLegend() {
  return (
    <div className="intensityLegend" aria-label="Known notional intensity">
      <span>Known notional</span>
      <i aria-hidden="true"><b /><b /><b /><b /></i>
      <span>Higher</span>
    </div>
  );
}

function StatusPill({ mode, connected, status }: { mode: ClientState['mode']; connected: boolean; status: string }) {
  return (
    <div className="statusPill">
      <span className={connected ? 'qn-dot' : 'qn-dot qn-dot--idle'} aria-hidden="true" />
      <span className={`qn-badge ${mode === 'live' ? 'qn-badge--success' : 'qn-badge--warning'}`}>{mode === 'live' ? 'Live' : 'Demo'}</span>
      <span className="statusPill__text">{status}</span>
    </div>
  );
}

function Metric({ label, value, accent }: { label: string; value: string; accent?: 'green' | 'ask' }) {
  return <QnStat label={label} value={value} tone={accent === 'green' ? 'up' : accent === 'ask' ? 'down' : undefined} />;
}

function TopBuckets({ buckets, mid, loading }: { buckets: ClusterBucket[]; mid?: number | null; loading: boolean }) {
  return (
    <section className="railPanel qn-card qn-card--app qn-card--flush">
      <div className="qn-card__bar">
        <h3 className="qn-card__title">Nearby pressure</h3>
        <span className="qn-card__bar-meta">within 8% of mid</span>
      </div>
      {loading ? (
        <div className="hm-pad"><QnSkeletonRows rows={6} /></div>
      ) : buckets.length === 0 ? (
        <QnEmptyState bordered={false} title="Waiting for TP/SL orders." description="Clusters appear as StreamTpslUpdates delivers resting trigger orders near the current price." />
      ) : (
        <table className="qn-table qn-table--dense">
          <thead>
            <tr>
              <th>Level</th>
              <th>TP / SL</th>
              <th className="is-numeric">Notional</th>
            </tr>
          </thead>
          <tbody>
            {buckets.map((bucket) => (
              <tr key={`${bucket.coin}-${bucket.price}`}>
                <td>
                  <span className="qn-mono">${bucket.label}</span>
                  <span className="hm-sub">{distanceLabel(bucket.price, mid)}</span>
                </td>
                <td className="qn-mono">
                  <span className="qn-up">{bucket.tpCount}</span>
                  <span className="text-muted"> / </span>
                  <span className="qn-down">{bucket.slCount}</span>
                </td>
                <td className="is-numeric">
                  <span className="qn-mono">{compact(bucket.totalNotional)}</span>
                  {bucket.positionSizedCount > 0 && <span className="hm-sub">{bucket.positionSizedCount} position-sized</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function EventFeed({ events, loading }: { events: RecentEvent[]; loading: boolean }) {
  return (
    <section className="railPanel feedPanel qn-card qn-card--app qn-card--flush">
      <div className="qn-card__bar">
        <h3 className="qn-card__title">Recent flow</h3>
        <span className="qn-card__bar-meta">ADD / REMOVE diffs</span>
      </div>
      {loading ? (
        <div className="hm-pad"><QnSkeletonRows rows={8} /></div>
      ) : events.length === 0 ? (
        <QnEmptyState bordered={false} title="No events yet." description="Each ADD or REMOVE diff for this coin shows here as it streams in." />
      ) : (
        <table className="qn-table qn-table--dense">
          <thead>
            <tr>
              <th>Event</th>
              <th className="is-numeric">Trigger</th>
            </tr>
          </thead>
          <tbody>
            {events.slice(0, 12).map((event) => (
              <tr className={`eventItem ${event.type.toLowerCase()}`} key={event.id}>
                <td>
                  <span className="qn-mono eventType">{event.type}</span>
                  <span className="hm-sub">{event.orderType}</span>
                </td>
                <td className="is-numeric">
                  <span className="qn-mono">${event.triggerPx.toLocaleString()}</span>
                  <span className="hm-sub">{event.notional === null ? 'position-sized' : compact(event.notional)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function sumNotional(buckets: ClusterBucket[]): number {
  return buckets.reduce((sum, bucket) => sum + bucket.totalNotional, 0);
}

function rankPressureZones(buckets: ClusterBucket[], mid?: number | null): ClusterBucket[] {
  if (!mid) return [...buckets].sort((a, b) => b.totalNotional - a.totalNotional);
  return [...buckets]
    .filter((bucket) => Math.abs(bucket.price - mid) / mid <= 0.08)
    .sort((a, b) => {
      const distanceA = Math.abs(a.price - mid) / mid;
      const distanceB = Math.abs(b.price - mid) / mid;
      const scoreA = a.totalNotional / Math.max(0.0025, distanceA);
      const scoreB = b.totalNotional / Math.max(0.0025, distanceB);
      return scoreB - scoreA;
    });
}

function distanceLabel(priceLevel: number, mid?: number | null): string {
  if (!mid) return 'distance waiting';
  const pct = ((priceLevel - mid) / mid) * 100;
  if (Math.abs(pct) < 0.05) return 'at mid';
  return `${Math.abs(pct).toFixed(2)}% ${pct > 0 ? 'above' : 'below'}`;
}

function price(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Waiting';
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: value > 1000 ? 1 : 4 })}`;
}

function bps(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'Waiting';
  return `${value.toFixed(2)} bps`;
}

function compact(value: number): string {
  return Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
    style: 'currency',
    currency: 'USD',
  }).format(value);
}
