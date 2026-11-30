import Image from "next/image";

import { CategoryGlyph } from "@/components/category-glyph";
import { categoryMeta } from "@/lib/catalog";
import type { Product } from "@/lib/types";

/**
 * Product artwork: the photo an admin uploaded, or a branded gradient tile with
 * the category glyph when there is no photo yet.
 */
export function ProductImage({
  product,
  className = "",
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
}: {
  product: Pick<Product, "name" | "category" | "image_url">;
  className?: string;
  sizes?: string;
}) {
  const meta = categoryMeta(product.category);

  if (product.image_url) {
    return (
      <div className={`relative overflow-hidden bg-brand-soft ${className}`}>
        <Image
          src={product.image_url}
          alt={product.name}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={product.name}
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${meta.gradient} ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(120% 90% at 15% 0%, rgba(255,255,255,0.55), transparent 55%), repeating-linear-gradient(135deg, rgba(255,255,255,0.14) 0 2px, transparent 2px 12px)",
        }}
      />
      <CategoryGlyph
        category={product.category}
        className="relative h-20 w-20 text-white/90 drop-shadow-sm sm:h-24 sm:w-24"
      />
    </div>
  );
}
