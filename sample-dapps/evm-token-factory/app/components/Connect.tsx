'use client'

import { useWeb3Modal, useWeb3ModalAccount } from '@web3modal/ethers/react'

// Web3Modal's connect flow, drawn with the kit's qn-btn so it sits in the QnAppShell header
// (headerAction). Same modal as <w3m-button />: connect, then account and network views.
export default function ConnectButton({
    variant = 'default',
    size = 'xs',
}: {
    /** The header button is the page's one primary action; in-page copies use "secondary". */
    variant?: 'default' | 'secondary'
    size?: 'xs' | 'sm'
}) {
    const { open } = useWeb3Modal()
    const { address, isConnected } = useWeb3ModalAccount()
    const sizeClass = size === 'xs' ? 'qn-btn--size-xs' : 'qn-btn--size-sm'

    if (isConnected && address) {
        return (
            <button
                type="button"
                className={`qn-btn qn-btn--secondary ${sizeClass}`}
                onClick={() => open({ view: 'Account' })}
                aria-label={`Account ${address}. Open account and network options`}
            >
                <span className="font-mono text-[13px]">{`${address.slice(0, 6)}…${address.slice(-4)}`}</span>
            </button>
        )
    }

    return (
        <button type="button" className={`qn-btn qn-btn--${variant} ${sizeClass}`} onClick={() => open()}>
            Connect wallet
        </button>
    )
}
