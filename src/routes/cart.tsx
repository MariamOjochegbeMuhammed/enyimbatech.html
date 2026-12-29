import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Lock, ShoppingBag, Trash2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { SignInButtons } from "@/components/account-menu";
import { useCart } from "@/components/cart-provider";
import { container, PageHeader } from "@/components/page-header";
import { ConditionBadge, ProductImage } from "@/components/product-card";
import { QuantityStepper } from "@/components/quantity-stepper";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { useAccount, useUserId } from "@/hooks/use-store";
import { supabase } from "@/integrations/supabase/client";
import { buildOrderMessage, deliveryOptions, maxQty, type DeliveryId } from "@/lib/cart";
import { errorMessage } from "@/lib/orders";
import { formatNaira, whatsappLink } from "@/lib/site";

const title = "Your Cart & Checkout — Enyimba Tech Hub";
const description =
  "Review your gadgets, choose delivery in Aba, store pickup or nationwide waybill, and place your order with Enyimba Tech Hub.";

export const Route = createFileRoute("/cart")({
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
  component: CartPage,
});

function CartPage() {
  const { items, total, count, ready, setQty, clear, refresh } = useCart();
  const userId = useUserId();
  const account = useAccount();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [delivery, setDelivery] = useState<DeliveryId>("aba");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const [showErrors, setShowErrors] = useState(false);

  const addresses = useQuery({
    queryKey: ["addresses", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("delivery_addresses")
        .select("id, label, recipient_name, phone, address, is_default")
        .order("is_default", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Start from what the customer saved, without overwriting what they have typed.
  const [prefilled, setPrefilled] = useState(false);
  useEffect(() => {
    if (prefilled || !account.data || !addresses.isSuccess) return;
    const saved = addresses.data[0];
    setName((current) => current || saved?.recipient_name || account.data.fullName);
    setPhone((current) => current || saved?.phone || account.data.phone);
    setAddress((current) => current || saved?.address || "");
    setPrefilled(true);
  }, [prefilled, account.data, addresses.isSuccess, addresses.data]);

  const needsAddress = delivery !== "pickup";
  const nameMissing = !name.trim();
  const addressMissing = needsAddress && !address.trim();
  const phoneMissing = !!userId && phone.trim().length < 7;
  const overStock = items.filter((item) => item.qty > maxQty(item.product.stock));
  const blocked = nameMissing || addressMissing || phoneMissing;

  const placeOrder = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("Sign in to place an order");
      const { data: orderId, error } = await supabase.rpc("place_order", {
        _delivery_method: delivery,
        _recipient_name: name,
        _phone: phone,
        _delivery_address: needsAddress ? address : "",
        _note: note,
      });
      if (error) throw error;

      // Keeping the details for next time is a convenience: the order stands either way.
      if (!account.data?.fullName || !account.data.phone) {
        await supabase.from("customer_profiles").upsert(
          {
            user_id: userId,
            full_name: account.data?.fullName || name.trim(),
            phone: account.data?.phone || phone.trim(),
          },
          { onConflict: "user_id" },
        );
      }
      if (saveAddress && needsAddress) {
        await supabase.from("delivery_addresses").insert({
          user_id: userId,
          recipient_name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          is_default: (addresses.data?.length ?? 0) === 0,
        });
      }
      return orderId;
    },
    onSuccess: async (orderId) => {
      await Promise.all([
        refresh(),
        queryClient.invalidateQueries({ queryKey: ["orders"] }),
        queryClient.invalidateQueries({ queryKey: ["addresses"] }),
        queryClient.invalidateQueries({ queryKey: ["account"] }),
      ]);
      await navigate({ to: "/account/orders/$orderId", params: { orderId } });
    },
    onError: () => {
      void refresh();
    },
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (blocked || overStock.length > 0) {
      setShowErrors(true);
      return;
    }
    if (userId) {
      placeOrder.mutate();
      return;
    }
    const message = buildOrderMessage({
      items,
      name,
      delivery,
      address: needsAddress ? address : "",
      note,
    });
    window.open(whatsappLink(message), "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <PageHeader
        crumb="Cart"
        title="Your cart"
        description="Review your order, tell us where it's going, and place it. No online payment needed — within Aba you pay after inspecting your gadget."
      />

      <div className={`${container} py-8 sm:py-12`}>
        {!ready ? (
          <p className="py-16 text-center text-sm text-muted-foreground" role="status">
            Loading your cart…
          </p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl border border-dashed bg-card px-6 py-20 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
              <ShoppingBag className="size-7 text-muted-foreground" />
            </span>
            <h2 className="mt-5 text-2xl font-extrabold">Your cart is empty</h2>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              Find a phone, laptop or accessory you like and it will show up here.
            </p>
            <Button asChild variant="highlight" size="xl" className="mt-7">
              <Link to="/shop">Shop Gadgets</Link>
            </Button>
          </div>
        ) : (
          <form
            onSubmit={submit}
            noValidate
            className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-start"
          >
            <div className="space-y-6">
              <section className="rounded-2xl border bg-card shadow-card">
                <div className="flex items-center justify-between gap-4 border-b px-4 py-4 sm:px-6">
                  <h2 className="text-lg font-extrabold">
                    1. Your gadgets{" "}
                    <span className="font-medium text-muted-foreground">({count})</span>
                  </h2>
                  <button
                    type="button"
                    onClick={clear}
                    className="text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-destructive hover:underline"
                  >
                    Empty cart
                  </button>
                </div>
                <ul className="divide-y">
                  {items.map(({ product, qty, lineTotal }) => {
                    const limit = maxQty(product.stock);
                    return (
                      <li key={product.id} className="flex gap-4 p-4 sm:p-6">
                        <Link
                          to="/product/$productId"
                          params={{ productId: product.slug }}
                          className="size-20 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-24"
                          aria-label={`View ${product.name}`}
                        >
                          <ProductImage product={product} size={192} className="size-full" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col gap-3">
                          <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                            <div className="min-w-0">
                              <Link
                                to="/product/$productId"
                                params={{ productId: product.slug }}
                                className="block font-bold leading-snug hover:text-brand"
                              >
                                {product.name}
                              </Link>
                              <ConditionBadge condition={product.condition} className="mt-2" />
                            </div>
                            <p className="text-right font-extrabold tabular-nums">
                              {formatNaira(lineTotal)}
                            </p>
                          </div>
                          {qty > limit && (
                            <p role="alert" className="text-sm font-medium text-destructive">
                              {limit === 0
                                ? "This just sold out. Please remove it to continue."
                                : `Only ${limit} left. Please reduce the quantity.`}
                            </p>
                          )}
                          <div className="flex items-center justify-between gap-3">
                            <QuantityStepper
                              value={qty}
                              onChange={(next) => setQty(product, next)}
                              label={product.name}
                              max={limit}
                            />
                            <button
                              type="button"
                              onClick={() => setQty(product, 0)}
                              aria-label={`Remove ${product.name} from cart`}
                              className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>

              <section className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
                <h2 className="text-lg font-extrabold">2. Delivery</h2>
                <RadioGroup
                  value={delivery}
                  onValueChange={(value) => {
                    const option = deliveryOptions.find((item) => item.id === value);
                    if (option) setDelivery(option.id);
                  }}
                  className="mt-4 gap-3"
                  aria-label="Delivery method"
                >
                  {deliveryOptions.map((option) => (
                    <Label
                      key={option.id}
                      htmlFor={`delivery-${option.id}`}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${delivery === option.id ? "border-brand bg-accent" : "hover:border-brand/50"}`}
                    >
                      <RadioGroupItem
                        value={option.id}
                        id={`delivery-${option.id}`}
                        className="mt-0.5"
                      />
                      <span>
                        <span className="block text-sm font-bold">{option.label}</span>
                        <span className="mt-1 block text-sm font-normal leading-relaxed text-muted-foreground">
                          {option.hint}
                        </span>
                      </span>
                    </Label>
                  ))}
                </RadioGroup>
              </section>

              <section className="rounded-2xl border bg-card p-4 shadow-card sm:p-6">
                <h2 className="text-lg font-extrabold">3. Your details</h2>

                {needsAddress && addresses.data && addresses.data.length > 0 && (
                  <div
                    className="mt-4 flex flex-wrap gap-2"
                    role="group"
                    aria-label="Saved addresses"
                  >
                    {addresses.data.map((saved) => (
                      <button
                        key={saved.id}
                        type="button"
                        onClick={() => {
                          setName(saved.recipient_name);
                          setPhone(saved.phone);
                          setAddress(saved.address);
                        }}
                        className="rounded-full border bg-card px-3.5 py-2 text-sm font-semibold transition-colors hover:border-brand"
                      >
                        Use “{saved.label}”
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 grid gap-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="cart-name">Full name</Label>
                      <Input
                        id="cart-name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                        maxLength={80}
                        className="h-11"
                        aria-invalid={showErrors && nameMissing}
                        aria-describedby={showErrors && nameMissing ? "cart-name-error" : undefined}
                      />
                      {showErrors && nameMissing && (
                        <p id="cart-name-error" className="text-sm font-medium text-destructive">
                          Please enter your name.
                        </p>
                      )}
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="cart-phone">Phone number</Label>
                      <Input
                        id="cart-phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        autoComplete="tel"
                        maxLength={20}
                        className="h-11"
                        aria-invalid={showErrors && phoneMissing}
                        aria-describedby={
                          showErrors && phoneMissing ? "cart-phone-error" : undefined
                        }
                      />
                      {showErrors && phoneMissing && (
                        <p id="cart-phone-error" className="text-sm font-medium text-destructive">
                          Please enter a phone number we can reach you on.
                        </p>
                      )}
                    </div>
                  </div>
                  {needsAddress && (
                    <div className="grid gap-2">
                      <Label htmlFor="cart-address">
                        {delivery === "aba"
                          ? "Delivery address in Aba"
                          : "City and delivery address"}
                      </Label>
                      <Input
                        id="cart-address"
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                        autoComplete="street-address"
                        maxLength={160}
                        className="h-11"
                        placeholder={delivery === "aba" ? "e.g. Ogbor Hill" : "e.g. Umuahia"}
                        aria-invalid={showErrors && addressMissing}
                        aria-describedby={
                          showErrors && addressMissing ? "cart-address-error" : undefined
                        }
                      />
                      {showErrors && addressMissing && (
                        <p id="cart-address-error" className="text-sm font-medium text-destructive">
                          Please tell us where to deliver.
                        </p>
                      )}
                      {userId && (
                        <Label
                          htmlFor="cart-save-address"
                          className="mt-1 flex cursor-pointer items-center gap-2.5 text-sm font-normal text-muted-foreground"
                        >
                          <Checkbox
                            id="cart-save-address"
                            checked={saveAddress}
                            onCheckedChange={(checked) => setSaveAddress(checked === true)}
                          />
                          Save this address to my account
                        </Label>
                      )}
                    </div>
                  )}
                  <div className="grid gap-2">
                    <Label htmlFor="cart-note">
                      Note <span className="font-normal text-muted-foreground">(optional)</span>
                    </Label>
                    <Textarea
                      id="cart-note"
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      maxLength={300}
                      rows={3}
                      placeholder="Preferred colour, swap request, best time to call…"
                    />
                  </div>
                </div>
              </section>
            </div>

            <aside className="rounded-2xl bg-navy p-6 text-navy-foreground lg:sticky lg:top-24">
              <h2 className="text-lg font-extrabold">Order summary</h2>
              <dl className="mt-5 space-y-3 text-sm">
                {items.map(({ product, qty, lineTotal }) => (
                  <div key={product.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                    <dt className="truncate text-navy-muted">
                      {product.name} × {qty}
                    </dt>
                    <dd className="font-semibold tabular-nums">{formatNaira(lineTotal)}</dd>
                  </div>
                ))}
                <div className="flex justify-between gap-3 border-t border-navy-foreground/10 pt-3">
                  <dt className="text-navy-muted">Delivery</dt>
                  <dd className="text-right font-semibold">
                    {delivery === "pickup" ? "Free pickup" : "Confirmed on WhatsApp"}
                  </dd>
                </div>
                <div className="flex items-end justify-between gap-3 border-t border-navy-foreground/10 pt-4">
                  <dt className="text-base font-bold">Total</dt>
                  <dd className="text-2xl font-extrabold tabular-nums text-highlight">
                    {formatNaira(total)}
                  </dd>
                </div>
              </dl>

              {userId ? (
                <Button
                  type="submit"
                  variant="highlight"
                  size="xl"
                  className="mt-6 h-14 w-full"
                  disabled={placeOrder.isPending}
                >
                  {placeOrder.isPending ? "Placing your order…" : "Place order"}
                </Button>
              ) : (
                <div className="mt-6 space-y-4">
                  <div className="rounded-xl bg-card p-4 text-card-foreground">
                    <p className="text-sm font-bold">Sign in to place your order</p>
                    <p className="mb-3 mt-1 text-xs leading-relaxed text-muted-foreground">
                      Your cart comes with you, and you can track the order in your account.
                    </p>
                    <SignInButtons callbackURL="/cart" />
                  </div>
                  <Button type="submit" variant="outline-navy" size="xl" className="w-full">
                    <WhatsAppIcon />
                    Or send order on WhatsApp
                  </Button>
                </div>
              )}

              {showErrors && (blocked || overStock.length > 0) && (
                <p role="alert" className="mt-3 text-sm font-medium text-highlight">
                  {overStock.length > 0
                    ? "Please fix the stock problems in your cart first."
                    : "Please complete your details above first."}
                </p>
              )}
              {placeOrder.isError && (
                <p role="alert" className="mt-3 text-sm font-medium text-highlight">
                  {errorMessage(
                    placeOrder.error,
                    "We couldn't place your order. Please try again.",
                  )}
                </p>
              )}
              <p className="mt-4 flex gap-2 text-xs leading-relaxed text-navy-muted">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                Nothing is charged here. We confirm availability with you, and within Aba you pay
                after inspecting your gadget.
              </p>
              <Link
                to="/shop"
                className="mt-5 block text-center text-sm font-semibold text-navy-muted underline-offset-4 hover:text-navy-foreground hover:underline"
              >
                Continue shopping
              </Link>
            </aside>
          </form>
        )}
      </div>
    </>
  );
}
