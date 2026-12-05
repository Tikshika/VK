import Link from "next/link";
import { UploadForm } from "@/components/upload-form";
import { ProductImage } from "@/components/product-image";
import { listCategories, listProducts } from "@/lib/catalog";

export const metadata = { title: "Upload Product" };

export default async function UploadProductPage() {
  const [categories, recent] = await Promise.all([listCategories(), listProducts(4)]);
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="lg:col-span-2">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">Upload Product</h1>
            <p className="text-on-surface-variant">Add a new sheet metal or pressing component to the public VK Industries catalog.</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-sm border border-outline-variant bg-success-container px-2.5 py-1 text-xs font-semibold text-success">
            <span className="size-2 rounded-full bg-success" /> Live Sync
          </span>
        </div>
        <UploadForm categories={categories} />
      </section>
      <aside>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-primary">Recent Uploads</h2>
          <span className="mono rounded-sm bg-surface-container px-2 py-0.5 text-xs">{recent.length}</span>
        </div>
        <ul className="space-y-3">
          {recent.map((p) => (
            <li key={p.id}>
              <Link href={`/products/${p.slug}`} className="card flex items-center gap-3 p-2 transition-colors duration-100 hover:border-brand-navy">
                <div className="relative size-16 shrink-0 overflow-hidden rounded bg-surface-low">
                  <ProductImage product={p} />
                </div>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-primary">{p.name}</span>
                  <span className="mono block truncate text-xs text-on-surface-variant">{p.partCode} • {p.material}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
