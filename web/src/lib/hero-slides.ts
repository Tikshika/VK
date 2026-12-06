import "server-only";
import { createClient } from "@/lib/supabase/server";
import { HERO_BUCKET, heroImageUrl, isSupabaseConfigured } from "@/lib/supabase/config";
import { demo } from "@/lib/demo-store";
import type { HeroSlide } from "@/lib/types";

export async function listHeroSlides(): Promise<HeroSlide[]> {
  if (!isSupabaseConfigured()) return [...demo().heroSlides];
  const supabase = await createClient();
  const { data } = await supabase
    .from("hero_slides")
    .select("id, title, image_path")
    .order("sort_order")
    .order("created_at");
  return ((data ?? []) as { id: string; title: string; image_path: string }[]).flatMap((r) => {
    const imageUrl = heroImageUrl(r.image_path);
    return imageUrl ? [{ id: r.id, title: r.title, imageUrl }] : [];
  });
}

export async function createHeroSlide(input: { title: string; image: File }, userId: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const bytes = Buffer.from(await input.image.arrayBuffer()).toString("base64");
    demo().heroSlides.push({
      id: `h-${Date.now()}`,
      title: input.title,
      imageUrl: `data:${input.image.type};base64,${bytes}`,
    });
    return;
  }

  const supabase = await createClient();
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[input.image.type] ?? "jpg";
  const path = `hero-${Date.now()}.${ext}`;
  const upload = await supabase.storage.from(HERO_BUCKET).upload(path, input.image, { contentType: input.image.type });
  if (upload.error) throw new Error("Image upload failed. Check the file and try again.");
  const { error } = await supabase.from("hero_slides").insert({ title: input.title, image_path: path, created_by: userId });
  if (error) {
    await supabase.storage.from(HERO_BUCKET).remove([path]);
    throw new Error("Could not save the hero image.");
  }
}

export async function deleteHeroSlide(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    const store = demo();
    store.heroSlides = store.heroSlides.filter((s) => s.id !== id);
    return;
  }
  const supabase = await createClient();
  const { data } = await supabase.from("hero_slides").select("image_path").eq("id", id).maybeSingle();
  const { error } = await supabase.from("hero_slides").delete().eq("id", id);
  if (error) throw new Error("Could not remove the hero image.");
  if (data?.image_path && !data.image_path.startsWith("/")) {
    await supabase.storage.from(HERO_BUCKET).remove([data.image_path]);
  }
}
