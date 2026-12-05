"use client";

import { useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";

// Sits in QnAppShell's header (headerAction). Opens the wallet adapter modal, which
// qn-kit/adapters/solana-wallet-adapter.css themes.
export function WalletButton() {
  const { wallet, disconnect, publicKey } = useWallet();
  const { setVisible } = useWalletModal();

  const handleClick = () => {
    if (publicKey) {
      disconnect();
    } else {
      setVisible(true);
    }
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 4)}…${address.slice(-4)}`;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`qn-btn qn-btn--size-xs ${publicKey ? "qn-btn--secondary" : "qn-btn--default"}`}
      title={publicKey ? "Disconnect wallet" : undefined}
    >
      {publicKey ? <span className="font-mono text-[13px]">{formatAddress(publicKey.toBase58())}</span> : "Connect wallet"}
    </button>
  );
}
