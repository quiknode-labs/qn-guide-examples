import React from 'react'
import Link from "next/link";
import { QnConfigNotice, QnEmptyState } from "../qn-kit/react";

// Read the environment on each request, so the setup notice disappears once .env.local is filled in.
export const dynamic = "force-dynamic";

const EXAMPLES = [
  { label: "brantly.eth", address: "0x983110309620D911731Ac0932219af06091b6744" },
  { label: "0x225f…c3B5", address: "0x225f137127d9067788314bc7fcc1f36746a3c3B5" },
];

export default function Home() {
  const missing = process.env.ETHEREUM_RPC_URL || process.env.ETH_RPC_URL ? [] : ["ETHEREUM_RPC_URL", "ETHEREUM_RPC_TOKEN"];

  return (
    <>
      <QnConfigNotice
        missing={missing}
        docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-wallet-explorer#getting-started"
      />
      <QnEmptyState
        title="Look up a wallet"
        description="Enter an Ethereum address or ENS name above to see its balance, transactions, tokens and NFTs. Or start with an example:"
        action={EXAMPLES.map((e) => (
          <Link key={e.address} className="qn-btn qn-btn--secondary qn-btn--size-sm" href={`/wallet/${e.address}`}>
            {e.label}
          </Link>
        ))}
      />
    </>
  );
}
