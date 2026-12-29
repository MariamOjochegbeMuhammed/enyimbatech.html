import { Heart } from "lucide-react";
import { toast } from "sonner";

import { useWishlist } from "@/hooks/use-store";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

export function WishlistButton({ product, className }: { product: Product; className?: string }) {
  const wishlist = useWishlist();
  const saved = wishlist.has(product.id);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={
        saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`
      }
      onClick={() => {
        if (!wishlist.signedIn) {
          toast.info("Sign in to save gadgets to your wishlist");
          return;
        }
        wishlist.toggle(product.id);
      }}
      className={cn(
        "flex size-9 items-center justify-center rounded-full bg-card text-foreground shadow-card transition-colors hover:text-brand",
        saved && "text-brand",
        className,
      )}
    >
      <Heart className={cn("size-4", saved && "fill-current")} />
    </button>
  );
}
