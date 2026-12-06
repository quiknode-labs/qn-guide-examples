# Quicknode sample app standard (v1)

Every app in the [Sample App Library](https://www.quicknode.com/sample-app-library) looks and behaves like one product: the same chrome, the same type and colour, the same states. Apps differ in what they do, not in how they look.

The look is the design team's **Version G, design system v4** (sage/moss), the same system as quicknode.com and the docs, at app density. Open [`gallery/index.html`](gallery/index.html) to see every part in light and dark.

## 1. Anatomy

Every app renders inside `<QnAppShell>`:

| Part | Content | Rules |
|---|---|---|
| Header (56px, sticky) | Quicknode wordmark · app name · `SAMPLE APP` badge · network · Guide · Source · theme toggle · **Get a free endpoint** | One primary button. An app that needs a wallet replaces the button with its connect button (`headerAction`), themed with the kit's adapter (RainbowKit, Solana wallet adapter). |
| Dot band | 8px dots fading over 40px under the header | Always on. The only texture allowed. |
| Intro | Title (28), one-sentence lede, `BUILT WITH` product badges | Products named as on quicknode.com ("Streams", "Token API", "Blockbook"). Turn it off (`intro={false}`) only for full-screen tools; the products then show in the footer. |
| Main | The app, in a 1280px container | `width="wide"` (1600) for dense dashboards, `"full"` for canvases and order books. |
| Footer | Q mark · "A Quicknode sample app, for learning. Not audited…" · Guide · Source · Docs · More sample apps | Keep the disclaimer for anything that signs transactions. |

## 2. Look

- **Tokens only.** Colours come from `--qn-*` tokens (or the Tailwind names the presets map to them: `bg-background`, `text-muted-foreground`, `border-border`, `text-up`). No hex values, no Tailwind palette colours (`bg-gray-900`, `text-purple-500`).
- **One weight.** Nothing is bold, including headings, buttons and numbers. Hierarchy comes from size and colour.
- **Type ladder:** app title 28 · section 22 · card title and lede 16 · body and controls 14 · meta 13 · label 11 mono uppercase. Geist for text, Geist Mono for labels.
- **Mono only for** labels, badges, table heads, and onchain values (addresses, hashes, amounts, block numbers). Body text, buttons and navigation are never mono or uppercase.
- **Shape:** hairline borders (`--qn-border`), radius 2 (cards, code) or 4 (controls). No pills, no shadows on cards, no gradients, glows, glassmorphism or neon fills.
- **Colour roles:** primary actions are moss (light) / paper (dark). Neon green (`--qn-brand`) is for small marks only: live dots, the latest point on a chart. Gains and losses use `--qn-up` / `--qn-down`, and their tints `--qn-up-subtle` / `--qn-down-subtle` for depth bars and flashes. Chain colours are 8px marks, never fills behind text. Charts use `--qn-chart-1…5` in order, read at runtime with `useQnChartTheme()` (`adapters/chart.ts`).
- **Light and dark.** Both must work. The default follows the system; an app may default to dark (`<QnThemeScript defaultTheme="dark" />`) when it is a trading screen.

## 3. Components

Use the kit classes (see the gallery) or shadcn/ui components themed by the preset. Don't build new primitives.

| Need | Use |
|---|---|
| Button | `qn-btn qn-btn--default|secondary|ghost|destructive qn-btn--size-sm` (36px) or `--size-xs` (32px, toolbars) |
| Input, select | `qn-field` › `qn-field__label` + `qn-input qn-input--sm` (+ `qn-field__hint` / `qn-field__error`) |
| Switch between views | `qn-segmented` (2–4 options) or `qn-tabs qn-tabs--line`. Don't nest tab sets: inside a tab panel, switch with `qn-segmented` (the tab styles match descendants and would collide). |
| Panel | `qn-card qn-card--app` with `qn-card__header`, `__title`, `__description`, `__content` |
| Headline number | `<QnMetric>` in a `qn-metrics` grid; add `mono` when it is an onchain amount (balance, volume, price) |
| Many numbers in a strip (trading screens) | `<QnStat>` in a `qn-statbar`; a sub-line ("19.5% of cap") goes in `meta` |
| Select | `<QnSelect>` (or `qn-select qn-select--sm` around a native select) |
| Menu, popover | `qn-dropdown` › `qn-menu`; `qn-popover` › `qn-popover__content` |
| Rows of data | `qn-table` (mono 11 heads, 14 cells, `is-numeric` right-aligned tabular); `qn-table--dense` for 28px rows; `qn-thead` for grid-based rows |
| Edge-to-edge panel (feeds, books) | `qn-card qn-card--app qn-card--flush` with a `qn-card__bar` title row |
| Status | `qn-badge--success|warning|destructive`, `qn-dot` (live), `qn-progress` |
| Address or hash | `<QnAddress value href>` (middle-shortened, copy button) |
| Link | `qn-inline-link` in running text; `qn-link` for a standalone "Read the guide" link |
| Code shown to the reader | `qn-code` (the console) |
| Section in a page | `qn-section` › `qn-section__head` › `qn-section__title` + `qn-section__desc` |

## 4. States

Every view that loads data handles all four, with the kit components:

1. **Missing config:** `<QnConfigNotice missing={[…]} />` names the env vars and the file. The server decides what's missing; secret values never reach the client.
2. **Loading:** `<QnSkeletonRows />` or `qn-skeleton` shaped like the content. No spinners on whole pages.
3. **Empty:** `<QnEmptyState>` says what to do next ("Try vitalik.eth"), not only that nothing was found.
4. **Error:** `<QnErrorState error={e} onRetry={…} />` shows the RPC error as returned, so readers can search it.

## 5. Content

- Sentence case everywhere: "Get a free endpoint", not "Get A Free Endpoint".
- "Quicknode", never "QuickNode". "onchain", not "on-chain".
- The lede says what the reader gets, in one sentence.
- Tell readers which call produced what they see when it helps them learn (a section description such as "From `qn_getWalletTokenBalance`").

## 6. Accessibility

- Text contrast AA in both themes (the tokens meet it; don't lower opacity on text).
- Every control reachable by keyboard; focus shows the 2px ring (built into the kit).
- Icon-only buttons have `aria-label`.
- Respect `prefers-reduced-motion` (the kit does).

## 7. Library listing

- Screenshot at 1440×900, light theme, with real data, for the library card.
- Page `<title>`: "App name · Quicknode sample app".
- Favicon: the Q mark.

## 8. How the kit ships

Each app must run on its own after cloning its folder, so the kit is **copied** into each app (`src/qn-kit/` or `qn-kit/`), not installed as a package. `scripts/sync-qn-app-kit.mjs` keeps the copies identical; `--check` fails CI on drift. See [README.md](README.md).
