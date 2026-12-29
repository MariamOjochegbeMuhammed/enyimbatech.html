import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { lovable } from "@/integrations/lovable-client";
import { supabase } from "@/integrations/supabase/client";
import { syncAccount } from "@/lib/account.functions";

/** The signed-in customer's id, or null while signed out or still checking. */
export function useUserId() {
  const { data: session } = lovable.auth.useSession();
  return session?.user.id ?? null;
}

/** The customer's account record, profile and whether they are an admin. */
export function useAccount() {
  const userId = useUserId();
  const sync = useServerFn(syncAccount);
  return useQuery({
    queryKey: ["account", userId],
    queryFn: () => sync(),
    enabled: !!userId,
    staleTime: 60_000,
  });
}

export function useWishlist() {
  const userId = useUserId();
  const queryClient = useQueryClient();
  const key = ["wishlist", userId];

  const query = useQuery({
    queryKey: key,
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase.from("wishlist_items").select("product_id");
      if (error) throw error;
      return data.map((row) => row.product_id);
    },
  });

  const toggle = useMutation({
    mutationFn: async ({ productId, saved }: { productId: string; saved: boolean }) => {
      if (!userId) throw new Error("Sign in to save gadgets to your wishlist");
      const { error } = saved
        ? await supabase
            .from("wishlist_items")
            .delete()
            .eq("user_id", userId)
            .eq("product_id", productId)
        : await supabase
            .from("wishlist_items")
            .upsert(
              { user_id: userId, product_id: productId },
              { onConflict: "user_id,product_id", ignoreDuplicates: true },
            );
      if (error) throw error;
    },
    onMutate: async ({ productId, saved }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<string[]>(key);
      queryClient.setQueryData<string[]>(key, (ids = []) =>
        saved ? ids.filter((id) => id !== productId) : [...ids, productId],
      );
      return { previous };
    },
    onError: (error, _input, context) => {
      queryClient.setQueryData(key, context?.previous);
      toast.error(error instanceof Error ? error.message : "We couldn't update your wishlist");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });

  const ids = query.data ?? [];
  return {
    signedIn: !!userId,
    ids,
    isLoading: query.isLoading,
    error: query.error,
    has: (productId: string) => ids.includes(productId),
    toggle: (productId: string) => toggle.mutate({ productId, saved: ids.includes(productId) }),
  };
}
