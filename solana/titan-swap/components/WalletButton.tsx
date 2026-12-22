"use client";

import { useEffect, useRef, useState } from "react";
import { useConnect, useDisconnect } from "@wallet-standard/react";
import type { UiWallet, UiWalletAccount } from "@wallet-standard/react";
import { useWalletAccount } from "@/app/providers/WalletProvider";

const formatAddress = (address: string) =>
  `${address.slice(0, 4)}…${address.slice(-4)}`;

// Sits in QnAppShell's header (headerAction). Kit button + kit menu; Wallet Standard has no modal to theme.
const triggerClass = "qn-btn qn-btn--default qn-btn--size-xs";
const connectedTriggerClass = "qn-btn qn-btn--secondary qn-btn--size-xs";
const dropdownPanelClass = "qn-menu qn-menu--end";
const dropdownItemClass = "qn-menu__item";

/** Dropdown open-state that closes when you click outside the returned ref. */
function useClickOutside<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);
  return { ref, open, setOpen };
}

/** One selectable wallet in the connect dropdown. `useConnect` is per-wallet, so
 *  each entry owns its own hook. */
function WalletMenuItem({
  wallet,
  onConnected,
}: {
  wallet: UiWallet;
  onConnected: (account: UiWalletAccount) => void;
}) {
  const [isConnecting, connect] = useConnect(wallet);

  return (
    <button
      type="button"
      disabled={isConnecting}
      onClick={async () => {
        const accounts = await connect();
        if (accounts[0]) onConnected(accounts[0]);
      }}
      className={dropdownItemClass}
      role="menuitem"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={wallet.icon} alt="" className="w-4 h-4" />
      <span className="qn-menu__text">{wallet.name}</span>
      {isConnecting && <span className="text-muted-foreground">Connecting…</span>}
    </button>
  );
}

/** Connected state: shows the address and a disconnect action. `useDisconnect`
 *  is per-wallet, so this is its own component once the owning wallet is known. */
function ConnectedButton({
  wallet,
  account,
  onDisconnected,
}: {
  wallet: UiWallet;
  account: UiWalletAccount;
  onDisconnected: () => void;
}) {
  const { ref, open, setOpen } = useClickOutside<HTMLDivElement>();
  const [, disconnect] = useDisconnect(wallet);

  return (
    <div className="qn-dropdown" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={connectedTriggerClass}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="qn-dot" aria-hidden="true" />
        <span className="qn-mono">{formatAddress(account.address)}</span>
      </button>
      {open && (
        <div className={dropdownPanelClass} role="menu">
          <button
            type="button"
            onClick={async () => {
              try {
                await disconnect();
              } finally {
                onDisconnected();
                setOpen(false);
              }
            }}
            className={dropdownItemClass}
            role="menuitem"
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}

export function WalletButton() {
  const { account, setAccount, wallets, wallet } = useWalletAccount();
  const { ref, open, setOpen } = useClickOutside<HTMLDivElement>();

  // Connected and the owning wallet is still present: offer a real disconnect.
  if (account && wallet) {
    return (
      <ConnectedButton
        wallet={wallet}
        account={account}
        onDisconnected={() => setAccount(undefined)}
      />
    );
  }

  // Connected but the wallet vanished (e.g. extension removed): just clear it.
  if (account) {
    return (
      <button type="button" onClick={() => setAccount(undefined)} className={connectedTriggerClass}>
        <span className="qn-mono">{formatAddress(account.address)}</span>
      </button>
    );
  }

  // Disconnected: dropdown of discovered Solana wallets.
  return (
    <div className="qn-dropdown" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={triggerClass}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        Connect wallet
      </button>
      {open && (
        <div className={dropdownPanelClass} role="menu">
          <div className="qn-menu__label">Solana wallets</div>
          {wallets.length === 0 ? (
            <p className="m-0 px-2.5 pb-2 text-[13px] text-muted-foreground">
              No Solana wallets found. Install a Wallet Standard wallet such as Phantom or Solflare, then reload.
            </p>
          ) : (
            wallets.map((w) => (
              <WalletMenuItem
                key={w.name}
                wallet={w}
                onConnected={(acc) => {
                  setAccount(acc);
                  setOpen(false);
                }}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
