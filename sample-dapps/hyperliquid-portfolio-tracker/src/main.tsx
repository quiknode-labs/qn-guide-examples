import "./qn-kit/index.css";
import React, { Suspense, lazy } from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { QnAppShell, QnConfigNotice, QnSkeletonRows } from "./qn-kit/react";

// Loaded only when Supabase is configured: shared/supabase.ts creates the client on import,
// and createClient throws when the URL is missing.
const Dashboard = lazy(() => import("./Dashboard"));

// The frontend reads Supabase only. QUICKNODE_API_URL and QUICKNODE_API_TOKEN are for `npm run indexer`.
const missing = (["VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY"] as const).filter(
  (name) => !import.meta.env[name]
);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QnAppShell
      appId="hyperliquid-portfolio-tracker"
      name="Hyperliquid portfolio tracker"
      description="Follow any Hyperliquid wallet's positions, profit and loss, vaults, spot balances and staking, indexed from Quicknode's Hyperliquid info endpoint."
      chain={{ name: "Hyperliquid", network: "Mainnet", color: "#97fce4" }}
      products={["Hyperliquid info API"]}
      guideUrl="https://www.quicknode.com/guides/other-chains/hyperliquid/build-portfolio-tracker-using-hypercore-data"
      sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperliquid-portfolio-tracker"
    >
      {missing.length ? (
        <QnConfigNotice
          title="Add your Supabase project to run this app"
          missing={[...missing]}
          envFile=".env"
          docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperliquid-portfolio-tracker#configure-supabase-database"
        />
      ) : (
        <Suspense fallback={<QnSkeletonRows rows={6} />}>
          <Dashboard />
        </Suspense>
      )}
    </QnAppShell>
  </React.StrictMode>
);
