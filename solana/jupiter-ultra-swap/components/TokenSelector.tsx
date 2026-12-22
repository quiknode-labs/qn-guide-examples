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
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredTokens = tokens.filter((token) =>
    token.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="qn-btn qn-btn--secondary min-w-[112px]"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {selectedToken ? (
          <>
            <span className="font-mono">{selectedToken.symbol}</span>
            <svg
              className="h-4 w-4 text-muted-foreground"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </>
        ) : (
          <span className="text-muted-foreground">Select token</span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-10 mt-2 flex max-h-72 w-64 flex-col overflow-hidden rounded border border-border bg-popover text-popover-foreground shadow-[var(--qn-shadow-popover)]">
          <div className="border-b border-border p-2">
            <input
              type="text"
              placeholder="Search tokens..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="qn-input qn-input--sm"
              aria-label="Search tokens"
              autoFocus
            />
          </div>
          <div className="overflow-y-auto">
            {filteredTokens.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No tokens found
              </div>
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
                  className="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-accent focus-visible:bg-accent"
                >
                  <div>
                    <div className="font-mono text-sm">{token.symbol}</div>
                    <div className="text-[13px] text-muted-foreground">{token.name}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

