import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import {
  cartCount,
  cartTotal,
  maxQty,
  parseLines,
  resolveCart,
  setLineQty,
  type CartItem,
  type CartLine,
} from "@/lib/cart";
import { catalogQueryOptions, type Product } from "@/lib/products";

const STORAGE_KEY = "enyimba-cart";

type CartContextValue = {
  /** False until the cart has been read: from this browser, or from the account when signed in. */
  ready: boolean;
  items: CartItem<Product>[];
  count: number;
  total: number;
  /** Adds to what is already in the cart, up to what is in stock. */
  add: (product: Product, qty?: number) => void;
  setQty: (product: Product, qty: number) => void;
  clear: () => void;
  /** Reloads the cart and stock after an order changes them. */
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

async function saveLine(userId: string, productId: string, qty: number) {
  const { error } =
    qty <= 0
      ? await supabase.from("cart_items").delete().eq("user_id", userId).eq("product_id", productId)
      : await supabase
          .from("cart_items")
          .upsert(
            { user_id: userId, product_id: productId, quantity: qty },
            { onConflict: "user_id,product_id" },
          );
  if (error) throw error;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: session, isPending: sessionPending } = lovable.auth.useSession();
  const userId = session?.user.id ?? null;
  const cartKey = useMemo(() => ["cart", userId], [userId]);

  const catalog = useQuery(catalogQueryOptions);
  const products = catalog.data?.products;

  // Signed-out visitors keep their cart in this browser.
  const [guestLines, setGuestLines] = useState<CartLine[]>([]);
  const [guestReady, setGuestReady] = useState(false);
  useEffect(() => {
    setGuestLines(parseLines(window.localStorage.getItem(STORAGE_KEY)));
    setGuestReady(true);
  }, []);
  useEffect(() => {
    if (guestReady) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(guestLines));
  }, [guestLines, guestReady]);

  // Signed-in customers keep it in their account.
  const saved = useQuery({
    queryKey: cartKey,
    enabled: !!userId,
    queryFn: async (): Promise<CartLine[]> => {
      const { data, error } = await supabase
        .from("cart_items")
        .select("product_id, quantity")
        .order("created_at");
      if (error) throw error;
      return data.map((row) => ({ id: row.product_id, qty: row.quantity }));
    },
  });

  const lines = userId ? (saved.data ?? []) : guestLines;

  const writeLine = useCallback(
    (product: Product, qty: number) => {
      const next = Math.min(qty, maxQty(product.stock));
      if (!userId) {
        setGuestLines((prev) => setLineQty(prev, product.id, next));
        return;
      }
      const previous = queryClient.getQueryData<CartLine[]>(cartKey);
      queryClient.setQueryData<CartLine[]>(cartKey, (current = []) =>
        setLineQty(current, product.id, next),
      );
      saveLine(userId, product.id, next)
        .catch(() => {
          queryClient.setQueryData(cartKey, previous);
          toast.error("We couldn't update your cart. Please try again.");
        })
        .finally(() => queryClient.invalidateQueries({ queryKey: cartKey }));
    },
    [userId, queryClient, cartKey],
  );

  const linesRef = useRef(lines);
  linesRef.current = lines;

  const add = useCallback(
    (product: Product, qty = 1) => {
      const current = linesRef.current.find((line) => line.id === product.id)?.qty ?? 0;
      const limit = maxQty(product.stock);
      if (current >= limit) {
        toast.error(
          limit === 0
            ? `${product.name} is out of stock`
            : `Only ${limit} of ${product.name} available`,
        );
        return;
      }
      writeLine(product, current + qty);
      toast.success(`${product.name} added to your cart`);
    },
    [writeLine],
  );

  const clear = useCallback(() => {
    if (!userId) {
      setGuestLines([]);
      return;
    }
    const previous = queryClient.getQueryData<CartLine[]>(cartKey);
    queryClient.setQueryData<CartLine[]>(cartKey, []);
    supabase
      .from("cart_items")
      .delete()
      .eq("user_id", userId)
      .then(({ error }) => {
        if (error) {
          queryClient.setQueryData(cartKey, previous);
          toast.error("We couldn't empty your cart. Please try again.");
        }
      });
  }, [userId, queryClient, cartKey]);

  const refresh = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["cart"] }),
      queryClient.invalidateQueries({ queryKey: catalogQueryOptions.queryKey }),
    ]);
  }, [queryClient]);

  // What a visitor added before signing in moves into their account once.
  const merging = useRef(false);
  useEffect(() => {
    if (!userId || !guestReady || !saved.isSuccess || !products || merging.current) return;
    if (guestLines.length === 0) return;
    merging.current = true;
    const existing = saved.data;
    const moves = resolveCart(guestLines, products).map((item) => {
      const have = existing.find((line) => line.id === item.product.id)?.qty ?? 0;
      return saveLine(
        userId,
        item.product.id,
        Math.min(have + item.qty, maxQty(item.product.stock)),
      );
    });
    Promise.allSettled(moves)
      .then(() => {
        setGuestLines([]);
        return queryClient.invalidateQueries({ queryKey: cartKey });
      })
      .finally(() => {
        merging.current = false;
      });
  }, [userId, guestReady, saved.isSuccess, saved.data, products, guestLines, queryClient, cartKey]);

  const value = useMemo<CartContextValue>(() => {
    const items = resolveCart(lines, products ?? []);
    return {
      ready:
        guestReady &&
        !sessionPending &&
        !!products &&
        (!userId || saved.isSuccess || saved.isError),
      items,
      count: cartCount(items.map((item) => ({ id: item.product.id, qty: item.qty }))),
      total: cartTotal(items),
      add,
      setQty: writeLine,
      clear,
      refresh,
    };
  }, [
    lines,
    products,
    guestReady,
    sessionPending,
    userId,
    saved.isSuccess,
    saved.isError,
    add,
    writeLine,
    clear,
    refresh,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
