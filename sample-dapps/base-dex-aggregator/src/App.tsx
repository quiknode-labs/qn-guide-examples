import { WagmiProvider } from "wagmi";
import { ConnectKitProvider } from "connectkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { config } from "./lib/wagmi";
import { qnConnectKitTheme } from "./qn-kit/adapters/connectkit";
import SwapCard from "./components/SwapCard";
import { Toaster } from "react-hot-toast";
import { TokenProvider } from "./context/TokenContext";
import { QnAppShell } from "./qn-kit/react";

const queryClient = new QueryClient();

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
              description="Retired example of gas estimates and swap routes on Base. Quicknode no longer offers the Base DeFi Power Bundle required for swaps."
              chain={{ name: "Base", network: "Mainnet", color: "#0052ff" }}
              products={["Core RPC", "OpenOcean v4 Swap API", "Gas Estimation API"]}
              guideUrl="https://www.quicknode.com/guides/add-ons/base-dex-aggregator-app"
              sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/base-dex-aggregator"
            >
              <div className="grid gap-8">
                <fieldset disabled className="min-w-0 border-0 p-0 m-0">
                  <SwapCard />
                </fieldset>
              </div>
            </QnAppShell>
          </TokenProvider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
