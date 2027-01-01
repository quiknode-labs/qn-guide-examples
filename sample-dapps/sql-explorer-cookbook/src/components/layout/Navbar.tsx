"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/explorer", label: "Explorer" },
];

// The app's own pages, under the Quicknode sample app header (QnAppShell).
export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="qn-tabs qn-tabs--line" aria-label="Cookbook pages">
      <div className="qn-tabs__list">
        {NAV_LINKS.map((link) => {
          const active =
            link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className="qn-tabs__trigger no-underline"
              aria-selected={active}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
