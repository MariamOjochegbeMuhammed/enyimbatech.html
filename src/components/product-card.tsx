import { Link } from "@tanstack/react-router";
import { ImageOff, ShoppingBag } from "lucide-react";

import { useCart } from "@/components/cart-provider";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { WishlistButton } from "@/components/wishlist-button";
import { LOW_STOCK, type Product } from "@/lib/products";
import { formatNaira, whatsappLink } from "@/lib/site";
import { cn } from "@/lib/utils";

export function ConditionBadge({
  condition,
  className,
}: {
  condition: Product["condition"];
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[0.6875rem] font-bold uppercase tracking-wide",
        condition === "Brand New"
          ? "bg-brand text-brand-foreground"
          : "bg-navy text-navy-foreground",
        className,
      )}
    >
      {condition}
    </span>
  );
}

/** A product photo that blends into its tile, or a quiet stand-in when none was uploaded. */
export function ProductImage({
  product,
  className,
  priority = false,
  size = 1024,
}: {
  product: Pick<Product, "image" | "name" | "condition">;
  className?: string;
  priority?: boolean;
  size?: number;
}) {
  if (!product.image) {
    return (
      <span
        role="img"
        aria-label={`${product.name} (no photo yet)`}
        className={cn("flex items-center justify-center text-muted-foreground", className)}
      >
        <ImageOff className="size-8" />
      </span>
    );
  }
  return (
    <img
      src={product.image}
      alt={`${product.name}, ${product.condition}`}
      width={size}
      height={size}
      {...(priority ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
      className={cn("object-cover mix-blend-multiply", className)}
    />
  );
}

export function StockNote({ stock, className }: { stock: number; className?: string }) {
  if (stock <= 0) {
    return <p className={cn("text-xs font-bold text-destructive", className)}>Out of stock</p>;
  }
  if (stock <= LOW_STOCK) {
    return (
      <p className={cn("text-xs font-bold text-highlight-foreground", className)}>
        <span className="rounded bg-highlight/25 px-1.5 py-0.5">Only {stock} left</span>
      </p>
    );
  }
  return <p className={cn("text-xs font-semibold text-whatsapp", className)}>In stock</p>;
}

export function productOrderMessage(product: Product) {
  return `Hello Enyimba Tech Hub, I'm interested in the ${product.name} (${product.condition}) at ${formatNaira(product.price)}. Is it available?`;
}

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const soldOut = product.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition-shadow duration-300 hover:shadow-lift">
      <div className="relative">
        <Link
          to="/product/$productId"
          params={{ productId: product.slug }}
          className="block aspect-square overflow-hidden bg-secondary"
          aria-label={`View ${product.name}`}
        >
          <ProductImage
            product={product}
            className={cn(
              "size-full transition-transform duration-500 group-hover:scale-105",
              soldOut && "opacity-50",
            )}
          />
        </Link>
        <ConditionBadge
          condition={product.condition}
          className="pointer-events-none absolute left-3 top-3"
        />
        <WishlistButton product={product} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
          {product.categoryName}
        </p>
        <h3 className="mt-1.5 text-sm font-bold leading-snug sm:text-base">
          <Link
            to="/product/$productId"
            params={{ productId: product.slug }}
            className="transition-colors hover:text-brand"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {product.details}
        </p>
        <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <p className="text-lg font-extrabold tracking-tight sm:text-xl">
            {formatNaira(product.price)}
          </p>
          <StockNote stock={product.stock} />
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            type="button"
            className="h-10 min-w-0 flex-1 px-3"
            aria-label={soldOut ? `${product.name} is out of stock` : `Add ${product.name} to cart`}
            disabled={soldOut}
            onClick={() => add(product)}
          >
            <ShoppingBag />
            <span className="truncate">{soldOut ? "Sold out" : "Add to cart"}</span>
          </Button>
          <Button asChild variant="outline" size="icon" className="size-10 shrink-0 text-whatsapp">
            <a
              href={whatsappLink(productOrderMessage(product))}
              target="_blank"
              rel="noreferrer"
              aria-label={`Order ${product.name} on WhatsApp`}
            >
              <WhatsAppIcon />
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}
