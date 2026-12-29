import { formatNaira } from "@/lib/site";

export type CartLine = { id: string; qty: number };
export const MAX_QTY = 10;

type Priced = { id: string; name: string; condition: string; price: number };
export type CartItem<P extends Priced = Priced> = { product: P; qty: number; lineTotal: number };

const clamp = (qty: number) => Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));

/** The most of one product a customer may hold: what is in stock, up to the per-order limit. */
export function maxQty(stock: number) {
  return Math.max(0, Math.min(MAX_QTY, Math.floor(stock)));
}

export function setLineQty(lines: CartLine[], id: string, qty: number): CartLine[] {
  const next = clamp(qty);
  if (next === 0) return lines.filter((line) => line.id !== id);
  return lines.some((line) => line.id === id)
    ? lines.map((line) => (line.id === id ? { id, qty: next } : line))
    : [...lines, { id, qty: next }];
}

export function addLine(lines: CartLine[], id: string, qty = 1): CartLine[] {
  const current = lines.find((line) => line.id === id)?.qty ?? 0;
  return setLineQty(lines, id, current + qty);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

/** Pairs each line with its product; lines for products no longer sold are dropped. */
export function resolveCart<P extends Priced>(lines: CartLine[], catalogue: P[]): CartItem<P>[] {
  return lines.flatMap((line) => {
    const product = catalogue.find((item) => item.id === line.id);
    return product ? [{ product, qty: line.qty, lineTotal: product.price * line.qty }] : [];
  });
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.lineTotal, 0);
}

export const deliveryOptions = [
  {
    id: "aba",
    label: "Same-day delivery in Aba",
    hint: "Order before 3:00 PM. Inspect your gadget, then pay on delivery.",
  },
  {
    id: "pickup",
    label: "Pick up at our store",
    hint: "Suite 14, Tech Plaza, 42 Azikiwe Road, Aba.",
  },
  {
    id: "waybill",
    label: "Nationwide waybill",
    hint: "Secure packaging and fast shipping to any state.",
  },
] as const;

export type DeliveryId = (typeof deliveryOptions)[number]["id"];

export function parseLines(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((entry: unknown) => {
      if (typeof entry !== "object" || entry === null) return [];
      const { id, qty } = entry as { id?: unknown; qty?: unknown };
      return typeof id === "string" && typeof qty === "number" && clamp(qty) > 0
        ? [{ id, qty: clamp(qty) }]
        : [];
    });
  } catch {
    return [];
  }
}

export function buildOrderMessage(order: {
  items: CartItem[];
  name: string;
  delivery: DeliveryId;
  address: string;
  note: string;
  orderNumber?: string;
}) {
  const delivery = deliveryOptions.find((option) => option.id === order.delivery);
  const rows = order.items.map(
    (item, index) =>
      `${index + 1}. ${item.product.name} (${item.product.condition}) × ${item.qty} — ${formatNaira(item.lineTotal)}`,
  );
  return [
    order.orderNumber
      ? `Hello Enyimba Tech Hub, I've just placed order ${order.orderNumber}:`
      : "Hello Enyimba Tech Hub, I'd like to place this order:",
    "",
    ...rows,
    "",
    `Total: ${formatNaira(cartTotal(order.items))}`,
    `Delivery: ${delivery?.label ?? ""}`,
    `Name: ${order.name.trim()}`,
    ...(order.address.trim() ? [`Address: ${order.address.trim()}`] : []),
    ...(order.note.trim() ? [`Note: ${order.note.trim()}`] : []),
  ].join("\n");
}
