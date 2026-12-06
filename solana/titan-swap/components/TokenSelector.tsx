"use client";

import { useState, useRef, useEffect } from "react";
import type { Token } from "@/lib/types";

interface TokenSelectorProps {
  tokens: Token[];
  selectedToken: Token | null;
  onSelect: (token: Token) => void;
  disabled?: boolean;
}

export function TokenSelector({
  tokens,
  selectedToken,
  onSelect,
  disabled = false,
}: TokenSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredTokens = tokens.filter(
    (t) =>
      t.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="qn-dropdown" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="qn-btn qn-btn--secondary qn-btn--size-sm"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {selectedToken ? (
          <>
            <span className="qn-mono">{selectedToken.symbol}</span>
            <svg className="w-3.5 h-3.5 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </>
        ) : (
          <span>Select</span>
        )}
      </button>

      {isOpen && (
        <div className="qn-menu qn-menu--end w-72 max-h-80 overflow-hidden grid-rows-[auto_1fr]">
          <div className="pb-1.5 mb-1 border-b border-border">
            <input
              type="text"
              placeholder="Search tokens…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              aria-label="Search tokens"
              className="qn-input qn-input--sm"
            />
          </div>
          <div className="overflow-y-auto min-h-0" role="listbox">
            {filteredTokens.length === 0 ? (
              <p className="m-0 p-3 text-center text-[13px] text-muted-foreground">
                No tokens found. Try a symbol such as USDC or JUP.
              </p>
            ) : (
              filteredTokens.slice(0, 50).map((token) => (
                <button
                  key={token.address}
                  type="button"
                  onClick={() => {
                    onSelect(token);
                    setIsOpen(false);
                    setSearchQuery("");
                  }}
                  role="option"
                  aria-selected={selectedToken?.address === token.address}
                  className="qn-menu__item text-left"
                >
                  <span className="qn-mono">{token.symbol}</span>
                  <span className="qn-menu__text text-[13px] text-muted-foreground truncate">{token.name}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
