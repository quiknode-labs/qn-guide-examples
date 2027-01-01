import type { Metadata } from "next";
import "../qn-kit/index.css";
import "./globals.css";
import Sidebar from "@/components/layout/Sidebar";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "@/qn-kit/react";

// Read env per request, so the missing-config notice reflects the running server, not the build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hyperbase · Quicknode sample app",
  description: "No-code BI tool for Hyperliquid blockchain data, powered by Quicknode SQL Explorer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The server decides what's missing; the key itself never reaches the client.
  const missing = process.env.QUICKNODE_API_KEY ? [] : ["QUICKNODE_API_KEY"];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* An analytics dashboard: dark by default; the header toggle switches to light. */}
        <QnThemeScript defaultTheme="dark" />
      </head>
      <body>
        <QnAppShell
          appId="hyperbase-sample-app"
          name="Hyperbase"
          description="Query Hyperliquid's onchain data with a visual builder or SQL, then pin the results to dashboards."
          chain={{ name: "Hyperliquid", network: "Mainnet", color: "#97fce4" }}
          products={["SQL Explorer"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperbase-sample-app"
          width="wide"
          intro={false}
        >
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            <Sidebar />
            <div className="flex-1 min-w-0">
              {missing.length ? (
                <div className="mb-6">
                  <QnConfigNotice
                    missing={missing}
                    title="Add your Quicknode API key to run queries"
                  >
                    <p>
                      Set <code className="qn-mono">QUICKNODE_API_KEY</code> (an API key with SQL Explorer access) in{" "}
                      <code className="qn-mono">.env.local</code>, then restart the dev server. Saved questions and
                      dashboards still open; their queries fail until the key is set.
                    </p>
                  </QnConfigNotice>
                </div>
              ) : null}
              {children}
            </div>
          </div>
        </QnAppShell>
      </body>
    </html>
  );
}
