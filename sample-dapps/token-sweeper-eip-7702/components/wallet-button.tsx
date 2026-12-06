"use client"

import { ConnectButton } from "@rainbow-me/rainbowkit"
import { cn } from "@/lib/utils"

// RainbowKit's connect flow, drawn with the kit's qn-btn so it sits in QnAppShell's header
// (headerAction) at toolbar size. Same modals as <ConnectButton />: connect, chain switch, account.
export default function WalletButton({
  size = "xs",
  variant = "default",
  label = "Connect wallet",
}: {
  size?: "xs" | "sm"
  /** The header button is the view's one primary action; in-page copies use "secondary". */
  variant?: "default" | "secondary"
  label?: string
}) {
  const sizeClass = size === "xs" ? "qn-btn--size-xs" : "qn-btn--size-sm"

  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted, authenticationStatus }) => {
        const ready = mounted && authenticationStatus !== "loading"
        const connected =
          ready && account && chain && (!authenticationStatus || authenticationStatus === "authenticated")

        return (
          <div
            className="flex items-center gap-2"
            aria-hidden={!ready}
            style={ready ? undefined : { opacity: 0, pointerEvents: "none", userSelect: "none" }}
          >
            {!connected ? (
              <button type="button" className={cn("qn-btn", `qn-btn--${variant}`, sizeClass)} onClick={openConnectModal}>
                {label}
              </button>
            ) : chain.unsupported ? (
              <button type="button" className={cn("qn-btn qn-btn--destructive", sizeClass)} onClick={openChainModal}>
                Wrong network
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={cn("qn-btn qn-btn--secondary", sizeClass)}
                  onClick={openChainModal}
                  aria-label={`Network: ${chain.name ?? "unknown"}. Switch network`}
                >
                  {chain.hasIcon && chain.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={chain.iconUrl} alt="" width={16} height={16} className="rounded-sm" />
                  ) : null}
                  <span className="hidden sm:inline">{chain.name}</span>
                </button>
                <button type="button" className={cn("qn-btn qn-btn--secondary", sizeClass)} onClick={openAccountModal}>
                  <span className="font-mono text-[13px]">{account.displayName}</span>
                </button>
              </>
            )}
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
