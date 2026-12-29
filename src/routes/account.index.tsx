import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { container, PageHeader } from "@/components/page-header";
import { RequireSession } from "@/components/require-session";
import { Button } from "@/components/ui/button";
import { useAccount, useUserId } from "@/hooks/use-store";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, orderStatusLabel } from "@/lib/orders";
import { formatNaira } from "@/lib/site";

const title = "Your Account — Enyimba Tech Hub";
const description = "Your Enyimba Tech Hub account and orders.";

export const Route = createFileRoute("/account/")({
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
  component: AccountPage,
});

function AccountPage() {
  return (
    <>
      <PageHeader crumb="Account" title="Your account" description="Your details and orders." />
      <RequireSession reason="Sign in to see your account and orders.">
        <Account />
      </RequireSession>
    </>
  );
}

function Account() {
  const userId = useUserId();
  const account = useAccount();
  const orders = useQuery({
    queryKey: ["orders", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id, order_number, status, total, created_at")
        .eq("user_id", userId ?? "")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  return (
    <div
      className={`${container} grid gap-6 py-8 sm:py-12 lg:grid-cols-[20rem_1fr] lg:items-start`}
    >
      <section className="rounded-2xl border bg-card p-6 shadow-card">
        <h2 className="text-lg font-extrabold">Your details</h2>
        {account.isError ? (
          <p role="alert" className="mt-3 text-sm font-medium text-destructive">
            We couldn't load your details. Please refresh the page.
          </p>
        ) : (
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Name</dt>
              <dd className="font-semibold">{account.data?.fullName || "Not added yet"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Phone</dt>
              <dd className="font-semibold">{account.data?.phone || "Not added yet"}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email</dt>
              <dd className="break-all font-semibold">{account.data?.email ?? "—"}</dd>
            </div>
          </dl>
        )}
      </section>

      <section className="rounded-2xl border bg-card shadow-card">
        <h2 className="border-b px-6 py-4 text-lg font-extrabold">Your orders</h2>
        {orders.isError ? (
          <p role="alert" className="p-6 text-sm font-medium text-destructive">
            We couldn't load your orders. Please refresh the page.
          </p>
        ) : orders.isPending ? (
          <p role="status" className="p-6 text-sm text-muted-foreground">
            Loading your orders…
          </p>
        ) : orders.data.length === 0 ? (
          <div className="p-6">
            <p className="text-sm text-muted-foreground">You haven't placed an order yet.</p>
            <Button asChild variant="highlight" size="xl" className="mt-5">
              <Link to="/shop">Shop Gadgets</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {orders.data.map((order) => (
              <li key={order.id}>
                <Link
                  to="/account/orders/$orderId"
                  params={{ orderId: order.id }}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-6 py-4 transition-colors hover:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block font-bold">{order.order_number}</span>
                    <span className="block text-sm text-muted-foreground">
                      {formatDate(order.created_at)} · {orderStatusLabel[order.status]}
                    </span>
                  </span>
                  <span className="font-extrabold tabular-nums">{formatNaira(order.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
