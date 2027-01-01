// Quicknode sample app kit: the shared chrome. Edit sample-dapps/_qn-app-kit/ and run: node scripts/sync-qn-app-kit.mjs --all
//
// Every sample app renders inside <QnAppShell>. It owns the header, the intro, the main
// container and the footer, so the apps differ only in what they do, not how they look.
// No "use client": it renders on the server in Next.js; only the theme toggle is a client island.
import type { CSSProperties, ReactNode } from "react";
import { IconBook, IconCode } from "./icons";
import { QnQMark, QnWordmark } from "./icons";
import { QnThemeToggle } from "./QnTheme";

import { QN_DOCS_URL, QN_LIBRARY_URL, QN_SIGNUP_URL } from "./links";

export type QnChain = {
  /** Display name, sentence case: "Ethereum", "Base", "Hyperliquid". */
  name: string;
  /** Network label, shown as a mono tag: "Mainnet", "Sepolia". */
  network?: string;
  /** The chain's brand colour. Used only for the 8px mark, never behind text. */
  color?: string;
};

export type QnAppShellProps = {
  /** Kebab-case id, the folder name under sample-dapps/. Used for sign-up attribution. */
  appId: string;
  /** The app's name, sentence case. Also the header label. */
  name: string;
  /** One sentence: what the app does for the reader. */
  description?: ReactNode;
  chain?: QnChain;
  /** Quicknode products the app uses, as named on quicknode.com: "Streams", "Token API", "Blockbook". */
  products?: string[];
  /** The guide that walks through this app. */
  guideUrl?: string;
  /** The app's folder on GitHub. */
  sourceUrl: string;
  /** Extra header controls (a wallet button, a network switch). Keep it to one. */
  headerAction?: ReactNode;
  /** default 1280, wide 1600 (dense dashboards), full (canvases, order books). */
  width?: "default" | "wide" | "full";
  /** Hide the intro when the app is a full-screen tool. The name stays in the header; products move to the footer. */
  intro?: boolean;
  /** Replaces the default footer note. */
  disclaimer?: ReactNode;
  children: ReactNode;
};

export function QnAppShell({
  appId,
  name,
  description,
  chain,
  products = [],
  guideUrl,
  sourceUrl,
  headerAction,
  width = "default",
  intro = true,
  disclaimer,
  children,
}: QnAppShellProps) {
  const signup = `${QN_SIGNUP_URL}?utm_source=qn-sample-app&utm_medium=sample-app&utm_content=${encodeURIComponent(appId)}`;
  const rootClass = `qn-app${width === "default" ? "" : ` qn-app--${width}`}`;

  return (
    <div className={rootClass}>
      <header className="qn-app__bar">
        <div className="qn-app__container qn-app__bar-in">
          <a className="qn-app__brand" href="https://www.quicknode.com/" aria-label="Quicknode home">
            <QnWordmark />
            <QnQMark className="qn-app__qmark" />
          </a>
          <span className="qn-app__divider" aria-hidden="true" />
          <p className="qn-app__name">
            <span>{name}</span>
            <span className="qn-badge qn-badge--outline">Sample app</span>
          </p>
          <span className="qn-app__spacer" />
          {chain ? <QnNetwork {...chain} /> : null}
          <nav className="qn-app__nav" aria-label="About this app">
            {guideUrl ? (
              <a className="qn-app__navlink" href={guideUrl} target="_blank" rel="noreferrer">
                <IconBook /> <span>Guide</span>
              </a>
            ) : null}
            <a className="qn-app__navlink" href={sourceUrl} target="_blank" rel="noreferrer">
              <IconCode /> <span>Source</span>
            </a>
          </nav>
          <div className="qn-app__actions">
            <QnThemeToggle />
            {headerAction ?? (
              <a className="qn-btn qn-btn--default qn-btn--size-xs" href={signup} target="_blank" rel="noreferrer">
                Get a free endpoint
              </a>
            )}
          </div>
        </div>
      </header>
      <div className="qn-app__dots" aria-hidden="true" />

      {intro ? (
        <section className="qn-app__container qn-app__intro" aria-labelledby="qn-app-title">
          <h1 id="qn-app-title" className="qn-app__title">{name}</h1>
          {description ? <p className="qn-app__lede">{description}</p> : null}
          {products.length ? (
            <div className="qn-app__built">
              <span className="qn-label qn-label--muted">Built with</span>
              {products.map((p) => (
                <span key={p} className="qn-badge qn-badge--outline">{p}</span>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <main className="qn-app__main">
        <div className="qn-app__container">{children}</div>
      </main>

      <footer className="qn-app__foot">
        <div className="qn-app__container qn-app__foot-in">
          <p className="qn-app__foot-note">
            <QnQMark className="qn-app__qmark" />
            <span>{disclaimer ?? "A Quicknode sample app, for learning. Not audited; don't use it with funds you can't lose."}</span>
          </p>
          {!intro && products.length ? (
            <div className="qn-app__built">
              <span className="qn-label qn-label--muted">Built with</span>
              {products.map((p) => (
                <span key={p} className="qn-badge qn-badge--outline">{p}</span>
              ))}
            </div>
          ) : null}
          <ul className="qn-app__foot-links">
            {guideUrl ? <li><a href={guideUrl} target="_blank" rel="noreferrer">Guide</a></li> : null}
            <li><a href={sourceUrl} target="_blank" rel="noreferrer">Source</a></li>
            <li><a href={QN_DOCS_URL} target="_blank" rel="noreferrer">Docs</a></li>
            <li><a href={QN_LIBRARY_URL} target="_blank" rel="noreferrer">More sample apps</a></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}

export function QnNetwork({ name, network, color }: QnChain) {
  return (
    <span className="qn-network" style={color ? ({ "--qn-chain": color } as CSSProperties) : undefined}>
      <span className="qn-network__mark" aria-hidden="true" />
      {name}
      {network ? <span className="qn-network__net">{network}</span> : null}
    </span>
  );
}
