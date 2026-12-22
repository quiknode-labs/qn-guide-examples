"use client";

import { cn } from "@/lib/cn";
import { ConnectKitButton } from "connectkit";

// The header bar, guide and source links are QnAppShell's (app/layout.tsx). This is the control it
// shows on the right: ConnectKit's connect flow drawn with the kit's qn-btn. Same modal as <ConnectKitButton />.
export function Header({
  variant = "default",
  size = "xs",
  label = "Connect wallet",
}: {
  /** The header button is the page's one primary action; in-page copies use "secondary". */
  variant?: "default" | "secondary";
  size?: "xs" | "sm";
  label?: string;
}) {
  const sizeClass = size === "xs" ? "qn-btn--size-xs" : "qn-btn--size-sm";
  return (
    <ConnectKitButton.Custom>
      {({ isConnected, show, truncatedAddress, ensName }) =>
        isConnected ? (
          <button type="button" className={cn("qn-btn qn-btn--secondary", sizeClass)} onClick={show}>
            <span className="font-mono text-[13px]">{ensName ?? truncatedAddress}</span>
          </button>
        ) : (
          <button type="button" className={cn("qn-btn", `qn-btn--${variant}`, sizeClass)} onClick={show}>
            {label}
          </button>
        )
      }
    </ConnectKitButton.Custom>
  );
}
