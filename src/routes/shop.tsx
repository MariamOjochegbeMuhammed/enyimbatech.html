import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SearchX } from "lucide-react";

import { container, PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { catalogQueryOptions } from "@/lib/products";
import { cn } from "@/lib/utils";

const title = "Shop Gadgets — Enyimba Tech Hub";
const description =
  "Browse brand-new and UK-used smartphones, laptops, and original accessories with clear prices in naira. Order on WhatsApp for delivery in Aba and nationwide.";

type ShopSearch = { category?: string; condition?: string; sort?: string };

const conditions = [
  { id: "new", label: "Brand New", value: "Brand New" },
  { id: "uk-used", label: "UK-Used", value: "UK-Used" },
] as const;

const sorts = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
] as const;

export const Route = createFileRoute("/shop")({
  validateSearch: (search: Record<string, unknown>): ShopSearch => {
    const result: ShopSearch = {};
    for (const key of ["category", "condition", "sort"] as const) {
      const value = search[key];
      if (typeof value === "string" && value) result[key] = value;
    }
    return result;
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  component: Shop,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

/** Drops empty values so the address stays short. */
function clean(next: {
  category?: string | undefined;
  condition?: string | undefined;
  sort?: string | undefined;
}) {
  const result: ShopSearch = {};
  if (next.category) result.category = next.category;
  if (next.condition) result.condition = next.condition;
  if (next.sort && next.sort !== "featured") result.sort = next.sort;
  return result;
}

const chip =
  "inline-flex h-10 shrink-0 items-center rounded-full border bg-card px-4 text-sm font-semibold transition-colors hover:border-brand";
const chipActive = "border-navy bg-navy text-navy-foreground hover:border-navy";

function Shop() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const { categories, products } = catalog;

  const category = categories.find((item) => item.slug === search.category);
  const condition = conditions.find((item) => item.id === search.condition);
  const sort = sorts.find((item) => item.id === search.sort) ?? sorts[0];
  const current = { category: category?.slug, condition: condition?.id, sort: sort.id };

  const matches = products
    .filter((product) => !category || product.categorySlug === category.slug)
    .filter((product) => !condition || product.condition === condition.value);
  if (sort.id !== "featured") {
    matches.sort((a, b) => (sort.id === "price-asc" ? a.price - b.price : b.price - a.price));
  }

  // Featured order keeps the shelves grouped; a price sort shows one mixed list.
  const groups =
    sort.id === "featured"
      ? categories
          .map((item) => ({
            id: item.slug,
            label: item.name,
            blurb: item.blurb,
            items: matches.filter((product) => product.categorySlug === item.slug),
          }))
          .filter((group) => group.items.length > 0)
      : [{ id: "all", label: category?.name ?? "All gadgets", blurb: sort.label, items: matches }];

  return (
    <>
      <PageHeader
        crumb="Shop"
        title="Gadgets you can trust"
        description="Every device is tested and verified before it hits our shelves. Add to your cart and send the order on WhatsApp — pay on delivery within Aba."
      />

      <div className={`${container} py-8 sm:py-12`}>
        <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
          <div
            className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0"
            role="group"
            aria-label="Filter by category"
          >
            <Link
              to="/shop"
              search={clean({ ...current, category: undefined })}
              className={cn(chip, !category && chipActive)}
            >
              All
            </Link>
            {categories.map((item) => (
              <Link
                key={item.id}
                to="/shop"
                search={clean({ ...current, category: item.slug })}
                className={cn(chip, category?.slug === item.slug && chipActive)}
              >
                {item.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-2" role="group" aria-label="Filter by condition">
              {conditions.map((item) => {
                const active = condition?.id === item.id;
                return (
                  <Link
                    key={item.id}
                    to="/shop"
                    search={clean({ ...current, condition: active ? undefined : item.id })}
                    aria-pressed={active}
                    className={cn(chip, active && chipActive)}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <Select
              value={sort.id}
              onValueChange={(value) =>
                navigate({ to: "/shop", search: clean({ ...current, sort: value }) })
              }
            >
              <SelectTrigger
                className="h-10 w-48 rounded-full bg-card font-semibold"
                aria-label="Sort products"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sorts.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
          Showing <span className="font-bold text-foreground">{matches.length}</span>{" "}
          {matches.length === 1 ? "gadget" : "gadgets"}
        </p>

        {matches.length === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
            <SearchX className="size-10 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-extrabold">Nothing matches those filters</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Try another category or condition, or see everything we have in store.
            </p>
            <Button asChild className="mt-6 h-10">
              <Link to="/shop" search={{}}>
                Show all gadgets
              </Link>
            </Button>
          </div>
        ) : (
          groups.map((group) => (
            <section key={group.id} className="mt-8 first-of-type:mt-6">
              <div className="flex items-baseline justify-between gap-4 border-b pb-3">
                <h2 className="text-xl font-extrabold sm:text-2xl">{group.label}</h2>
                <span className="text-sm text-muted-foreground">{group.blurb}</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
                {group.items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
}
