import "server-only";
import { createClient } from "@/lib/supabase/server";
import { CLIENT_BUCKET, clientLogoUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { demo } from "@/lib/demo-store";
import type { Client, NewClient } from "@/lib/types";

type ClientRow = {
  id: string;
  name: string;
  logo_path: string;
  bg_color: string | null;
  cover: boolean;
};

export async function listClients(): Promise<Client[]> {
  if (!isSupabaseConfigured()) return [...demo().clients];
  const supabase = await createClient();
  const { data } = await supabase
    .from("clients")
    .select("id, name, logo_path, bg_color, cover")
    .order("sort_order")
    .order("created_at");
  return ((data ?? []) as ClientRow[]).flatMap((r) => {
    const logoUrl = clientLogoUrl(r.logo_path);
    return logoUrl ? [{ id: r.id, name: r.name, logoUrl, bgColor: r.bg_color, cover: r.cover }] : [];
  });
}

export async function createClientLogo(input: NewClient, userId: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const bytes = Buffer.from(await input.logo.arrayBuffer()).toString("base64");
    demo().clients.push({
      id: `c-${Date.now()}`,
      name: input.name,
      logoUrl: `data:${input.logo.type};base64,${bytes}`,
      bgColor: input.bgColor,
      cover: input.cover,
    });
    return;
  }

  const supabase = await createClient();
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[input.logo.type] ?? "png";
  const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client";
  const path = `${slug}-${Date.now()}.${ext}`;
  const upload = await supabase.storage.from(CLIENT_BUCKET).upload(path, input.logo, { contentType: input.logo.type });
  if (upload.error) throw new Error("Logo upload failed. Check the file and try again.");
  const { error } = await supabase.from("clients").insert({
    name: input.name,
    logo_path: path,
    bg_color: input.bgColor,
    cover: input.cover,
    created_by: userId,
  });
  if (error) {
    await supabase.storage.from(CLIENT_BUCKET).remove([path]);
    throw new Error(error.code === "23505" ? "A client with this name already exists." : "Could not save the client logo.");
  }
}

export async function deleteClientLogo(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const store = demo();
    store.clients = store.clients.filter((c) => c.id !== id);
    return;
  }
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("logo_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) throw new Error("Could not remove the client logo.");
  if (data?.logo_path && !data.logo_path.startsWith("/")) {
    await supabase.storage.from(CLIENT_BUCKET).remove([data.logo_path]);
  }
}
