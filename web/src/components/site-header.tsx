"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, Logo } from "@/components/ui";

const LINKS = [
  { href: "/#products", label: "Products" },
  { href: "/about", label: "About Us" },
  { href: "/about#contact", label: "Contact Us" },
  { href: "/admin/login", label: "Admin Login" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-t-4 border-outline-variant border-t-brand-navy bg-surface-lowest/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-16 items-center justify-center text-brand-navy">
            <Logo />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold text-primary">VK INDUSTRIES</span>
            <span className="hidden text-xs text-on-surface-variant sm:block lg:block">
              Sheet Metal &amp; Pressing Components
            </span>
            <span className="mono text-[11px] text-on-surface-variant sm:hidden">ISO 9001:2015</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-2 text-sm font-semibold text-on-surface-variant transition-colors duration-100 hover:bg-surface-container hover:text-primary"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/about#contact" className="btn-primary hidden sm:inline-flex">
            Request Quote
          </Link>
          <button
            type="button"
            className="flex size-11 items-center justify-center rounded-md border border-outline-variant lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-outline-variant bg-surface-lowest px-4 pb-4 shadow-overlay lg:hidden"
        >
          <ul className="flex flex-col py-2">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-base font-semibold text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/about#contact" onClick={() => setOpen(false)} className="btn-primary w-full">
            Request Quote
          </Link>
        </nav>
      )}
    </header>
  );
}
