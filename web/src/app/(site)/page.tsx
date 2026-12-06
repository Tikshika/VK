import Link from "next/link";
import { CatalogBrowser } from "@/components/catalog-browser";
import { HeroSlider } from "@/components/hero-slider";
import { Icon } from "@/components/ui";
import { listCategories, listProducts } from "@/lib/catalog";
import { listHeroSlides } from "@/lib/hero-slides";

export const dynamic = "force-dynamic";

const FALLBACK_SLIDES = [{ id: "fallback", title: "Precision pressed steel components by VK Industries", imageUrl: "/placeholders/hero.jpg" }];

const STRENGTHS = [
  { icon: "verified_user", title: "ISO 9001:2015 Quality", text: "100% dimensional inspection and batch traceability on every shipment." },
  { icon: "precision_manufacturing", title: "0.5T–250T Press Capacity", text: "Mechanical & hydraulic presses for CRCA, SS304, GI, and brass sheet." },
  { icon: "architecture", title: "Custom Tooling & Die", text: "In-house progressive die maintenance and rapid sample prototyping." },
];

export default async function HomePage() {
  const [products, categories, slides] = await Promise.all([listProducts(), listCategories(), listHeroSlides()]);

  return (
    <>
      <section className="border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-sm border border-outline-variant bg-secondary-container/40 px-2.5 py-1 text-xs font-semibold text-secondary">
              <Icon name="verified" className="!text-base" />
              ISO 9001:2015 Certified Manufacturer
            </span>
            <h1 className="mt-4 font-display text-[32px] font-bold leading-[38px] tracking-tight text-primary lg:text-5xl lg:leading-[54px]">
              Precision Sheet Metal &amp; Pressing Components
            </h1>
            <p className="mt-4 max-w-xl text-on-surface-variant">
              High-tolerance deep-drawn rings, stamped structural brackets, and custom pressings manufactured in
              Chengalpattu for automotive and industrial OEM supply chains.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="#products" className="btn-primary">Browse Components</Link>
              <Link href="/about#contact" className="btn-secondary">Contact Sales</Link>
            </div>
          </div>
          <HeroSlider slides={slides.length ? slides : FALLBACK_SLIDES} />
        </div>
      </section>

      <section id="products" className="scroll-mt-20 py-10 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <CatalogBrowser products={products} categories={categories} />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {STRENGTHS.map((s) => (
              <div key={s.title} className="card flex gap-4 p-5">
                <Icon name={s.icon} className="!text-3xl text-brand-navy" />
                <div>
                  <h3 className="text-lg font-semibold text-primary">{s.title}</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
