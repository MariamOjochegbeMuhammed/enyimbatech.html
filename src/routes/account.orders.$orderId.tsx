import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { useCart } from "@/components/cart-provider";
import { container, PageHeader } from "@/components/page-header";
import { RequireSession } from "@/components/require-session";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useUserId } from "@/hooks/use-store";
import { supabase } from "@/integrations/supabase/client";
import { deliveryOptions } from "@/lib/cart";
import {
  errorMessage,
  formatDate,
  orderStatusLabel,
  paymentMethodLabel,
  paymentStatusLabel,
} from "@/lib/orders";
import { formatNaira, whatsappLink } from "@/lib/site";

export const Route = createFileRoute("/account/orders/$orderId")({
  head: () => ({
    meta: [
      { title: "Your Order — Enyimba Tech Hub" },
      { name: "description", content: "The details and status of your Enyimba Tech Hub order." },
      { property: "og:title", content: "Your Order — Enyimba Tech Hub" },
      { property: "og:description", content: "The details and status of your order." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  return (
    <>
      <PageHeader crumb="Order" title="Your order" />
      <RequireSession reason="Sign in to see this order.">
        <Order />
      </RequireSession>
    </>
  );
}

function Order() {
  const { orderId } = Route.useParams();
  const userId = useUserId();
  const queryClient = useQueryClient();
  const { refresh } = useCart();
  const valid = /^[0-9a-f-]{36}$/i.test(orderId);

  const order = useQuery({
    queryKey: ["orders", userId, orderId],
    enabled: !!userId && valid,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          "id, order_number, status, total, delivery_method, recipient_name, phone, delivery_address, note, created_at, order_items(id, product_name, product_condition, quantity, line_total), payments(method, status)",
        )
        .eq("id", orderId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const cancel = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.rpc("set_order_status", {
        _order_id: orderId,
        _status: "cancelled",
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["orders"] }), refresh()]);
    },
  });

  if (!valid || (order.isSuccess && !order.data)) {
    return (
      <div className={`${container} py-16 text-center`}>
        <h2 className="text-2xl font-extrabold">We couldn't find that order</h2>
        <Button asChild className="mt-6 h-10">
          <Link to="/account">Back to your account</Link>
        </Button>
      </div>
    );
  }
  if (order.isError) {
    return (
      <p
        role="alert"
        className={`${container} py-16 text-center text-sm font-medium text-destructive`}
      >
        We couldn't load this order. Please refresh the page.
      </p>
    );
  }
  if (!order.data) {
    return (
      <p role="status" className={`${container} py-16 text-center text-sm text-muted-foreground`}>
        Loading your order…
      </p>
    );
  }

  const data = order.data;
  const payment = data.payments;
  const delivery = deliveryOptions.find((option) => option.id === data.delivery_method);
  const message = [
    `Hello Enyimba Tech Hub, I've just placed order ${data.order_number}:`,
    "",
    ...data.order_items.map(
      (item, index) =>
        `${index + 1}. ${item.product_name} (${item.product_condition}) × ${item.quantity} — ${formatNaira(item.line_total)}`,
    ),
    "",
    `Total: ${formatNaira(data.total)}`,
    `Delivery: ${delivery?.label ?? ""}`,
    `Name: ${data.recipient_name}`,
  ].join("\n");

  return (
    <div
      className={`${container} grid gap-6 py-8 sm:py-12 lg:grid-cols-[1fr_22rem] lg:items-start`}
    >
      <section className="rounded-2xl border bg-card shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-4">
          <div>
            <h2 className="text-lg font-extrabold">Order {data.order_number}</h2>
            <p className="text-sm text-muted-foreground">Placed {formatDate(data.created_at)}</p>
          </div>
          <span className="rounded-full bg-accent px-3 py-1 text-sm font-bold text-brand">
            {orderStatusLabel[data.status]}
          </span>
        </div>
        <ul className="divide-y">
          {data.order_items.map((item) => (
            <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 px-6 py-4">
              <span className="min-w-0">
                <span className="block font-bold">{item.product_name}</span>
                <span className="block text-sm text-muted-foreground">
                  {item.product_condition} · Quantity {item.quantity}
                </span>
              </span>
              <span className="font-extrabold tabular-nums">{formatNaira(item.line_total)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between gap-4 border-t px-6 py-4">
          <span className="font-bold">Total</span>
          <span className="text-2xl font-extrabold tabular-nums">{formatNaira(data.total)}</span>
        </div>
      </section>

      <aside className="space-y-4">
        <section className="rounded-2xl border bg-card p-6 shadow-card">
          <h2 className="text-lg font-extrabold">Delivery & payment</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Delivery</dt>
              <dd className="font-semibold">{delivery?.label}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">For</dt>
              <dd className="font-semibold">
                {data.recipient_name} · {data.phone}
              </dd>
            </div>
            {data.delivery_address && (
              <div>
                <dt className="text-muted-foreground">Address</dt>
                <dd className="font-semibold">{data.delivery_address}</dd>
              </div>
            )}
            {payment && (
              <div>
                <dt className="text-muted-foreground">Payment</dt>
                <dd className="font-semibold">
                  {paymentMethodLabel[payment.method]} · {paymentStatusLabel[payment.status]}
                </dd>
              </div>
            )}
          </dl>
        </section>

        {data.status === "pending" && (
          <>
            <Button asChild variant="highlight" size="xl" className="w-full">
              <a href={whatsappLink(message)} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                Confirm on WhatsApp
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xl"
              className="w-full"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate()}
            >
              {cancel.isPending ? "Cancelling…" : "Cancel this order"}
            </Button>
            {cancel.isError && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {errorMessage(cancel.error, "We couldn't cancel this order. Please try again.")}
              </p>
            )}
          </>
        )}
      </aside>
    </div>
  );
}
