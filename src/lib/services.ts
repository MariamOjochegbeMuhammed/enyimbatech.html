import { PackageCheck, RefreshCw, ShieldCheck, Truck, Wallet, type LucideIcon } from "lucide-react";

export const services: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: RefreshCw,
    title: "Swap & Upgrade",
    text: "Bring your old working phone or laptop and pay the balance for a newer model.",
  },
  {
    icon: Truck,
    title: "Same-Day Aba Delivery",
    text: "Order before 3:00 PM and receive your item anywhere in Aba (Ariaria, Ogbor Hill, Osisioma, GRA) the same day.",
  },
  {
    icon: Wallet,
    title: "Pay-on-Delivery (Within Aba)",
    text: "Inspect your gadget and confirm everything works before making your transfer.",
  },
  {
    icon: PackageCheck,
    title: "Nationwide Waybill",
    text: "Secure packaging and fast shipping to Owerri, Port Harcourt, Umuahia, Enugu, Abuja, and Lagos.",
  },
  {
    icon: ShieldCheck,
    title: "90-Day Hardware Warranty",
    text: "Peace of mind on all clean UK-used devices.",
  },
];

export const testimonials = [
  {
    quote:
      "I bought my HP EliteBook for my NYSC and data analytics work from them. Battery lasts over 6 hours and the delivery to Ogbor Hill was super fast.",
    name: "Chinedu O.",
    place: "Aba",
  },
  {
    quote:
      "Finally a gadget plug in Aba that tells you the exact battery health and condition before you pay. Got my iPhone 13 spotless.",
    name: "Amaka E.",
    place: "Umungasi",
  },
  {
    quote:
      "Waybilled a Redmi phone to Umuahia and it arrived the next morning in perfect packaging. 10/10 service.",
    name: "Tobi A.",
    place: "Umuahia",
  },
];
