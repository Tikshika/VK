"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui";
import type { HeroSlide } from "@/lib/types";

const INTERVAL_MS = 5000;

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const current = count ? index % count : 0;

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setIndex((i) => i + 1), INTERVAL_MS);
    return () => clearInterval(t);
  }, [paused, count]);

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden rounded-xl border border-outline-variant bg-surface-low"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <Image
          key={s.id}
          src={s.imageUrl}
          alt={s.title}
          fill
          sizes="(min-width:1024px) 50vw, 100vw"
          className={`object-cover transition-opacity duration-700 ${i === current ? "opacity-100" : "opacity-0"}`}
          priority={i === 0}
          aria-hidden={i !== current}
          unoptimized={s.imageUrl.startsWith("data:")}
        />
      ))}

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => setIndex(current - 1 + count)}
            className="absolute left-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-primary/70 text-on-primary hover:bg-primary"
          >
            <Icon name="chevron_left" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setIndex(current + 1)}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-primary/70 text-on-primary hover:bg-primary"
          >
            <Icon name="chevron_right" />
          </button>
          <div className="absolute inset-x-0 bottom-11 flex justify-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Show slide ${i + 1}`}
                aria-current={i === current}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${i === current ? "w-6 bg-on-primary" : "w-2 bg-on-primary/50"}`}
              />
            ))}
          </div>
        </>
      )}

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-primary/90 px-4 py-2 text-on-primary">
        <span className="mono text-xs">GSTIN: 33AXNPP6256F1Z7</span>
        <span className="text-xs">Chengalpattu, TN</span>
      </div>
    </div>
  );
}
