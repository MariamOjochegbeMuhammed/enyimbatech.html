import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";

import { container, PageHeader } from "@/components/page-header";
import { ProductCard } from "@/components/product-card";
import { RequireSession } from "@/components/require-session";
import { Button } from "@/components/ui/button";
import { useWishlist } from "@/hooks/use-store";
import { catalogQueryOptions } from "@/lib/products";

const title = "Your Wishlist — Enyimba Tech Hub";
const description = "The gadgets you've saved at Enyimba Tech Hub, ready when you are.";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: WishlistPage,
});

function WishlistPage() {
  return (
    <>
      <PageHeader
        crumb="Wishlist"
        title="Your wishlist"
        description="Gadgets you've saved for later. Tap the heart on any product to add or remove it."
      />
      <RequireSession reason="Sign in to see the gadgets you've saved.">
        <Saved />
      </RequireSession>
    </>
  );
}

function Saved() {
  const wishlist = useWishlist();
  const catalog = useQuery(catalogQueryOptions);
  const saved = (catalog.data?.products ?? []).filter((product) => wishlist.has(product.id));

  return (
    <div className={`${container} py-8 sm:py-12`}>
      {wishlist.error || catalog.error ? (
        <p role="alert" className="py-16 text-center text-sm font-medium text-destructive">
          We couldn't load your wishlist. Please refresh the page.
        </p>
      ) : wishlist.isLoading || catalog.isLoading ? (
        <p role="status" className="py-16 text-center text-sm text-muted-foreground">
          Loading your wishlist…
        </p>
      ) : saved.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-20 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
            <Heart className="size-7 text-muted-foreground" />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold">Nothing saved yet</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            Tap the heart on a gadget you like and it will be kept here for you.
          </p>
          <Button asChild variant="highlight" size="xl" className="mt-7">
            <Link to="/shop">Shop Gadgets</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
