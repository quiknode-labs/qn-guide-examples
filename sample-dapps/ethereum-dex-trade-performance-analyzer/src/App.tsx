import React, { useState } from "react";
import axios from "axios";
import { OverallStats } from "./interfaces/OverallStats";
import { TokenPerformance } from "./interfaces/TokenPerformance";
import {
  getWalletLatestTotalPerformance,
  getWalletLatestPerformancePerToken,
} from "./services/api";
import WalletSearch from "./components/WalletSearch";
import OverallStatsDisplay from "./components/OverallStatsDisplay";
import TokenPerformanceTable from "./components/TokenPerformanceTable";
import {
  QnAlert,
  QnAppShell,
  QnConfigNotice,
  QnEmptyState,
  QnErrorState,
  QnSkeletonRows,
} from "./qn-kit/react";

// The endpoint is read in the browser (see services/api.ts), so the setup check happens here too.
// Only its presence is checked; the value is already part of the client bundle by design.
const endpoint = import.meta.env.VITE_QUICKNODE_ENDPOINT as string | undefined;
const missingConfig = !endpoint || endpoint.startsWith("YOUR_") ? ["VITE_QUICKNODE_ENDPOINT"] : [];

// Show the RPC error as the endpoint returned it, so readers can search it.
function errorDetail(err: unknown): string {
  if (axios.isAxiosError(err) && typeof err.response?.data?.error?.message === "string") {
    return err.response.data.error.message;
  }
  return err instanceof Error ? err.message : String(err);
}

const App: React.FC = () => {
  const [overallStats, setOverallStats] = useState<OverallStats | null>(null);
  const [tokenPerformance, setTokenPerformance] = useState<TokenPerformance[]>(
    []
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string>("");
  const [lastAddress, setLastAddress] = useState<string | null>(null);
  const [dataFetched, setDataFetched] = useState<boolean>(false);

  const handleSearch = async (address: string) => {
    setLoading(true);
    setError(null);
    setDataFetched(false);
    setLastAddress(address);

    try {
      const [overallStatsData, tokenPerformanceData] = await Promise.all([
        getWalletLatestTotalPerformance(address),
        getWalletLatestPerformancePerToken(address),
      ]);

      setOverallStats(overallStatsData);
      setTokenPerformance(tokenPerformanceData.data || []);
      setDataFetched(true);
    } catch (err) {
      setErrorText(errorDetail(err));
      if (
        err instanceof Error &&
        err.message.includes("does not exist/is not available")
      ) {
        setError(
          "Add-on is not enabled. Please visit your Quicknode dashboard and enable the add-on."
        );
      } else {
        setError("Error fetching wallet data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <QnAppShell
      appId="ethereum-dex-trade-performance-analyzer"
      name="DEX trade performance analyzer"
      description="Enter an Ethereum wallet to see its DEX trading profit and loss, win rate and per-token performance."
      chain={{ name: "Ethereum", network: "Mainnet", color: "#627eea" }}
      products={["Core RPC", "DEX Price Data & Wallet Tracking APIs"]}
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-dex-trade-performance-analyzer"
    >
      <QnAlert tone="warning" title="Reference only: this add-on is no longer offered">
        <p>
          Syve's DEX Price Data &amp; Wallet Tracking APIs add-on is no longer available on Quicknode, so
          this app can't return data. The code stays here as a reference. Browse the{" "}
          <a href="https://www.quicknode.com/add-ons" target="_blank" rel="noreferrer">
            Quicknode add-ons catalog
          </a>{" "}
          for current alternatives.
        </p>
      </QnAlert>

      <QnConfigNotice
        missing={missingConfig}
        envFile=".env"
        docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-dex-trade-performance-analyzer#setting-environment-variables"
      />

      <WalletSearch onSearch={handleSearch} />

      {loading && (
        <section className="qn-card qn-card--app" aria-busy="true">
          <div className="qn-card__header">
            <h2 className="qn-card__title">Overall performance</h2>
            <p className="qn-card__description">
              Calling <code className="qn-mono">v1/getWalletLatestTotalPerformance</code> and{" "}
              <code className="qn-mono">v1/getWalletLatestPerformancePerToken</code>…
            </p>
          </div>
          <div className="qn-card__content qn-stack">
            <div className="qn-metrics">
              {Array.from({ length: 4 }, (_, i) => (
                <span key={i} className="qn-skeleton" style={{ height: 76 }} />
              ))}
            </div>
            <QnSkeletonRows rows={6} height={28} />
          </div>
        </section>
      )}
      {error && !loading && (
        <QnErrorState
          title={error}
          error={errorText}
          onRetry={lastAddress ? () => handleSearch(lastAddress) : undefined}
        />
      )}
      {dataFetched && overallStats && (
        <section className="qn-section">
          <div className="qn-section__head">
            <div>
              <h2 className="qn-section__title">Overall performance</h2>
              <p className="qn-section__desc">
                From <code className="qn-mono">v1/getWalletLatestTotalPerformance</code>.
              </p>
            </div>
          </div>
          <OverallStatsDisplay stats={overallStats} />
        </section>
      )}
      {dataFetched && tokenPerformance.length > 0 && (
        <section className="qn-card qn-card--app">
          <div className="qn-card__header">
            <h2 className="qn-card__title">Token performance</h2>
            <p className="qn-card__description">
              From <code className="qn-mono">v1/getWalletLatestPerformancePerToken</code>.
            </p>
          </div>
          <div className="qn-card__content">
            <TokenPerformanceTable performance={tokenPerformance} />
          </div>
        </section>
      )}
      {dataFetched && tokenPerformance.length === 0 && (
        <QnEmptyState
          title="No token performance data"
          description="No token performance data available for this wallet. Try a wallet that trades on DEXs."
        />
      )}
      {!loading && !error && !dataFetched && (
        <QnEmptyState
          title="No wallet yet"
          description="Enter a wallet address to see the analysis."
        />
      )}
    </QnAppShell>
  );
};

export default App;
