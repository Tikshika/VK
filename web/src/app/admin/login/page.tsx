import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { demoModeAvailable, getSessionUser, unrestrictedLocalDemo } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Icon } from "@/components/ui";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin Sign In", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = next === "/attendance" ? "/attendance" : "";
  const user = await getSessionUser();
  if (user?.role === "admin") redirect(nextPath || "/admin/upload-product");
  if (user && nextPath) redirect(nextPath);

  return (
    <div className="flex min-h-dvh flex-col bg-surface-container">
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
          <Icon name="arrow_back" />
          Back to Website
        </Link>
        <span className="mono hidden text-xs text-on-surface-variant sm:block">ISO 9001:2015 • GSTIN 33AXNPP6256F1Z7</span>
      </div>
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <LoginForm
          next={nextPath}
          demo={!isSupabaseConfigured()}
          demoAvailable={demoModeAvailable()}
          unrestricted={demoModeAvailable() && unrestrictedLocalDemo()}
          notice={error === "forbidden" ? "This account is not an administrator. Sign in with an admin account." : undefined}
        />
      </main>
      <p className="px-4 py-4 text-center text-xs text-on-surface-variant">VK Industries • Chengalpattu, Tamil Nadu</p>
    </div>
  );
}
