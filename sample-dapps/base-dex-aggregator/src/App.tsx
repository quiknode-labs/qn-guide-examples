import { WagmiProvider } from "wagmi";
import { ConnectKitProvider } from "connectkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "./lib/wagmi";
import { QUICKNODE_ENDPOINT_URL, WALLETCONNECT_PROJECT_ID } from "./lib/constants";
import { qnConnectKitTheme } from "./qn-kit/adapters/connectkit";
import SwapCard from "./components/SwapCard";
import WalletButton from "./components/WalletButton";
import { Toaster } from "react-hot-toast";
import { TokenProvider } from "./context/TokenContext";
import { QnAppShell, QnConfigNotice } from "./qn-kit/react";

const queryClient = new QueryClient();

// Vite has no server, so the check runs in the browser on the names only; values are never shown.
const missing = [
  !QUICKNODE_ENDPOINT_URL && "VITE_QUICKNODE_ENDPOINT_URL",
  !WALLETCONNECT_PROJECT_ID && "VITE_WALLETCONNECT_PROJECT_ID",
].filter(Boolean) as string[];

export default function App() {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider theme="minimal" customTheme={qnConnectKitTheme}>
          <TokenProvider>
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  background: "var(--qn-popover)",
                  color: "var(--qn-popover-foreground)",
                  border: "1px solid var(--qn-border)",
                  borderRadius: "4px",
                  boxShadow: "var(--qn-shadow-popover)",
                  fontSize: "14px",
                },
              }}
            />
            <QnAppShell
              appId="base-dex-aggregator"
              name="Base DEX aggregator"
              description="Get the best swap route across Base DEXes with the OpenOcean v4 Swap API and gas estimates, then swap from your wallet."
              chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
              products={["Core RPC", "OpenOcean v4 Swap API", "Gas Estimation API"]}
              guideUrl="https://www.quicknode.com/guides/add-ons/base-dex-aggregator-app"
              sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/base-dex-aggregator"
              headerAction={<WalletButton />}
            >
              <div className="grid gap-8">
                <QnConfigNotice
                  missing={missing}
                  envFile=".env"
                  title="Add your Quicknode Base endpoint and WalletConnect project ID to run this app"
                  docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/base-dex-aggregator#readme"
                />
                <SwapCard />
              </div>
            </QnAppShell>
          </TokenProvider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
