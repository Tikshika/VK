"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui";

const ITEMS = [
  { href: "/admin/upload-product", label: "Upload Product", icon: "upload_file" },
  { href: "/admin/client-logos", label: "Client Logos", icon: "business" },
  { href: "/admin/hero-images", label: "Hero Images", icon: "slideshow" },
  { href: "/admin/hrms", label: "HRMS & Attendance", icon: "groups" },
  { href: "/", label: "Public Catalog", icon: "storefront" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <>
      <nav aria-label="Admin" className="hidden items-center gap-1 md:flex">
        {ITEMS.map((i) => {
          const active = i.href !== "/" && pathname.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors duration-100 ${
                active ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container hover:text-primary"
              }`}
            >
              {i.label}
            </Link>
          );
        })}
      </nav>
      <nav
        aria-label="Admin mobile"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-outline-variant bg-surface-lowest pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {ITEMS.map((i) => {
          const active = i.href !== "/" && pathname.startsWith(i.href);
          return (
            <Link
              key={i.href}
              href={i.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                active ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              <Icon name={i.icon} />
              {i.label.replace(" & Attendance", "")}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
