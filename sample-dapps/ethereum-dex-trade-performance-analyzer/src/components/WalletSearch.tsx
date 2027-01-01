import React, { useState, useEffect } from "react";
import { viem } from "@quicknode/sdk";

interface WalletSearchProps {
  onSearch: (address: string) => void;
}

// The address the guide uses as its example.
const EXAMPLE_ADDRESS = "0xd8da6bf26964af9d7eed9e03e53415d37aa96045";

const WalletSearch: React.FC<WalletSearchProps> = ({ onSearch }) => {
  const [address, setAddress] = useState("");
  const [isValidAddress, setIsValidAddress] = useState(false);

  useEffect(() => {
    setIsValidAddress(viem.isAddress(address));
  }, [address]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isValidAddress) {
      onSearch(address.trim());
    }
  };

  const showError = !isValidAddress && !!address;

  return (
    <form onSubmit={handleSubmit} className="qn-row" style={{ alignItems: "flex-start" }}>
      <div className="qn-field" style={{ flex: "1 1 360px", maxWidth: 640 }}>
        <label htmlFor="wallet-address" className="qn-sr">
          Wallet address
        </label>
        <input
          id="wallet-address"
          name="address"
          type="text"
          required
          className="qn-input qn-input--sm qn-mono"
          placeholder="Enter wallet address"
          spellCheck={false}
          autoComplete="off"
          aria-invalid={showError || undefined}
          aria-describedby="wallet-address-hint"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        {showError ? (
          <span id="wallet-address-hint" className="qn-field__error">
            Please enter a valid EVM wallet address.
          </span>
        ) : (
          <span id="wallet-address-hint" className="qn-field__hint">
            Paste any address, or{" "}
            <button
              type="button"
              className="qn-link qn-link--inline"
              onClick={() => setAddress(EXAMPLE_ADDRESS)}
            >
              try an example
            </button>
            .
          </span>
        )}
      </div>
      <button
        type="submit"
        className="qn-btn qn-btn--default qn-btn--size-sm"
        disabled={!isValidAddress}
      >
        Analyze wallet
      </button>
    </form>
  );
};

export default WalletSearch;
