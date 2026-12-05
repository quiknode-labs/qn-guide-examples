"use client";
import { useContext } from "react";
import { useWallets, useDisconnect, UiWallet } from "@wallet-standard/react";
import { SelectedWalletAccountContext } from "../context/SelectedWalletAccountContext";
import { shortenAddress } from "@/utils/solana/address";

/** `compact` is the header version: the connected address; clicking it disconnects. */
function WalletDisconnectButton({ compact = false }: { compact?: boolean }) {
  const [selectedWalletAccount, setSelectedWalletAccount] = useContext(
    SelectedWalletAccountContext
  );
  const wallets = useWallets();
  const wallet = wallets.find((w: UiWallet) =>
    w.accounts.some((a) => a.address === selectedWalletAccount?.address)
  );
  const [isDisconnecting, disconnect] = useDisconnect(wallet || wallets[0]);

  if (!wallet || !selectedWalletAccount) return null;

  const handleDisconnect = async () => {
    try {
      await disconnect();
      setSelectedWalletAccount(undefined);
    } catch (error) {
      console.error("Disconnection error:", error);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleDisconnect}
        disabled={isDisconnecting}
        title="Disconnect wallet"
        className="qn-btn qn-btn--secondary qn-btn--size-xs"
      >
        <span className="qn-dot" aria-hidden="true" />
        <span className="qn-mono">
          {isDisconnecting ? "Disconnecting..." : shortenAddress(selectedWalletAccount.address)}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDisconnect}
      disabled={isDisconnecting}
      className="qn-btn qn-btn--secondary qn-btn--size-sm qn-btn--block"
    >
      {isDisconnecting ? "Disconnecting..." : "Disconnect"}
    </button>
  );
}

export { WalletDisconnectButton };
