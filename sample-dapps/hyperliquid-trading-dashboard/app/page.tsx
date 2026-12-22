import AppShell from "@/components/AppShell";
import { QnConfigNotice } from "../qn-kit/react";

// Read DATABASE_URL per request, so the config notice reflects the running server's environment.
export const dynamic = "force-dynamic";

export default function Page() {
  // The dashboard only reads Postgres (Next.js also loads it from .env); GRPC_ENDPOINT and AUTH_TOKEN are for `npm run worker`.
  if (!process.env.DATABASE_URL) {
    return (
      <QnConfigNotice
        title="Connect a Postgres database to run this dashboard"
        missing={["DATABASE_URL"]}
        envFile=".env"
        docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/hyperliquid-trading-dashboard#3-configure-environment"
      />
    );
  }
  return <AppShell />;
}
