import Image from "next/image";
import type { Product } from "@/lib/types";

// Stand-in photos shown until a real product image is uploaded from the admin portal.
const PLACEHOLDERS: Record<string, string> = {
  "pressing-rings": "/placeholders/pressing-rings.jpg",
  "mounting-brackets": "/placeholders/mounting-brackets.jpg",
  "enclosure-plates": "/placeholders/enclosure-plates.jpg",
  "shims-washers": "/placeholders/shims-washers.jpg",
};

export function ProductImage({ product, priority = false }: { product: Product; priority?: boolean }) {
  return (
    <Image
      src={product.imageUrl ?? PLACEHOLDERS[product.categorySlug] ?? "/placeholders/hero.jpg"}
      alt={`${product.name} ${product.partCode}`}
      fill
      sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 100vw"
      className="object-cover"
      priority={priority}
    />
  );
}