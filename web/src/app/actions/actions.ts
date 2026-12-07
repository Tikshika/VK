"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createDemoSession, DEMO_COOKIE, DEMO_SESSION_SECONDS, demoModeAvailable, getSessionUser, requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createProduct, saveInquiry, saveQuote, getProduct, listCategories } from "@/lib/catalog";
import { createClientLogo, deleteClientLogo } from "@/lib/clients";
import { createHeroSlide, deleteHeroSlide } from "@/lib/hero-slides";
import {
  createEmployee,
  decideLeave,
  getEmployeeByCode,
  listShifts,
  markPayslipSent,
} from "@/lib/hrms";
import { monthLabel } from "@/lib/dates";
import type { ActionState } from "@/lib/types";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fail = (message: string): ActionState => ({ ok: false, message });
const done = (message: string): ActionState => ({ ok: true, message });

function errMsg(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong. Please try again.";
}

// ---------------------------------------------------------------- public forms
export async function submitQuote(_: ActionState, fd: FormData): Promise<ActionState> {
  const slug = str(fd, "slug");
  const email = str(fd, "email");
  const quantity = Number(str(fd, "quantity"));
  const notes = str(fd, "notes");
  const product = await getProduct(slug);
  if (!product) return fail("This component is no longer available. Browse components to pick another.");
  if (!EMAIL.test(email) || email.length > 254) return fail("Enter a valid work email address.");
  if (!Number.isInteger(quantity) || quantity < product.minOrderQty)
    return fail(`Minimum order quantity is ${product.minOrderQty} units.`);
  if (notes.length > 2000) return fail("Notes must be under 2000 characters.");
  try {
    await saveQuote({ productId: product.id, partCode: product.partCode, quantity, email, notes });
  } catch (e) {
    return fail(errMsg(e));
  }
  return done(`Quote request submitted for ${product.partCode}. Our team will reply within 1 business day.`);
}

export async function submitInquiry(_: ActionState, fd: FormData): Promise<ActionState> {
  const i = {
    name: str(fd, "name"),
    company: str(fd, "company"),
    email: str(fd, "email"),
    phone: str(fd, "phone"),
    message: str(fd, "message"),
  };
  if (!i.name || !i.company || !i.phone || !i.message) return fail("Fill in all fields before sending.");
  if (!EMAIL.test(i.email)) return fail("Enter a valid work email address.");
  if (i.name.length > 120 || i.company.length > 160 || i.phone.length > 30 || i.message.length > 4000)
    return fail("One of the fields is too long. Shorten it and try again.");
  try {
    await saveInquiry(i);
  } catch (e) {
    return fail(errMsg(e));
  }
  return done("Inquiry received. Our Chengalpattu engineering team will respond within 1 business day.");
}

// ---------------------------------------------------------------- auth
export async function signIn(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  const next = str(fd, "next") === "/attendance" ? "/attendance" : null;

  if (!isSupabaseConfigured()) {
    if (!demoModeAvailable()) return fail("Sign-in is not configured yet. Contact the site administrator.");
    const session = createDemoSession(email, password);
    if (!session) return fail("Sign-in failed: check your user ID and password, then try again.");
    (await cookies()).set(DEMO_COOKIE, session, {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DEMO_SESSION_SECONDS,
    });
    redirect(next ?? "/admin/upload-product");
  }

  if (!EMAIL.test(email) || !password) return fail("Enter your admin email and password.");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail("Sign-in failed: check your email and password, then try again.");
  const user = await getSessionUser();
  if (user?.role === "admin") redirect(next ?? "/admin/upload-product");
  if (next && user?.employeeId) redirect(next);
  await supabase.auth.signOut();
  return fail("This account does not have access. Ask an administrator to grant it.");
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/admin/login");
}

// ---------------------------------------------------------------- admin: catalog
const MAX_IMAGE = 5 * 1024 * 1024;

export async function uploadProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = str(fd, "name");
  const partCode = str(fd, "partCode").toUpperCase();
  const categorySlug = str(fd, "category");
  const material = str(fd, "material");
  const tolerance = str(fd, "tolerance");
  const description = str(fd, "description");
  const file = fd.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;

  if (!name || !partCode || !material || !description) return fail("Fill in name, part code, material and description.");
  if (!/^[A-Z0-9][A-Z0-9-]{2,30}$/.test(partCode)) return fail("Part code may use letters, numbers and hyphens only, e.g. VK-PR-408.");
  if (!(await listCategories()).some((c) => c.slug === categorySlug)) return fail("Select a valid category.");
  if (image && (!["image/jpeg", "image/png"].includes(image.type) || image.size > MAX_IMAGE))
    return fail("Upload failed: image must be JPG or PNG under 5 MB.");

  try {
    await createProduct({ name, partCode, categorySlug, material, tolerance, description, image }, admin.id);
  } catch (e) {
    return fail(errMsg(e));
  }
  revalidatePath("/");
  revalidatePath("/admin/upload-product");
  return done(`Component ${partCode} published to the VK Industries catalog.`);
}

// ---------------------------------------------------------------- admin: client logos
const MAX_LOGO = 2 * 1024 * 1024;
const LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function uploadClientLogo(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const name = str(fd, "name");
  const bg = str(fd, "bgColor");
  const file = fd.get("logo");
  const logo = file instanceof File && file.size > 0 ? file : null;

  if (!name || name.length > 120) return fail("Enter the client name (up to 120 characters).");
  if (!logo) return fail("Select a logo image to upload.");
  if (!LOGO_TYPES.includes(logo.type) || logo.size > MAX_LOGO)
    return fail("Upload failed: logo must be PNG, JPG or WebP under 2 MB.");
  if (bg && !/^#[0-9a-f]{6}$/i.test(bg)) return fail("Background colour must be a hex value like #ffffff.");

  try {
    await createClientLogo(
      { name, logo, cover: fd.get("cover") === "on", bgColor: bg && bg.toLowerCase() !== "#ffffff" ? bg : null },
      admin.id,
    );
  } catch (e) {
    return fail(errMsg(e));
  }
  revalidatePath("/", "layout");
  return done(`${name} added to the customer logo strip.`);
}

export async function removeClientLogo(fd: FormData): Promise<void> {
  await requireAdmin();
  await deleteClientLogo(str(fd, "id"));
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------- admin: hero slides
const MAX_HERO = 5 * 1024 * 1024;

export async function uploadHeroSlide(_: ActionState, fd: FormData): Promise<ActionState> {
  const admin = await requireAdmin();
  const title = str(fd, "title");
  const file = fd.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;

  if (!title || title.length > 120) return fail("Enter a caption (up to 120 characters).");
  if (!image) return fail("Select an image to upload.");
  if (!LOGO_TYPES.includes(image.type) || image.size > MAX_HERO)
    return fail("Upload failed: image must be PNG, JPG or WebP under 5 MB.");

  try {
    await createHeroSlide({ title, image }, admin.id);
  } catch (e) {
    return fail(errMsg(e));
  }
  revalidatePath("/");
  return done("Hero image added to the home page slider.");
}

export async function removeHeroSlide(fd: FormData): Promise<void> {
  await requireAdmin();
  await deleteHeroSlide(str(fd, "id"));
  revalidatePath("/");
}

// ---------------------------------------------------------------- admin: HRMS
export async function decideLeaveAction(id: string, status: "approved" | "declined"): Promise<ActionState> {
  const admin = await requireAdmin();
  if (status !== "approved" && status !== "declined") return fail("Invalid decision.");
  try {
    await decideLeave(id, status, admin.id);
  } catch (e) {
    return fail(errMsg(e));
  }
  revalidatePath("/admin/hrms");
  return done(status === "approved" ? "Approved" : "Declined");
}

export async function sendPayslipAction(code: string, period: string): Promise<ActionState> {
  await requireAdmin();
  const employee = await getEmployeeByCode(code);
  if (!employee) return fail("Employee not found.");
  try {
    await markPayslipSent(employee.id, period);
  } catch (e) {
    return fail(errMsg(e));
  }
  revalidatePath(`/admin/hrms/${code}`);
  return done(`Payslip for ${monthLabel(period)} dispatched to ${employee.name} (${employee.code}).`);
}

export async function addEmployee(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const input = {
    name: str(fd, "name"),
    roleTitle: str(fd, "roleTitle"),
    shift: str(fd, "shift"),
    workstation: str(fd, "workstation"),
    phone: str(fd, "phone"),
  };
  if (!input.name || !input.roleTitle) return fail("Enter the employee name and role.");
  if (!(await listShifts()).some((s) => s.code === input.shift)) return fail("Select a valid shift.");
  try {
    const code = await createEmployee(input);
    revalidatePath("/admin/hrms");
    return done(`${input.name} added as ${code}.`);
  } catch (e) {
    return fail(errMsg(e));
  }
}
