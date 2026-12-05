import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import { QuoteForm } from "@/components/public-forms";
import { getProduct } from "@/lib/catalog";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: `${product.name} ${product.partCode}`, description: product.summary } : {};
}

export default async function ProductPage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
        <Link href="/#products" className="hover:text-primary">Products</Link>
        <span>/</span>
        <span>{product.categoryName}</span>
        <span>/</span>
        <span className="mono text-primary">{product.partCode}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-outline-variant bg-surface-low">
            <ProductImage product={product} priority />
          </div>
          <div className="card p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-primary">Technical Specifications</h2>
              <span className="mono rounded-sm bg-secondary-container/40 px-2 py-0.5 text-xs text-secondary">ISO 2768-m</span>
            </div>
            <dl className="mt-3 divide-y divide-outline-variant">
              {product.specs.map((s) => (
                <div key={s.label} className="flex justify-between gap-4 py-2.5 text-sm">
                  <dt className="text-on-surface-variant">{s.label}</dt>
                  <dd className="mono text-right text-[13px]">{s.value}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 py-2.5 text-sm">
                <dt className="text-on-surface-variant">Minimum Order Qty</dt>
                <dd className="mono text-right text-[13px]">{product.minOrderQty.toLocaleString("en-IN")} Units</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm border border-outline-variant bg-secondary-container/40 px-2.5 py-1 text-xs font-semibold text-secondary">
              <Icon name="verified" className="!text-base" />
              In Production • ISO 9001:2015
            </span>
            <span className="mono mt-3 block text-sm text-secondary">PART NO: {product.partCode}</span>
            <h1 className="mt-1 font-display text-[28px] font-bold leading-[34px] text-primary lg:text-4xl lg:leading-[42px]">
              {product.name}
            </h1>
            <p className="mt-3 text-on-surface-variant">{product.description}</p>
          </div>
          <div id="quote" className="card scroll-mt-24 p-5">
            <h2 className="text-xl font-semibold text-primary">Request Component Quote</h2>
            <p className="mb-4 mt-1 text-sm text-on-surface-variant">
              Get batch pricing and lead time directly from our Chengalpattu plant.
            </p>
            <QuoteForm product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
