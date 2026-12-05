import Image from "next/image";
import type { Product } from "@/lib/types";

function Art({ category }: { category: string }) {
  const steel = "url(#steel)";
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="Component illustration">
      <defs>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e7e8e9" />
          <stop offset="0.5" stopColor="#9aa4a8" />
          <stop offset="1" stopColor="#d9dadb" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="#f3f4f5" />
      {category === "pressing-rings" && (
        <g>
          <circle cx="200" cy="150" r="100" fill={steel} stroke="#70787c" strokeWidth="2" />
          <circle cx="200" cy="150" r="62" fill="#f3f4f5" stroke="#70787c" strokeWidth="2" />
          <circle cx="200" cy="150" r="80" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
        </g>
      )}
      {category === "mounting-brackets" && (
        <g stroke="#70787c" strokeWidth="2">
          <path d="M110 70h60v120h120v50H110z" fill={steel} />
          <rect x="128" y="90" width="24" height="60" rx="12" fill="#f3f4f5" />
          <rect x="190" y="204" width="80" height="22" rx="11" fill="#f3f4f5" />
        </g>
      )}
      {category === "enclosure-plates" && (
        <g stroke="#70787c" strokeWidth="2">
          <rect x="90" y="60" width="220" height="180" rx="6" fill={steel} />
          {[[115, 85], [285, 85], [115, 215], [285, 215]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="9" fill="#f3f4f5" />
          ))}
          <rect x="160" y="125" width="80" height="50" rx="4" fill="#f3f4f5" />
        </g>
      )}
      {category !== "pressing-rings" && category !== "mounting-brackets" && category !== "enclosure-plates" && (
        <g stroke="#70787c" strokeWidth="2">
          <circle cx="200" cy="150" r="90" fill={steel} />
          <circle cx="200" cy="150" r="30" fill="#f3f4f5" />
          <circle cx="200" cy="150" r="60" fill="none" strokeDasharray="6 8" />
        </g>
      )}
    </svg>
  );
}

export function ProductImage({ product, priority = false }: { product: Product; priority?: boolean }) {
  if (!product.imageUrl) return <Art category={product.categorySlug} />;
  return (
    <Image
      src={product.imageUrl}
      alt={`${product.name} ${product.partCode}`}
      fill
      sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 100vw"
      className="object-cover"
      priority={priority}
    />
  );
}
