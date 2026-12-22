"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

function HomeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 6.5L8 2l6 4.5V13a1 1 0 01-1 1H3a1 1 0 01-1-1V6.5z" />
      <path d="M6 14V9h4v5" />
    </svg>
  );
}

function SchemaIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
      <path d="M7 4.5h2.5V9" />
    </svg>
  );
}

function SqlIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4,12 2,10 4,8" />
      <polyline points="12,12 14,10 12,8" />
      <line x1="6" y1="14" x2="10" y2="6" />
    </svg>
  );
}

function CollectionIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4l6-2 6 2v8l-6 2-6-2V4z" />
      <path d="M2 4l6 2 6-2" />
      <line x1="8" y1="6" x2="8" y2="14" />
    </svg>
  );
}

function CollapseIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: collapsed ? "rotate(180deg)" : "none", transition: "transform 0.25s" }}>
      <polyline points="10,3 5,8 10,13" />
    </svg>
  );
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/collection/root", icon: <HomeIcon /> },
  { label: "Schema", href: "/schema", icon: <SchemaIcon /> },
  { label: "SQL query", href: "/sql", icon: <SqlIcon /> },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("hyperbase-sidebar-collapsed");
    if (saved === "true") setCollapsed(true);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("hyperbase-sidebar-collapsed", String(next));
  };

  return (
    <aside className="sidebar flex flex-col bg-background" data-collapsed={collapsed}>
      {/* Logo + Collapse */}
      <div className={`border-b border-border ${collapsed ? "flex flex-col items-center gap-2 px-2 py-3" : "flex items-center justify-between px-3 py-4"}`}>
        <div className={`flex items-center gap-3 min-w-0 ${collapsed ? "justify-center" : ""}`}>
          <div className="w-10 h-10 rounded flex items-center justify-center shrink-0 text-foreground">
            <svg width="36" height="36" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9a12 12 0 0 1 20 0" opacity="0.3" />
              <path d="M9.5 12.5a8 8 0 0 1 13 0" opacity="0.6" />
              <path d="M12.5 15.5a4.5 4.5 0 0 1 7 0" opacity="0.9" />
              <circle cx="16" cy="18" r="2" fill="currentColor" strokeWidth="0" />
              <path d="M16 20L13 30h6L16 20z" />
              <line x1="14" y1="26.5" x2="18" y2="26.5" strokeWidth="1.5" />
            </svg>
          </div>
          {!collapsed && (
            <span className="text-sm whitespace-nowrap">
              Hyperbase
            </span>
          )}
        </div>
        {mounted && (
          <button
            onClick={toggleCollapse}
            className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shrink-0"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <CollapseIcon collapsed={collapsed} />
          </button>
        )}
      </div>

      {/* New button */}
      <div className={`px-3 pt-3 pb-2 relative ${collapsed ? "flex justify-center" : ""}`}>
        <button
          onClick={() => setNewMenuOpen(!newMenuOpen)}
          className={`qn-btn qn-btn--default qn-btn--size-sm ${collapsed ? "qn-btn--size-icon" : "w-full"}`}
        >
          {collapsed ? "+" : "New"}
        </button>
        {newMenuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setNewMenuOpen(false)} />
            <div className={`absolute top-full mt-1 bg-popover rounded z-50 border border-border overflow-hidden ${collapsed ? "left-3 w-48" : "left-3 right-3"}`}>
              <Link
                href="/question/new"
                onClick={() => setNewMenuOpen(false)}
                className="block px-4 py-2.5 text-sm hover:bg-accent transition-colors"
              >
                New question
              </Link>
              <Link
                href="/sql"
                onClick={() => setNewMenuOpen(false)}
                className="block px-4 py-2.5 text-sm hover:bg-accent transition-colors"
              >
                New SQL query
              </Link>
              <Link
                href="/dashboard/new"
                onClick={() => setNewMenuOpen(false)}
                className="block px-4 py-2.5 text-sm hover:bg-accent transition-colors"
              >
                New dashboard
              </Link>
            </div>
          </>
        )}
      </div>

      {/* Navigation — pinned, never scrolls */}
      <nav className="px-2 pt-2 pb-1 space-y-0.5 shrink-0">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                isActive
                  ? "nav-active"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              } ${collapsed ? "justify-center px-0" : ""}`}
              title={collapsed ? item.label : undefined}
            >
              <span className="w-5 flex items-center justify-center shrink-0 opacity-75">{item.icon}</span>
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      {/* Divider */}
      <div className={`flex items-center gap-2 shrink-0 ${collapsed ? "px-3 py-2" : "px-4 py-2"}`}>
        <div className="flex-1 h-px bg-border" />
        {!collapsed && <span className="qn-label qn-label--muted">Collections</span>}
        <div className="flex-1 h-px bg-border" />
      </div>

      {/* Collections — scrollable */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
        {!collapsed && (
          <Link
            href="/collection/root"
            className={`flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
              pathname === "/collection/root"
                ? "nav-active"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            <span className="w-5 flex items-center justify-center shrink-0 opacity-75"><CollectionIcon /></span>
            Our analytics
          </Link>
        )}
        {collapsed && (
          <Link
            href="/collection/root"
            className={`flex items-center justify-center py-2 rounded text-sm transition-colors ${
              pathname === "/collection/root"
                ? "nav-active"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
            title="Collections"
          >
            <span className="w-5 flex items-center justify-center opacity-75"><CollectionIcon /></span>
          </Link>
        )}
      </div>

    </aside>
  );
}
