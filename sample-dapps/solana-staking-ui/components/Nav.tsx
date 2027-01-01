import { getNetworkIdentifier } from "@/utils/config";
import { QnAlert } from "../qn-kit/react";

// The header shows the network; on devnet this also says so above the form.
export function Nav() {
  const isDevnet = getNetworkIdentifier() === "devnet";
  if (!isDevnet) return null;
  return (
    <QnAlert tone="info" title="Devnet">
      Staking on Solana devnet. Set <code className="qn-mono">NEXT_PUBLIC_NETWORK_ENV=mainnet</code> to stake real SOL.
    </QnAlert>
  );
}
