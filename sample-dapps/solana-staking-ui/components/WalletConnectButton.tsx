"use client";
import { useState, useContext } from "react";
import {
  useWallets,
  useConnect,
  UiWallet,
  UiWalletAccount
} from "@wallet-standard/react";
import { SelectedWalletAccountContext } from "../context/SelectedWalletAccountContext";
import {
  Close as DialogPrimitiveClose,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogTrigger,
  DialogPortal,
  DialogTitle
} from "@radix-ui/react-dialog";
import { StandardConnect, StandardDisconnect } from "@wallet-standard/core";
import Image from "next/image";
import { useIsWalletConnected } from "@/hooks/useIsWalletConnected";
import { WalletDisconnectButton } from "./WalletDisconnectButton";
import { IconExternal, IconX } from "../qn-kit/react";

/** Utility function to compare wallet accounts */
function uiWalletAccountsAreSame(
  account1: UiWalletAccount,
  account2: UiWalletAccount
): boolean {
  return account1.address === account2.address;
}

/** Main Wallet Connection Component.
 *  `compact` is the header version (QnAppShell headerAction): the connected address, which disconnects. */
function WalletConnectButton({ compact = false }: { compact?: boolean }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [, setSelectedWalletAccount] = useContext(SelectedWalletAccountContext);
  const isConnected = useIsWalletConnected();

  const handleAccountSelect = (account: UiWalletAccount | undefined) => {
    setSelectedWalletAccount(account);
    setIsDialogOpen(false);
  };

  if (compact && isConnected) return <WalletDisconnectButton compact />;

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen} modal={true}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={`qn-btn qn-btn--default ${
            compact ? "qn-btn--size-xs" : "qn-btn--size-sm qn-btn--block"
          }`}
        >
          Connect wallet
        </button>
      </DialogTrigger>

      <DialogPortal>
        <DialogOverlay className="qn-overlay">
          <DialogContent className="qn-dialog qn-dialog--md max-w-[440px]">
            <div className="qn-dialog__body grid gap-6">
              <div className="flex items-start justify-between gap-4">
                <div className="qn-dialog__header">
                  <DialogTitle className="qn-dialog__title">Connect wallet</DialogTitle>
                  <DialogDescription className="qn-dialog__description">
                    Select a wallet to start staking your SOL
                  </DialogDescription>
                </div>
                <DialogClose />
              </div>

              <ConnectWalletDialog onAccountSelect={handleAccountSelect} />

              <p className="m-0 text-[13px] text-muted-foreground">
                New to Solana?{" "}
                <a
                  className="qn-inline-link inline-flex items-center gap-1"
                  href="https://docs.solana.com/wallet-guide"
                  target="_blank"
                  rel="noreferrer"
                >
                  Learn about wallets
                  <IconExternal size={12} />
                </a>
              </p>
            </div>
          </DialogContent>
        </DialogOverlay>
      </DialogPortal>
    </Dialog>
  );
}

/** Close button for the kit dialogs (icon only, so it carries a label). */
function DialogClose() {
  return (
    <DialogPrimitiveClose
      className="qn-btn qn-btn--ghost qn-btn--size-icon"
      aria-label="Close"
    >
      <IconX size={16} />
    </DialogPrimitiveClose>
  );
}

/** Dialog Displaying Wallet Options */
interface ConnectWalletDialogProps {
  onAccountSelect: (account: UiWalletAccount | undefined) => void;
}

function ConnectWalletDialog({ onAccountSelect }: ConnectWalletDialogProps) {
  const wallets = useWallets();

  const connectableWallets = wallets
    .filter(
      (wallet: UiWallet) =>
        wallet.features.includes(StandardConnect) &&
        wallet.features.includes(StandardDisconnect)
    )
    .reduce((unique: UiWallet[], wallet: UiWallet) => {
      const exists = unique.find((w) => w.name === wallet.name);
      if (!exists) {
        unique.push(wallet);
      }
      return unique;
    }, []);

  return (
    <div className="grid gap-2">
      {connectableWallets.length === 0 ? (
        <div className="qn-empty qn-empty--bordered py-8">
          <p className="qn-empty__title text-base">No compatible wallets found</p>
          <p className="qn-empty__description">
            Install a Wallet Standard wallet such as Phantom or Solflare, then reload this page.
          </p>
        </div>
      ) : (
        connectableWallets.map((wallet: UiWallet) => (
          <WalletConnectItem
            key={wallet.name}
            wallet={wallet}
            onAccountSelect={onAccountSelect}
          />
        ))
      )}
    </div>
  );
}

/** Individual Wallet Connection Item */
interface WalletConnectItemProps {
  wallet: UiWallet;
  onAccountSelect: (account: UiWalletAccount | undefined) => void;
}

function WalletConnectItem({
  wallet,
  onAccountSelect
}: WalletConnectItemProps) {
  const [isConnecting, connect] = useConnect(wallet);

  const handleClick = async () => {
    try {
      const existingAccounts = [...wallet.accounts];
      const nextAccounts = await connect();
      const newAccount = nextAccounts.find(
        (nextAccount) =>
          !existingAccounts.some((existingAccount) =>
            uiWalletAccountsAreSame(nextAccount, existingAccount)
          )
      );
      const accountToSelect = newAccount || nextAccounts[0];
      if (accountToSelect) {
        onAccountSelect(accountToSelect);
      }
    } catch (error) {
      console.error("Connection error:", error);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isConnecting}
      className="qn-btn qn-btn--secondary qn-btn--size-sm qn-btn--block justify-start gap-3"
    >
      <Image src={wallet.icon} alt="" width={20} height={20} unoptimized />
      <span className="flex-1 text-left">
        {isConnecting ? "Connecting..." : wallet.name}
      </span>
    </button>
  );
}

export { WalletConnectButton };
