import type { Database } from "@/integrations/supabase/types";

type Enums = Database["public"]["Enums"];
export type OrderStatus = Enums["order_status"];
export type PaymentStatus = Enums["payment_status"];
export type PaymentMethod = Enums["payment_method"];

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: "Pending confirmation",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** The steps an order moves through, in order; cancelled sits outside them. */
export const orderSteps: OrderStatus[] = ["pending", "confirmed", "out_for_delivery", "completed"];

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  pending: "Not yet paid",
  paid: "Paid",
  refunded: "Refunded",
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  pay_on_delivery: "Pay on delivery or pickup",
  bank_transfer: "Bank transfer before dispatch",
};

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

/** Turns a database error into something a customer can act on. */
export function errorMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message: unknown }).message;
    if (typeof message === "string" && message.length > 0 && message.length < 160) return message;
  }
  return fallback;
}
