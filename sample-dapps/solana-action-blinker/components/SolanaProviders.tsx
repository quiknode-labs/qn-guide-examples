'use client'
import React from 'react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { WalletProvider } from '@solana/wallet-adapter-react';

require('@solana/wallet-adapter-react-ui/styles.css');
// The kit's theme for the connect button, modal and dropdown. Must load after the library's styles.
require('../qn-kit/adapters/solana-wallet-adapter.css');
// Toasts (sonner) in kit tokens.
require('../qn-kit/adapters/sonner.css');

type SolanaProvidersProps = {
    children: React.ReactNode;
}
const SolanaProviders = ({ children }: SolanaProvidersProps) => {

    return (
            <WalletProvider wallets={[]} autoConnect>
                <WalletModalProvider>
                    {children}
                </WalletModalProvider>
            </WalletProvider>
    );
}

export default SolanaProviders;
