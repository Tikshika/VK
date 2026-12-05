import Link from "next/link";
import { signOut } from "@/app/actions/actions";
import { Icon, Logo } from "@/components/ui";
import { AdminNav } from "@/components/admin-nav";

export function AdminHeader({ subtitle, demo }: { subtitle: string; demo: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface-lowest">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/admin/upload-product" className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-brand-navy text-on-primary">
            <Logo />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-base font-bold text-primary sm:text-lg">VK INDUSTRIES • Admin</span>
            <span className="hidden text-xs text-on-surface-variant sm:block">{subtitle}</span>
          </span>
        </Link>
        <AdminNav />
        <form action={signOut}>
          <button type="submit" className="btn-secondary !min-h-10 !px-3">
            <Icon name="logout" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </form>
      </div>
      {demo && (
        <p className="bg-tertiary-container px-4 py-1 text-center text-xs text-on-tertiary-container">
          Demo mode: data is in-memory and resets on server restart. Connect Supabase to persist.
        </p>
      )}
    </header>
  );
}
