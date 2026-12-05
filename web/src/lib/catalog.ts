import "server-only";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_BUCKET, isSupabaseConfigured, productImageUrl } from "@/lib/supabase/config";
import { CATEGORIES, demo } from "@/lib/demo-store";
import type { Category, NewProduct, Product, SpecRow } from "@/lib/types";

type ProductRow = {
  id: string;
  slug: string;
  part_code: string;
  name: string;
  category_slug: string;
  material: string;
  tolerance: string | null;
  summary: string;
  description: string | null;
  specs: SpecRow[] | null;
  min_order_qty: number;
  image_path: string | null;
  categories: { name: string } | null;
};

const PRODUCT_COLUMNS =
  "id, slug, part_code, name, category_slug, material, tolerance, summary, description, specs, min_order_qty, image_path, categories(name)";

function mapProduct(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    partCode: r.part_code,
    name: r.name,
    categorySlug: r.category_slug,
    categoryName: r.categories?.name ?? "",
    material: r.material,
    tolerance: r.tolerance,
    summary: r.summary,
    description: r.description ?? r.summary,
    specs: r.specs ?? [],
    minOrderQty: r.min_order_qty,
    imageUrl: productImageUrl(r.image_path),
  };
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export async function listCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return CATEGORIES;
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("slug, name").order("sort_order");
  return data ?? [];
}

export async function listProducts(limit?: number): Promise<Product[]> {
  if (!isSupabaseConfigured()) {
    const all = demo().products;
    return limit ? [...all].reverse().slice(0, limit) : [...all];
  }
  const supabase = await createClient();
  let q = supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: limit ? false : true });
  if (limit) q = q.limit(limit);
  const { data } = await q;
  return ((data ?? []) as unknown as ProductRow[]).map(mapProduct);
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) return demo().products.find((p) => p.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data ? mapProduct(data as unknown as ProductRow) : null;
}

export async function createProduct(input: NewProduct, userId: string): Promise<{ slug: string }> {
  const slug = slugify(input.partCode);
  const category = CATEGORIES.find((c) => c.slug === input.categorySlug);
  const specs: SpecRow[] = [
    { label: "Material & Thickness", value: input.material },
    ...(input.tolerance ? [{ label: "Tolerance", value: input.tolerance }] : []),
  ];
  const summary = input.description.length > 140 ? `${input.description.slice(0, 137)}...` : input.description;

  if (!isSupabaseConfigured()) {
    const store = demo();
    if (store.products.some((p) => p.slug === slug)) throw new Error("A component with this part code already exists.");
    store.products.push({
      id: slug,
      slug,
      partCode: input.partCode,
      name: input.name,
      categorySlug: input.categorySlug,
      categoryName: category?.name ?? "",
      material: input.material,
      tolerance: input.tolerance || null,
      summary,
      description: input.description,
      specs,
      minOrderQty: 500,
      imageUrl: null,
    });
    return { slug };
  }

  const supabase = await createClient();
  let imagePath: string | null = null;
  if (input.image && input.image.size > 0) {
    const ext = input.image.type === "image/png" ? "png" : "jpg";
    imagePath = `${slug}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from(PRODUCT_BUCKET)
      .upload(imagePath, input.image, { contentType: input.image.type });
    if (error) throw new Error("Image upload failed. Check the file and try again.");
  }
  const { error } = await supabase.from("products").insert({
    slug,
    part_code: input.partCode,
    name: input.name,
    category_slug: input.categorySlug,
    material: input.material,
    tolerance: input.tolerance || null,
    summary,
    description: input.description,
    specs,
    image_path: imagePath,
    created_by: userId,
  });
  if (error) {
    if (imagePath) await supabase.storage.from(PRODUCT_BUCKET).remove([imagePath]);
    throw new Error(error.code === "23505" ? "A component with this part code already exists." : "Could not save the component.");
  }
  return { slug };
}

export async function saveQuote(q: {
  productId: string;
  partCode: string;
  quantity: number;
  email: string;
  notes: string;
}) {
  if (!isSupabaseConfigured()) {
    demo().quotes.push(q);
    return;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("quote_requests").insert({
    product_id: q.productId,
    part_code: q.partCode,
    quantity: q.quantity,
    email: q.email,
    notes: q.notes || null,
  });
  if (error) throw new Error("Could not submit the quote request.");
}

export async function saveInquiry(i: {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}) {
  if (!isSupabaseConfigured()) {
    demo().inquiries.push(i);
    return;
  }
  const supabase = await createClient();
  const { error } = await supabase.from("inquiries").insert(i);
  if (error) throw new Error("Could not submit the inquiry.");
}
