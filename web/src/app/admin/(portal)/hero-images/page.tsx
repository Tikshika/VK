import Image from "next/image";
import { HeroSlideForm } from "@/components/hero-slide-form";
import { Icon } from "@/components/ui";
import { removeHeroSlide } from "@/app/actions/actions";
import { listHeroSlides } from "@/lib/hero-slides";

export const metadata = { title: "Hero Images" };
export const dynamic = "force-dynamic";

export default async function HeroImagesPage() {
  const slides = await listHeroSlides();
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section className="lg:col-span-2">
        <div className="mb-4">
          <h1 className="font-display text-2xl font-semibold text-primary lg:text-[32px] lg:leading-[38px]">Hero Images</h1>
          <p className="text-on-surface-variant">Upload top-product photos for the auto-sliding banner on the home page.</p>
        </div>
        <HeroSlideForm />
      </section>
      <aside>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-primary">Current Slides</h2>
          <span className="mono rounded-sm bg-surface-container px-2 py-0.5 text-xs">{slides.length}</span>
        </div>
        <ul className="space-y-3">
          {slides.map((s) => (
            <li key={s.id} className="card flex items-center gap-3 p-2">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-sm bg-surface-low">
                <Image src={s.imageUrl} alt={s.title} fill sizes="80px" className="object-cover" unoptimized={s.imageUrl.startsWith("data:")} />
              </div>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-primary">{s.title}</span>
              <form action={removeHeroSlide}>
                <input type="hidden" name="id" value={s.id} />
                <button type="submit" className="btn-secondary !min-h-9 !px-2" aria-label={`Remove ${s.title}`}>
                  <Icon name="delete" />
                </button>
              </form>
            </li>
          ))}
          {slides.length === 0 && <li className="text-sm text-on-surface-variant">No slides yet. Upload the first one.</li>}
        </ul>
      </aside>
    </div>
  );
}
