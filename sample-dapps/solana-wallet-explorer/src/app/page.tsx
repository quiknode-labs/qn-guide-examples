import Link from "next/link";
import { QnConfigNotice, QnEmptyState } from "../qn-kit/react";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

const EXAMPLES = [
  { label: "Cuie…kRQq", address: "CuieVDEDtLo7FypA9SbLM9saXFdb1dsshEkyErMqkRQq" },
  { label: "HN7c…YWrH", address: "HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH" },
];

export default function Home() {
  const missing = process.env.SOLANA_RPC_URL ? [] : ["SOLANA_RPC_URL", "SOLANA_RPC_TOKEN"];
  const dasEnabled = process.env.DAS_API_ENABLED === "true";

  return (
    <>
      <QnConfigNotice
        missing={missing}
        docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/solana-wallet-explorer#getting-started"
      />
      <QnEmptyState
        title="Look up a wallet"
        description={
          <>
            Enter a Solana wallet address above to see its SOL balance, SPL tokens, transactions
            {dasEnabled ? " and NFTs" : ""}. Or start with an example:
          </>
        }
        action={EXAMPLES.map((e) => (
          <Link key={e.address} className="qn-btn qn-btn--secondary qn-btn--size-sm" href={`/wallet/${e.address}`}>
            {e.label}
          </Link>
        ))}
      />
      {!dasEnabled && (
        <p className="qn-muted" style={{ fontSize: 13 }}>
          NFTs are hidden. Set <code className="qn-mono">DAS_API_ENABLED=true</code> in <code className="qn-mono">.env.local</code> if your endpoint has the{" "}
          <a href="https://www.quicknode.com/metaplex-das-api?utm_source=internal&utm_campaign=dapp-examples&utm_content=solana-explorer" target="_blank" rel="noreferrer">Metaplex DAS API</a>.
        </p>
      )}
    </>
  );
}
