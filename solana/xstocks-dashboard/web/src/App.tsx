import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { QnAlert, QnAppShell, QnSkeletonRows } from "../../qn-kit/react";
import { Message } from "./ui.tsx";
import type { SnapshotParams, WindowKey } from "../../shared/types.ts";
import { EXCHANGE_NOTE, TopBar } from "./components/shared.tsx";
import { useTick } from "./components/charts.tsx";
import { Main } from "./pages/Main.tsx";
import { Startup } from "./pages/Startup.tsx";
import { Ticker } from "./pages/Ticker.tsx";
import { useSnapshot } from "./useSnapshot.ts";

export interface Controls {
  window: WindowKey;
  chart: string[];
}

function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  const match = hash.match(/^#\/t\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : "";
}

export function App() {
  const page = useHashRoute();
  const [controls, setControls] = useState<Controls>({ window: "15m", chart: [] });
  useTick(1000);

  const params: SnapshotParams = useMemo(
    () => ({
      window: controls.window,
      chart: controls.chart,
      page,
    }),
    [controls, page],
  );
  const { snapshot, serverDown } = useSnapshot(params);


  if (!snapshot) {
    return (
      <Shell>
        {serverDown ? (
          <QnAlert tone="warning" title="No connection to the app server">
            <p>
              Start it with <code className="qn-mono">npm run dev</code>, then this page reconnects. The server reads{" "}
              <code className="qn-mono">QN_GRPC_ENDPOINT</code>, <code className="qn-mono">QN_GRPC_TOKEN</code>, <code className="qn-mono">QN_RPC_URL</code> and{" "}
              <code className="qn-mono">JUP_API_KEY</code> from <code className="qn-mono">.env</code> in the project root, and stops at once if one is missing.
            </p>
          </QnAlert>
        ) : (
          <div className="qn-card qn-card--app" aria-label="Connecting to the app server">
            <QnSkeletonRows rows={6} height={20} />
          </div>
        )}
      </Shell>
    );
  }

  const { status } = snapshot;
  return (
    <Shell>
      <TopBar snapshot={snapshot} />
      <p className="m-0 text-[13px] text-(--foreground-medium)">
        {snapshot.disclaimer} {EXCHANGE_NOTE}
      </p>
      {status.phase === "starting" ? (
        <Startup snapshot={snapshot} />
      ) : (
        <>
          {serverDown ? <Message variant="error" title="Lost the app server." description="Numbers on this page are frozen until it comes back." /> : null}
          {status.phase === "reconnecting" && status.reconnect ? (
            <Message
              variant="warning"
              title="Reconnecting."
              description={`Stream disconnected. Retrying in ${Math.max(0, Math.ceil((status.reconnect.retryAt - Date.now()) / 1000))}s (attempt ${status.reconnect.attempt}). Charts mark the gap.`}
            />
          ) : null}
          {page ? (
            <Ticker snapshot={snapshot} symbol={page} controls={controls} setControls={setControls} />
          ) : (
            <Main snapshot={snapshot} controls={controls} setControls={setControls} />
          )}
        </>
      )}
    </Shell>
  );
}

/** The Quicknode sample app chrome around every screen. */
function Shell({ children }: { children: ReactNode }) {
  return (
    <QnAppShell
      appId="xstocks-dashboard"
      name="xStocks dashboard"
      description="Every xStocks trade, mint, redeem, and transfer on Solana, streamed live over Solana gRPC, with each token's price compared to its stock."
      chain={{ name: "Solana", network: "Mainnet", color: "#9945FF" }}
      products={["Solana gRPC", "Core RPC"]}
      guideUrl="https://www.quicknode.com/guides/solana-development/finance/xstocks-dashboard-solana-grpc"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/solana/xstocks-dashboard"
      width="wide"
    >
      {children}
    </QnAppShell>
  );
}
