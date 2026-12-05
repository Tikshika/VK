import type { Metadata } from "next";
import { AdminHeader } from "@/components/admin-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | VK Admin" }, robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <>
      <AdminHeader subtitle="Catalog & Workforce Management Portal" demo={user.demo} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 md:pb-8">{children}</main>
    </>
  );
}
