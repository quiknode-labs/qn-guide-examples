import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";

// Read env per request, so the missing-config notice reflects the running server, not the build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hyperbook · Quicknode sample app",
  description:
    "Watch Hyperliquid's order book live: L2 depth by price level and L4 individual orders, streamed over Quicknode gRPC.",
};

// The server decides what's missing; endpoint values never reach the client.
const REQUIRED_ENV = ["QUICKNODE_ENDPOINT_L2", "QUICKNODE_ENDPOINT_L4"];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* A trading screen: dark by default; the toggle still switches to light. */}
        <QnThemeScript defaultTheme="dark" />
      </head>
      <body>
        <QnAppShell
          appId="hyperbook-l2-l4-visualizer"
          name="Hyperbook"
          description="Watch Hyperliquid's order book live: L2 depth by price level and L4 individual orders, streamed over Quicknode gRPC."
          chain={{ name: "Hyperliquid", network: "Mainnet", color: "#97fce4" }}
          products={["Hyperliquid gRPC"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperbook-l2-l4-visualizer"
          width="full"
          intro={false}
        >
          {missing.length ? (
            <QnConfigNotice
              missing={missing}
              docsUrl="https://www.quicknode.com/docs/hyperliquid/grpc-api"
            />
          ) : (
            children
          )}
        </QnAppShell>
      </body>
    </html>
  );
}
