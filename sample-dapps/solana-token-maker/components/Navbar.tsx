'use client'
import React from "react";
import dynamic from "next/dynamic";

const WalletMultiButtonDynamic = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false }
);

// The header bar itself now comes from QnAppShell (app/layout.tsx). Navbar keeps the wallet
// button, which the shell places in its header (headerAction), themed by
// qn-kit/adapters/solana-wallet-adapter.css.
const Navbar = () => {
  return <WalletMultiButtonDynamic />;
};

export default Navbar;
