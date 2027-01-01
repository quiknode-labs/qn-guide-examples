"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ALL_COINS } from "@/lib/constants";

interface CoinSelectorProps {
  coin: string;
  onSelect: (coin: string) => void;
}

// Tokens with icons on spothq CDN
const HAS_ICON = new Set([
  "BTC", "ETH", "SOL", "DOGE", "AVAX", "LINK",
  "MATIC", "ATOM", "STX", "AAVE", "MKR", "UNI", "SNX",
]);

function iconUrl(symbol: string) {
  return `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/svg/color/${symbol.toLowerCase()}.svg`;
}

function CoinIcon({ symbol, size = 16 }: { symbol: string; size?: number }) {
  const [useFallback, setUseFallback] = useState(!HAS_ICON.has(symbol));

  useEffect(() => {
    setUseFallback(!HAS_ICON.has(symbol));
  }, [symbol]);

  if (useFallback) {
    // Neutral letter tile from tokens (no per-coin colours).
    return (
      <span
        className="inline-flex items-center justify-center rounded-full shrink-0 font-mono bg-muted text-muted-foreground"
        style={{ width: size, height: size, fontSize: size * 0.5 }}
        aria-hidden="true"
      >
        {symbol[0]}
      </span>
    );
  }

  return (
    <img
      src={iconUrl(symbol)}
      alt=""
      width={size}
      height={size}
      className="rounded-full shrink-0"
      onError={() => setUseFallback(true)}
    />
  );
}

export function CoinSelector({ coin, onSelect }: CoinSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  const filtered = search
    ? ALL_COINS.filter((c) => c.toLowerCase().includes(search.toLowerCase()))
    : ALL_COINS;

  const handleSelect = useCallback((c: string) => {
    onSelect(c);
    setIsOpen(false);
    setSearch("");
  }, [onSelect]);

  return (
    <div ref={containerRef} className="relative shrink-0">
      {/* Trigger: kit secondary button, toolbar size (32px) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Market: ${coin}. Change market`}
        className="qn-btn qn-btn--secondary qn-btn--size-xs !gap-2.5 min-w-[120px] !justify-between"
      >
        <span className="flex items-center gap-2.5">
          <CoinIcon symbol={coin} size={16} />
          <span className="qn-mono !text-[14px]">{coin}</span>
        </span>
        <svg
          className={`w-3 h-3 text-muted-foreground transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12, ease: "easeOut" }}
            // No kit popover class yet: popover tokens, hairline border, radius 4.
            className="absolute top-full left-0 mt-2 w-[300px] z-50 rounded-md border border-border bg-popover text-popover-foreground p-3"
          >
            <label className="qn-field">
              <span className="sr-only">Search markets</span>
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search markets"
                className="qn-input qn-input--sm"
              />
            </label>

            {!search && (
              <span className="qn-label qn-label--muted mt-3 mb-2">All markets</span>
            )}
            <div className="max-h-60 overflow-y-auto mt-2" role="listbox" aria-label="Markets">
              <div className="grid grid-cols-2 gap-0.5">
                {filtered.map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="option"
                    aria-selected={c === coin}
                    onClick={() => handleSelect(c)}
                    className={`flex items-center gap-2.5 h-8 px-2.5 rounded-md qn-mono text-left transition-colors cursor-pointer ${
                      c === coin
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    <CoinIcon symbol={c} size={16} />
                    <span className="truncate">{c}</span>
                  </button>
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="text-center text-[13px] text-muted-foreground py-6">
                  No market matches &ldquo;{search}&rdquo;.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
