"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/ui";
import { ProductImage } from "@/components/product-image";
import type { Category, Product } from "@/lib/types";

export function CatalogBrowser({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (filter === "all" || p.categorySlug === filter) &&
        (!q || `${p.partCode} ${p.name} ${p.material} ${p.summary}`.toLowerCase().includes(q)),
    );
  }, [products, filter, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">
            Component Catalog
          </h2>
          <p className="mt-1 text-on-surface-variant">
            Standard and custom-tooled sheet metal parts ready for batch production.
          </p>
        </div>
        <label className="block md:w-80">
          <span className="sr-only">Search components</span>
          <div className="relative">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input
              type="search"
              className="field pl-10"
              placeholder="Search part code or material..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </label>
      </div>

      <div role="tablist" aria-label="Component categories" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "all", name: "All Components" }, ...categories].map((c) => (
          <button
            key={c.slug}
            type="button"
            role="tab"
            aria-selected={filter === c.slug}
            className="chip shrink-0"
            onClick={() => setFilter(c.slug)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p) => (
            <li key={p.id} className="card flex flex-col overflow-hidden transition-colors duration-100 hover:border-brand-navy">
              <Link href={`/products/${p.slug}`} className="block">
                <div className="relative aspect-[4/3] bg-surface-low">
                  <ProductImage product={p} />
                </div>
                <div className="p-4">
                  <span className="mono text-xs text-secondary">
                    {p.partCode} • {p.material}
                  </span>
                  <h3 className="mt-1 text-xl font-semibold text-primary">{p.name}</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">{p.summary}</p>
                </div>
              </Link>
              <div className="mt-auto flex gap-2 border-t border-outline-variant p-3">
                <Link href={`/products/${p.slug}#quote`} className="btn-primary flex-1 !px-3">
                  Request Quote
                </Link>
                <Link href={`/products/${p.slug}`} className="btn-secondary flex-1 !px-3">
                  View Specs
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-lg border border-dashed border-outline-variant p-8 text-center text-on-surface-variant">
          No components match your current filter. Clear filters to view all parts.
        </p>
      )}
    </div>
  );
}
