'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// The page header is QnAppShell (app/layout.tsx), with the wallet button in headerAction
// (components/wallet-button.tsx). This is the app's own route switcher, drawn as kit line tabs.
export function Navigation() {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Home' },
    { href: '/mint', label: 'Mint' },
    { href: '/assets', label: 'My assets' },
  ]

  return (
    <nav className="qn-tabs qn-tabs--line" aria-label="RWA tokenizer">
      <div className="qn-tabs__list">
      {links.map((link) => {
        const isActive = pathname === link.href
        return (
          <Link
            key={link.href}
            href={link.href}
            // The kit's line tabs mark the active tab with aria-selected (role="tab"); these are
            // links, so they use aria-current and the same look (! beats the kit's unlayered rule).
            className={`qn-tabs__trigger no-underline ${isActive ? '!text-foreground after:!opacity-100' : ''}`}
            aria-current={isActive ? 'page' : undefined}
          >
            {link.label}
          </Link>
        )
      })}
      </div>
    </nav>
  )
}
