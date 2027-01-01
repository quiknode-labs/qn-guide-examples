'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'

// RainbowKit's connect flow, drawn with the kit's qn-btn so it sits in QnAppShell's header
// (headerAction). Same modals as <ConnectButton />: connect, chain switch, account.
export function WalletButton() {
  return (
    <ConnectButton.Custom>
      {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted, authenticationStatus }) => {
        const ready = mounted && authenticationStatus !== 'loading'
        const connected =
          ready && account && chain && (!authenticationStatus || authenticationStatus === 'authenticated')

        return (
          <div
            className="flex items-center gap-2"
            aria-hidden={!ready}
            style={ready ? undefined : { opacity: 0, pointerEvents: 'none', userSelect: 'none' }}
          >
            {!connected ? (
              <button type="button" className="qn-btn qn-btn--default qn-btn--size-xs" onClick={openConnectModal}>
                Connect wallet
              </button>
            ) : chain.unsupported ? (
              <button type="button" className="qn-btn qn-btn--destructive qn-btn--size-xs" onClick={openChainModal}>
                Wrong network
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="qn-btn qn-btn--secondary qn-btn--size-xs"
                  onClick={openChainModal}
                  aria-label={`Network: ${chain.name ?? 'unknown'}. Switch network`}
                >
                  {chain.hasIcon && chain.iconUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={chain.iconUrl} alt="" width={16} height={16} className="rounded-sm" />
                  ) : null}
                  <span className="hidden sm:inline">{chain.name}</span>
                </button>
                <button type="button" className="qn-btn qn-btn--secondary qn-btn--size-xs" onClick={openAccountModal}>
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
