export const site = {
  name: "Enyimba Tech Hub",
  tagline: "Your Plug for Authentic Tech in the Heart of Aba.",
  altTagline: "Genuine Devices. Fair Prices. Delivered Nationwide.",
  address: "Suite 14, Tech Plaza, 42 Azikiwe Road, Aba, Abia State, Nigeria",
  phone: "+234 800 555 0192",
  phoneHref: "tel:+2348005550192",
  whatsappNumber: "2348005550192",
  email: "hello@enyimbatechhub.com.ng",
  hours: [
    { days: "Monday – Saturday", time: "8:30 AM – 6:30 PM" },
    { days: "Sunday", time: "Closed" },
  ],
  handle: "@enyimbatechhub",
  socials: [
    { label: "Instagram", href: "https://instagram.com/enyimbatechhub" },
    { label: "TikTok", href: "https://tiktok.com/@enyimbatechhub" },
    { label: "X", href: "https://x.com/enyimbatechhub" },
  ],
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatNaira(amount: number) {
  return `₦${String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
}
