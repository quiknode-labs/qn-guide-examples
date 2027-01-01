import { ConnectKitButton } from "connectkit";

// ConnectKit's connect flow, drawn with the kit's qn-btn so it sits in QnAppShell's header (headerAction).
// Same modal as <ConnectKitButton />: connect when disconnected, the account view when connected.
export default function WalletButton() {
  return (
    <ConnectKitButton.Custom>
      {({ isConnected, show, truncatedAddress, ensName, unsupported }) => {
        if (isConnected && unsupported) {
          return (
            <button type="button" className="qn-btn qn-btn--destructive qn-btn--size-xs" onClick={show}>
              Wrong network
            </button>
          );
        }
        if (isConnected) {
          return (
            <button type="button" className="qn-btn qn-btn--secondary qn-btn--size-xs" onClick={show}>
              <span className="font-mono text-[13px]">{ensName ?? truncatedAddress}</span>
            </button>
          );
        }
        return (
          // ConnectKit reports isConnecting while its modal is open, so the label stays fixed.
          <button type="button" className="qn-btn qn-btn--default qn-btn--size-xs" onClick={show}>
            Connect wallet
          </button>
        );
      }}
    </ConnectKitButton.Custom>
  );
}
