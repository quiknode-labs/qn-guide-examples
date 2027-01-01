# shadcn/ui primitives, re-pointed to the kit

Drop-in replacements for an app's `components/ui/*.tsx`. Each keeps the shadcn API (same exports, props and variants) but renders kit classes (`qn-btn`, `qn-card--app`, `qn-input`, `qn-table`, `qn-skeleton`, `qn-badge`, `qn-checkbox` look), so call sites don't change.

Not synced into apps: copy the ones an app has, then check its imports (`@/lib/utils` for `cn`, Radix packages it already uses). Size mapping for `Button`: shadcn `default` → 36px (`qn-btn--size-sm`), `sm` → 32px (`--size-xs`).

From the pilot (ethereum-wallet-explorer): button, card, input, table, skeleton. From token-sweeper-eip-7702: badge (adds success/warning), checkbox (Radix, styled like `qn-checkbox`).

These are the forwardRef-style primitives (shadcn before React 19). Apps on newer shadcn (function components with `data-slot`) keep their own files and swap the classes in place, as rwa-tokenizer does. A textarea uses `qn-input qn-input--sm qn-textarea` together.

## Dialogs and wallet menus without shadcn

- Radix Dialog: `<Dialog.Overlay className="qn-overlay" />` and `<Dialog.Content className="qn-dialog qn-dialog--md">` (or `qn-alert-dialog` for confirmations). See `sample-dapps/solana-staking-ui`.
- Wallet Standard wallets (no adapter UI): a kit button in `headerAction` that opens a `qn-menu` listing the wallets. See `solana/titan-swap`.
