import type { Metadata } from "next";
import "../qn-kit/index.css";
import "../qn-kit/adapters/sonner.css";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { QnAppShell, QnConfigNotice, QnThemeScript } from "../qn-kit/react";

export const metadata: Metadata = {
  title: "UserStream · Quicknode sample app",
  description: "Real-time user activity monitoring via Quicknode Streams",
};

// The server decides what's missing; secret values never reach the client.
function missingEnv() {
  const missing = ["QN_API_KEY", "DATABASE_URL"].filter((name) => !process.env[name]);
  const hasStreamToken = [
    process.env.QN_STREAM_SECURITY_TOKEN_EVM,
    process.env.QN_STREAM_SECURITY_TOKEN_SOL,
    process.env.QN_STREAM_SECURITY_TOKEN,
  ].some(Boolean);
  if (!hasStreamToken) missing.push("QN_STREAM_SECURITY_TOKEN_EVM");
  return missing;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const missing = missingEnv();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <QnThemeScript />
      </head>
      <body>
        <QnAppShell
          appId="userstream"
          name="UserStream"
          description="Track EVM and Solana wallets in real time: Streams filters every block against a Key-Value Store list, and matching transfers reach this app by webhook."
          products={["Streams", "Key-Value Store"]}
          sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/Streams/userstream"
          width="wide"
        >
          {missing.length ? (
            <div className="mb-6">
              <QnConfigNotice
                missing={missing}
                title="Add your Quicknode API key and stream security token"
                docsUrl="https://www.quicknode.com/docs/streams"
              >
                <p>
                  Set{" "}
                  {missing.map((m, i) => (
                    <span key={m}>
                      {i ? ", " : ""}
                      <code className="qn-mono">{m}</code>
                    </span>
                  ))}{" "}
                  in <code className="qn-mono">.env</code> (copied from <code className="qn-mono">.env.example</code>;{" "}
                  <code className="qn-mono">npm run setup:streams</code> prints the security token), then restart the
                  dev server.
                </p>
              </QnConfigNotice>
            </div>
          ) : null}
          {children}
        </QnAppShell>
        <Toaster />
      </body>
    </html>
  );
}
