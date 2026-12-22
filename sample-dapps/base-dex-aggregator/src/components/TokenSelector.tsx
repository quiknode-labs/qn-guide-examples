import { useState, useEffect, useRef } from "react";
import { ChevronDown, Search } from "lucide-react";
import { useTokenContext } from "../context/TokenContext";
import type { Token } from "../types";
import { formatUnits } from "viem";

interface TokenSelectorProps {
  selectedToken: Token | null;
  onSelectToken: (token: Token) => void;
  otherToken: Token | null;
}

export default function TokenSelector({
  selectedToken,
  onSelectToken,
  otherToken,
}: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { tokens, isLoading, tokenBalances } = useTokenContext();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Filter out the other selected token and apply search
  const filteredTokens = tokens.filter(
    (token) =>
      token.address !== otherToken?.address &&
      (token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        token.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Get the balance for the selected token
  const selectedTokenBalance =
    selectedToken && tokenBalances[selectedToken.address]
      ? formatUnits(
          BigInt(tokenBalances[selectedToken.address]),
          selectedToken.decimals
        )
      : "0";

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="qn-input qn-input--sm !flex items-center justify-between text-left hover:border-[var(--qn-field-edge-hover)]"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {selectedToken ? (
          <div className="flex items-center">
            {selectedToken.icon ? (
              <img
                src={selectedToken.icon}
                alt={selectedToken.symbol}
                className="w-5 h-5 rounded-full mr-2"
              />
            ) : (
              <div className="w-5 h-5 bg-muted text-muted-foreground rounded-full flex items-center justify-center mr-2 font-mono text-[11px]">
                {selectedToken.symbol.charAt(0)}
              </div>
            )}
            <span>{selectedToken.symbol}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">Select token</span>
        )}
        <ChevronDown size={16} className="text-muted-foreground" />
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 w-full bg-popover text-popover-foreground border border-border rounded-md shadow-[var(--qn-shadow-popover)] max-h-80 overflow-auto">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search tokens"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="qn-input qn-input--sm !pl-8"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="p-3 space-y-2" aria-busy="true" aria-label="Loading tokens...">
              <div className="qn-skeleton h-6 w-full" />
              <div className="qn-skeleton h-6 w-full" />
              <div className="qn-skeleton h-6 w-2/3" />
            </div>
          ) : filteredTokens.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No tokens found. Try a symbol such as USDC or WETH.</div>
          ) : (
            <div className="py-1">
              {filteredTokens.map((token) => (
                <button
                  key={token.address}
                  onClick={() => {
                    onSelectToken(token);
                    setIsOpen(false);
                    setSearchQuery("");
                  }}
                  className="w-full flex items-center px-3 py-2 text-left hover:bg-accent transition-colors"
                >
                  {token.icon ? (
                    <img
                      src={token.icon}
                      alt={token.symbol}
                      className="w-5 h-5 rounded-full mr-2"
                    />
                  ) : (
                    <div className="w-5 h-5 bg-muted text-muted-foreground rounded-full flex items-center justify-center mr-2 font-mono text-[11px]">
                      {token.symbol.charAt(0)}
                    </div>
                  )}
                  <div className="flex flex-col items-start">
                    <span>{token.symbol}</span>
                    <span className="text-xs text-muted-foreground">{token.name}</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
