import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { SessionUser } from "@/lib/types";

export const DEMO_COOKIE = "vk_demo_session";

// Demo sign-in exists only so the UI can be explored before Supabase credentials are added.
export function demoModeAvailable(): boolean {
  return !isSupabaseConfigured() && process.env.NODE_ENV !== "production";
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!isSupabaseConfigured()) {
    if (!demoModeAvailable()) return null;
    const jar = await cookies();
    if (jar.get(DEMO_COOKIE)?.value !== "admin") return null;
    return { id: "demo", email: "vkindustries2728@gmail.com", role: "admin", employeeId: null, demo: true };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, employee_id")
    .eq("id", data.user.id)
    .maybeSingle();
  return {
    id: data.user.id,
    email: data.user.email ?? null,
    role: profile?.role === "admin" ? "admin" : "employee",
    employeeId: profile?.employee_id ?? null,
    demo: false,
  };
});

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");
  if (user.role !== "admin") redirect("/admin/login?error=forbidden");
  return user;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login?next=/attendance");
  return user;
}
