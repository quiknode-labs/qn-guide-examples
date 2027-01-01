"use client"

import React from "react";

import { ConnectKitButton } from "connectkit";

// The header bar is QnAppShell's (HomePage.tsx). This is the control it shows on the right:
// ConnectKit's connect flow drawn with the kit's qn-btn. Same modal as <ConnectKitButton />.
export function Header({
  variant = "default",
  size = "xs",
}: {
  /** The header button is the page's one primary action; in-page copies use "secondary". */
  variant?: "default" | "secondary";
  size?: "xs" | "sm";
}) {
  const sizeClass = size === "xs" ? "qn-btn--size-xs" : "qn-btn--size-sm";
  return (
    <ConnectKitButton.Custom>
      {({ isConnected, show, truncatedAddress, ensName }) =>
        isConnected ? (
          <button type="button" className={`qn-btn qn-btn--secondary ${sizeClass}`} onClick={show}>
            <span className="qn-mono">{ensName ?? truncatedAddress}</span>
          </button>
        ) : (
          <button type="button" className={`qn-btn qn-btn--${variant} ${sizeClass}`} onClick={show}>
            Connect wallet
          </button>
        )
      }
    </ConnectKitButton.Custom>
  );
}
