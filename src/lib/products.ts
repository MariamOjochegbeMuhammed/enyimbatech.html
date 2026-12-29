import { queryOptions } from "@tanstack/react-query";

import { getCatalog } from "@/lib/catalog.functions";

export type Category = { id: string; slug: string; name: string; blurb: string };

export type Product = {
  id: string;
  slug: string;
  name: string;
  condition: "Brand New" | "UK-Used";
  details: string;
  highlights: string[];
  price: number;
  stock: number;
  featured: boolean;
  categorySlug: string;
  categoryName: string;
  image: string | null;
  images: { url: string; alt: string }[];
};

export type Catalog = { categories: Category[]; products: Product[] };

/** The live catalogue from the store database: visible products with their stock. */
export const catalogQueryOptions = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 30_000,
});

export const LOW_STOCK = 3;

/** What the store promises for a device in this condition. */
export function assurances(condition: Product["condition"]) {
  return condition === "UK-Used"
    ? ["Passed our 20-point hardware check", "90-day hardware warranty"]
    : ["Brand new and sealed", "Full manufacturer warranty"];
}
