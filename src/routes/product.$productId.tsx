import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";
import { Check, PackageCheck, ShieldCheck, ShoppingBag, Truck, Wallet } from "lucide-react";
import { useState } from "react";

import { useCart } from "@/components/cart-provider";
import { Breadcrumbs, container, SectionHeading } from "@/components/page-header";
import {
  ConditionBadge,
  ProductCard,
  ProductImage,
  productOrderMessage,
  StockNote,
} from "@/components/product-card";
import { QuantityStepper } from "@/components/quantity-stepper";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { WishlistButton } from "@/components/wishlist-button";
import { maxQty } from "@/lib/cart";
import { assurances, catalogQueryOptions } from "@/lib/products";
import { formatNaira, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/product/$productId")({
  loader: async ({ params, context }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQueryOptions);
    const product = catalog.products.find((item) => item.slug === params.productId);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    const product = loaderData?.product;
    if (!product) {
      return {
        meta: [
          { title: "Gadget not found — Enyimba Tech Hub" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${product.name} (${product.condition}) — Enyimba Tech Hub`;
    const description = `${product.details} ${formatNaira(product.price)} at Enyimba Tech Hub, Aba. Same-day delivery in Aba and nationwide waybill.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProductPage,
  notFoundComponent: ProductMissing,
  errorComponent: ProductError,
});

function ProductMissing() {
  return (
    <div className={`${container} flex flex-col items-center py-24 text-center`}>
      <h1 className="text-3xl font-extrabold">We couldn't find that gadget</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        It may have been sold or the link is wrong. Have a look at what's in store now.
      </p>
      <Button asChild variant="highlight" size="xl" className="mt-8">
        <Link to="/shop">Back to the shop</Link>
      </Button>
    </div>
  );
}

function ProductError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className={`${container} flex flex-col items-center py-24 text-center`}>
      <h1 className="text-3xl font-extrabold">This gadget didn't load</h1>
      <Button
        className="mt-8 h-10"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

const promises = [
  {
    icon: Truck,
    title: "Same-day delivery in Aba",
    text: "Order before 3:00 PM — Ariaria, Ogbor Hill, Osisioma, GRA.",
  },
  {
    icon: Wallet,
    title: "Pay on delivery within Aba",
    text: "Inspect your gadget before you make your transfer.",
  },
  {
    icon: PackageCheck,
    title: "Nationwide waybill",
    text: "Securely packaged and shipped fast to any state.",
  },
];

function ProductPage() {
  const loaded = Route.useLoaderData().product;
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  // The loader's copy names the product; the live catalogue keeps its stock current.
  const product = catalog.products.find((item) => item.id === loaded.id) ?? loaded;
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [photo, setPhoto] = useState(0);
  const limit = maxQty(product.stock);
  const soldOut = limit === 0;
  const shown = product.images[photo] ?? product.images[0];
  const related = catalog.products
    .filter((item) => item.id !== product.id)
    .sort(
      (a, b) =>
        Number(b.categorySlug === product.categorySlug) -
        Number(a.categorySlug === product.categorySlug),
    )
    .slice(0, 4);

  return (
    <>
      <div className="bg-navy">
        <div className={`${container} py-4`}>
          <Breadcrumbs current={product.name} shop />
        </div>
      </div>

      <div className={`${container} grid gap-8 py-8 sm:py-12 lg:grid-cols-2 lg:gap-14`}>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative overflow-hidden rounded-3xl border bg-secondary">
            <ProductImage
              product={{ ...product, image: shown?.url ?? null }}
              priority
              className="aspect-square w-full"
            />
            <ConditionBadge condition={product.condition} className="absolute left-4 top-4" />
            <WishlistButton product={product} className="absolute right-4 top-4 size-11" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3" role="group" aria-label="Product photos">
              {product.images.map((image, index) => (
                <button
                  key={image.url}
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === photo}
                  onClick={() => setPhoto(index)}
                  className={cn(
                    "size-20 overflow-hidden rounded-xl border-2 bg-secondary",
                    index === photo ? "border-brand" : "border-transparent",
                  )}
                >
                  <img
                    src={image.url}
                    alt=""
                    width={160}
                    height={160}
                    loading="lazy"
                    className="size-full object-cover mix-blend-multiply"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link
            to="/shop"
            search={{ category: product.categorySlug }}
            className="text-xs font-bold uppercase tracking-[0.18em] text-brand hover:underline"
          >
            {product.categoryName}
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">{product.details}</p>

          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-2 border-y py-5">
            <p className="text-4xl font-extrabold tracking-tight">{formatNaira(product.price)}</p>
            <StockNote stock={product.stock} className="pb-1.5 text-sm" />
          </div>

          <h2 className="mt-6 text-sm font-bold uppercase tracking-wider">Key details</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {[...product.highlights, ...assurances(product.condition)].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-accent text-brand">
                  <Check className="size-3.5" />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <QuantityStepper
              value={Math.min(qty, Math.max(limit, 1))}
              onChange={setQty}
              label={product.name}
              max={Math.max(limit, 1)}
            />
            <Button
              type="button"
              variant="highlight"
              size="xl"
              className="flex-1"
              disabled={soldOut}
              onClick={() => add(product, Math.min(qty, limit))}
            >
              <ShoppingBag />
              {soldOut ? "Sold out" : "Add to cart"}
            </Button>
          </div>
          <Button asChild variant="outline" size="xl" className="mt-3 w-full">
            <a href={whatsappLink(productOrderMessage(product))} target="_blank" rel="noreferrer">
              <WhatsAppIcon className="text-whatsapp" />
              {soldOut ? "Ask about restock on WhatsApp" : "Order now on WhatsApp"}
            </a>
          </Button>

          <ul className="mt-8 divide-y rounded-2xl border bg-card">
            {promises.map((item) => (
              <li key={item.title} className="flex gap-4 p-4">
                <item.icon className="mt-0.5 size-5 shrink-0 text-brand" />
                <div>
                  <h3 className="text-sm font-bold">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">{item.text}</p>
                </div>
              </li>
            ))}
            <li className="flex gap-4 p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand" />
              <div>
                <h3 className="text-sm font-bold">Swap & Upgrade</h3>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  Bring your old working phone or laptop and pay the balance.
                </p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <section className="border-t bg-secondary">
        <div className={`${container} py-14 md:py-20`}>
          <SectionHeading eyebrow="Keep browsing" title="You may also like" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
