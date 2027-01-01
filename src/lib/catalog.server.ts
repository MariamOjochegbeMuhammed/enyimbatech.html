import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { Catalog } from "@/lib/products";

/** Signed-out reads of the public catalogue; row-level rules only expose visible products. */
function publicClient() {
  // The public address and key are also built in, so hosts that set no server variables still read the catalogue.
  const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
  const key =
    process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The store database is not configured");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export async function fetchCatalog(): Promise<Catalog> {
  const db = publicClient();
  const [categories, products] = await Promise.all([
    db.from("categories").select("id, slug, name, blurb").order("sort_order"),
    db
      .from("products")
      .select(
        "id, slug, name, condition, details, highlights, price, stock_quantity, is_featured, category_id, product_images(url, alt, sort_order)",
      )
      .eq("is_active", true)
      .order("created_at")
      .order("id"),
  ]);
  if (categories.error || products.error) {
    console.error("Catalogue read failed", categories.error ?? products.error);
    throw new Error("We couldn't load the shop just now");
  }

  const byId = new Map(categories.data.map((category) => [category.id, category]));
  return {
    categories: categories.data,
    products: products.data.flatMap((row) => {
      const category = byId.get(row.category_id);
      if (!category) return [];
      const images = [...row.product_images]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((image) => ({ url: image.url, alt: image.alt }));
      return [
        {
          id: row.id,
          slug: row.slug,
          name: row.name,
          condition: row.condition,
          details: row.details,
          highlights: row.highlights,
          price: row.price,
          stock: row.stock_quantity,
          featured: row.is_featured,
          categorySlug: category.slug,
          categoryName: category.name,
          image: images[0]?.url ?? null,
          images,
        },
      ];
    }),
  };
}
