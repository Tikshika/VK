import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { SessionUser } from "@/lib/types";

export const DEMO_COOKIE = "vk_demo_session";
export const DEMO_SESSION_SECONDS = 60 * 60 * 24;

function demoCredentials() {
  const { VK_DEMO_USER_ID: userId, VK_DEMO_PASSWORD: password, VK_DEMO_SESSION_SECRET: secret } = process.env;
  return userId && password && secret && secret.length >= 32 ? { userId, password, secret } : null;
}

function demoCredentialsAbsent() {
  return !process.env.VK_DEMO_USER_ID && !process.env.VK_DEMO_PASSWORD && !process.env.VK_DEMO_SESSION_SECRET;
}

export function demoModeAvailable(): boolean {
  return !isSupabaseConfigured() &&
    (!!demoCredentials() || (process.env.NODE_ENV !== "production" && demoCredentialsAbsent()));
}

export function unrestrictedLocalDemo(): boolean {
  return process.env.NODE_ENV !== "production" && demoCredentialsAbsent();
}

function matches(a: string, b: string): boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

function demoSignature(expires: string, credentials: NonNullable<ReturnType<typeof demoCredentials>>): string {
  return createHmac("sha256", credentials.secret)
    .update(JSON.stringify([credentials.userId, credentials.password, expires]))
    .digest("hex");
}

export function createDemoSession(userId: string, password: string): string | null {
  const credentials = demoCredentials();
  if (!credentials) return unrestrictedLocalDemo() ? "admin" : null;
  if (!matches(userId, credentials.userId) || !matches(password, credentials.password)) return null;
  const expires = String(Math.floor(Date.now() / 1000) + DEMO_SESSION_SECONDS);
  return `${expires}.${demoSignature(expires, credentials)}`;
}

function validDemoSession(value: string | undefined): boolean {
  if (!value) return false;
  const credentials = demoCredentials();
  if (!credentials) return unrestrictedLocalDemo() && value === "admin";
  const parts = value.split(".");
  if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^[a-f0-9]{64}$/.test(parts[1])) return false;
  const remaining = Number(parts[0]) - Math.floor(Date.now() / 1000);
  return remaining > 0 && remaining <= DEMO_SESSION_SECONDS && matches(parts[1], demoSignature(parts[0], credentials));
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!isSupabaseConfigured()) {
    if (!demoModeAvailable()) return null;
    const jar = await cookies();
    if (!validDemoSession(jar.get(DEMO_COOKIE)?.value)) return null;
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
