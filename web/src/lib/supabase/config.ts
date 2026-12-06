export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export const PRODUCT_BUCKET = "product-images";
export const CLIENT_BUCKET = "client-logos";
export const HERO_BUCKET = "hero-images";

export function heroImageUrl(path: string): string | null {
  if (path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${HERO_BUCKET}/${path}`;
}

export function clientLogoUrl(path: string): string | null {
  // Bundled logos are stored as site paths ("/clients/x.png"); uploads as storage object paths.
  if (path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${CLIENT_BUCKET}/${path}`;
}

export function productImageUrl(path: string | null): string | null {
  if (!path) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/${PRODUCT_BUCKET}/${path}`;
}
