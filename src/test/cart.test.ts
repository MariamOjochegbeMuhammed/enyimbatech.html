import { describe, expect, it } from "vitest";

import {
  addLine,
  buildOrderMessage,
  cartCount,
  cartTotal,
  MAX_QTY,
  maxQty,
  resolveCart,
  setLineQty,
} from "@/lib/cart";

const catalogue = [
  { id: "iphone-13", name: "iPhone 13 (128GB)", condition: "UK-Used", price: 620000 },
  { id: "freepods", name: "Oraimo FreePods 4", condition: "Brand New", price: 42000 },
];

describe("cart", () => {
  it("totals price times quantity across items", () => {
    const lines = addLine(addLine(addLine([], "iphone-13"), "freepods"), "freepods");
    expect(cartCount(lines)).toBe(3);
    expect(cartTotal(resolveCart(lines, catalogue))).toBe(704000);
  });

  it("caps a line at the maximum quantity and removes it at zero", () => {
    expect(addLine([{ id: "freepods", qty: MAX_QTY }], "freepods")).toEqual([
      { id: "freepods", qty: MAX_QTY },
    ]);
    expect(setLineQty([{ id: "freepods", qty: 2 }], "freepods", 0)).toEqual([]);
  });

  it("never lets a customer hold more than is in stock", () => {
    expect(maxQty(3)).toBe(3);
    expect(maxQty(0)).toBe(0);
    expect(maxQty(50)).toBe(MAX_QTY);
  });

  it("ignores lines for products that are no longer sold", () => {
    expect(resolveCart([{ id: "gone", qty: 1 }], catalogue)).toEqual([]);
  });

  it("writes the order, total and delivery choice into the WhatsApp message", () => {
    const items = resolveCart(
      [
        { id: "iphone-13", qty: 1 },
        { id: "freepods", qty: 2 },
      ],
      catalogue,
    );
    const message = buildOrderMessage({
      items,
      name: "Chinedu",
      delivery: "aba",
      address: "Ogbor Hill",
      note: "",
    });
    expect(message).toContain("1. iPhone 13 (128GB) (UK-Used) × 1 — ₦620,000");
    expect(message).toContain("2. Oraimo FreePods 4 (Brand New) × 2 — ₦84,000");
    expect(message).toContain("Total: ₦704,000");
    expect(message).toContain("Delivery: Same-day delivery in Aba");
    expect(message).not.toContain("Note:");
  });
});
