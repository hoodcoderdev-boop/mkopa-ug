import type { MetadataRoute } from "next";

import { CATEGORIES, SUBCATEGORIES } from "@/lib/catalog";
import { listProducts } from "@/lib/data";
import { SITE } from "@/lib/site";

// Catalogue changes at most a few times a day; cache the sitemap for crawlers.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await listProducts().catch(() => []);

  const categories: MetadataRoute.Sitemap = CATEGORIES.flatMap((category) => [
    {
      url: `${SITE.url}/products?category=${category.value}`,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...(SUBCATEGORIES[category.value] ?? []).map((sub) => ({
      url: `${SITE.url}/products?category=${category.value}&sub=${encodeURIComponent(sub)}`,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ]);

  return [
    { url: SITE.url, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/products`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/delivery`, changeFrequency: "monthly", priority: 0.6 },
    ...categories,
    ...products.map((product) => ({
      url: `${SITE.url}/products/${product.slug}`,
      lastModified: new Date(product.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
