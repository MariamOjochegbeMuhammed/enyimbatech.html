import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  MessageCircle,
  MousePointerClick,
  PackageCheck,
  Quote,
  RefreshCw,
  ShieldCheck,
  Star,
  Truck,
  Wallet,
} from "lucide-react";

import heroImage from "@/assets/hero.jpg.asset.json";
import { container, Eyebrow, SectionHeading } from "@/components/page-header";
import { ProductCard, ProductImage } from "@/components/product-card";
import { RouteError, RouteNotFound } from "@/components/route-states";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { catalogQueryOptions } from "@/lib/products";
import { services, testimonials } from "@/lib/services";
import { formatNaira, site, whatsappLink } from "@/lib/site";

const title = "Enyimba Tech Hub — Authentic Gadgets in Aba";
const description =
  "Brand-new and UK-used smartphones, laptops and original accessories in Aba. 100% tested, fair prices, doorstep delivery across Abia and Nigeria.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQueryOptions),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const trust = [
  { icon: ShieldCheck, title: "100% tested", text: "20-point hardware check" },
  { icon: BadgeCheck, title: "90-day warranty", text: "On clean UK-used devices" },
  { icon: Wallet, title: "Pay on delivery", text: "Inspect first, within Aba" },
  { icon: PackageCheck, title: "Nationwide waybill", text: "Securely packaged" },
];

const steps = [
  {
    icon: MousePointerClick,
    title: "Pick your gadget",
    text: "Browse clear prices and honest condition notes, then add what you want to your cart.",
  },
  {
    icon: MessageCircle,
    title: "Send your order on WhatsApp",
    text: "Your cart goes straight to our team, who confirm availability and delivery with you.",
  },
  {
    icon: Truck,
    title: "Inspect, then pay",
    text: "Within Aba, check that everything works before you make your transfer.",
  },
];

function Index() {
  const { data: catalog } = useSuspenseQuery(catalogQueryOptions);
  const { categories, products } = catalog;
  const picks = products.filter((product) => product.featured);
  const featured = (picks.length > 0 ? picks : products).slice(0, 4);
  const heroPick = featured[0];
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-navy-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 size-[36rem] rounded-full bg-brand/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-52 -left-32 size-[28rem] rounded-full bg-highlight/15 blur-3xl"
        />
        <div
          className={`${container} relative grid items-center gap-12 pb-28 pt-12 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-36 lg:pt-20`}
        >
          <div>
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3.5 py-1.5 text-xs font-semibold text-navy-muted">
              <MapPin className="size-3.5 shrink-0 text-highlight" />
              <span className="truncate">{site.tagline}</span>
            </p>
            <h1 className="mt-6 text-[2.125rem] font-extrabold leading-[1.06] sm:text-5xl lg:text-[3.125rem]">
              Upgrade Your Tech{" "}
              <span className="block text-highlight lg:whitespace-nowrap">Without the Stress.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-navy-muted sm:text-lg">
              From brand-new smartphones and laptops to original chargers and accessories, get 100%
              tested and verified gadgets right here in Aba—with doorstep delivery across Abia and
              Nigeria.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="highlight" size="xl" className="h-14 px-8">
                <Link to="/shop">
                  Shop Gadgets
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="outline-navy" size="xl" className="h-14 px-8">
                <a href={whatsappLink()} target="_blank" rel="noreferrer">
                  <WhatsAppIcon />
                  Chat on WhatsApp
                </a>
              </Button>
            </div>
            <div className="mt-9 flex items-center gap-4 border-t border-navy-foreground/10 pt-6">
              <div className="flex gap-0.5 text-highlight" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} className="size-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-navy-muted">
                Trusted by students, professionals and hustlers across Abia
              </p>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <img
              src={heroImage.url}
              alt="Smartphone, laptop, earbuds, power bank and charger arranged on a navy surface"
              width={1472}
              height={1104}
              fetchPriority="high"
              className="aspect-[4/3] w-full rounded-[2rem] border border-navy-foreground/10 object-cover shadow-2xl"
            />
            <div className="absolute -left-2 top-6 rounded-2xl bg-highlight px-4 py-3 text-highlight-foreground shadow-glow sm:-left-6">
              <p className="text-[0.6875rem] font-bold uppercase tracking-wider">
                No fakes. No clones.
              </p>
              <p className="text-base font-extrabold leading-tight sm:text-lg">
                100% tested devices
              </p>
            </div>
            {heroPick && (
              <Link
                to="/product/$productId"
                params={{ productId: heroPick.slug }}
                className="absolute -bottom-6 right-3 flex items-center gap-3 rounded-2xl bg-card p-2.5 pr-4 text-card-foreground shadow-lift transition-transform hover:-translate-y-0.5 sm:right-6"
              >
                <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                  <ProductImage product={heroPick} size={112} priority className="size-full" />
                </span>
                <span>
                  <span className="block text-xs font-semibold text-muted-foreground">
                    {heroPick.name}
                  </span>
                  <span className="block text-base font-extrabold">
                    {formatNaira(heroPick.price)}
                  </span>
                </span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className={`${container} relative z-10 -mt-14`}>
        <ul className="grid grid-cols-2 divide-border overflow-hidden rounded-2xl border bg-card shadow-lift lg:grid-cols-4 lg:divide-x">
          {trust.map((item) => (
            <li key={item.title} className="flex items-center gap-3 p-4 sm:p-6">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-brand sm:size-11">
                <item.icon className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-tight">{item.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{item.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${container} pt-16 md:pt-24`}>
        <SectionHeading eyebrow="Shop by category" title="Find exactly what you came for" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {categories.map((category) => {
            const thumb = products.find((product) => product.categorySlug === category.slug);
            return (
              <Link
                key={category.id}
                to="/shop"
                search={{ category: category.slug }}
                className="group flex items-center justify-between gap-4 rounded-2xl border bg-card p-4 shadow-card transition-colors hover:border-brand sm:p-5"
              >
                <span className="block min-w-0">
                  <span className="block text-lg font-extrabold leading-snug">{category.name}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">{category.blurb}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand">
                    Shop now
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
                {thumb && (
                  <span className="size-24 shrink-0 overflow-hidden rounded-xl bg-secondary sm:size-28">
                    <ProductImage
                      product={thumb}
                      size={224}
                      className="size-full transition-transform duration-500 group-hover:scale-110"
                    />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </section>

      <section className={`${container} py-16 md:py-24`}>
        <SectionHeading
          eyebrow="In store now"
          title="Popular picks this week"
          action={
            <Button asChild variant="outline" className="h-10">
              <Link to="/shop">
                View all gadgets
                <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className={`${container} grid gap-4 lg:grid-cols-[1.5fr_1fr]`}>
        <div className="relative isolate overflow-hidden rounded-3xl bg-navy p-7 text-navy-foreground sm:p-10">
          <img
            src={heroImage.url}
            alt=""
            loading="lazy"
            width={1472}
            height={1104}
            className="absolute inset-0 -z-20 size-full object-cover opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-r from-navy via-navy/90 to-navy/30"
          />
          <span className="inline-flex items-center gap-2 rounded-full bg-highlight px-3 py-1 text-xs font-bold uppercase tracking-wider text-highlight-foreground">
            <RefreshCw className="size-3.5" />
            Swap & Upgrade
          </span>
          <h2 className="mt-5 max-w-md text-3xl font-extrabold leading-tight sm:text-4xl">
            Trade in your old device. Pay only the balance.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-navy-muted sm:text-base">
            Bring your old working phone or laptop and pay the balance for a newer model.
          </p>
          <Button asChild variant="highlight" size="xl" className="mt-7">
            <a
              href={whatsappLink(
                "Hello Enyimba Tech Hub, I'd like to swap my current device for an upgrade.",
              )}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon />
              Get a swap quote
            </a>
          </Button>
        </div>

        <div className="flex flex-col justify-between rounded-3xl bg-highlight p-7 text-highlight-foreground sm:p-10">
          <div>
            <Truck className="size-10" />
            <h2 className="mt-5 text-3xl font-extrabold leading-tight">Same-day delivery in Aba</h2>
            <p className="mt-3 text-sm font-medium leading-relaxed sm:text-base">
              Order before 3:00 PM and receive your item anywhere in Aba — Ariaria, Ogbor Hill,
              Osisioma, GRA — the same day.
            </p>
          </div>
          <Button asChild size="xl" className="mt-7 self-start">
            <Link to="/shop">
              Order today
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className={`${container} py-16 md:py-24`}>
        <SectionHeading eyebrow="Why choose us" title={site.altTagline} />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {services.map((service, index) => (
            <div
              key={service.title}
              className={`rounded-2xl border bg-card p-6 shadow-card ${index < 3 ? "lg:col-span-2" : "lg:col-span-3"}`}
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-navy text-highlight">
                <service.icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{service.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y bg-card">
        <div className={`${container} py-16 md:py-24`}>
          <SectionHeading eyebrow="How it works" title="Order in three easy steps" />
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-highlight">
                    <step.icon className="size-5" />
                  </span>
                  <span className="text-5xl font-extrabold leading-none text-border">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className={`${container} grid gap-8 py-16 md:py-24 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-14`}
      >
        <div>
          <Eyebrow>About us</Eyebrow>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">
            Built on Trust, Powered by Tech.
          </h2>
        </div>
        <div>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            Buying a gadget shouldn't feel like a gamble. At Enyimba Tech Hub, we started with a
            simple mission: to give students, professionals, and everyday hustlers in Aba a place
            where they can buy clean, authentic electronics without worrying about hidden faults or
            overpriced tags.
          </p>
          <Button asChild variant="link" className="mt-4 h-auto p-0 text-base font-bold text-brand">
            <Link to="/about">
              Read our story
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>

      <section className="bg-secondary">
        <div className={`${container} py-16 md:py-24`}>
          <SectionHeading eyebrow="Customer stories" title="Trusted across Abia" />
          <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
            {testimonials.map((testimonial) => (
              <figure
                key={testimonial.name}
                className="flex flex-col rounded-2xl border bg-card p-6 shadow-card sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <div className="flex gap-0.5 text-highlight" aria-label="5 out of 5 stars">
                    {[0, 1, 2, 3, 4].map((star) => (
                      <Star key={star} className="size-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="size-7 text-border" />
                </div>
                <blockquote className="mt-5 flex-1 text-[0.9375rem] leading-relaxed">
                  "{testimonial.quote}"
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t pt-5">
                  <span className="flex size-10 items-center justify-center rounded-full bg-navy text-sm font-bold text-highlight">
                    {testimonial.name.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{testimonial.name}</span>
                    <span className="block text-xs text-muted-foreground">{testimonial.place}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className={`${container} py-16 md:py-24`}>
        <div className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl bg-navy p-7 text-navy-foreground sm:p-12 lg:flex-row lg:items-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full bg-brand/30 blur-3xl"
          />
          <div className="relative max-w-xl">
            <h2 className="text-3xl font-extrabold leading-tight sm:text-4xl">
              Ready to upgrade? Come through or send a message.
            </h2>
            <p className="mt-4 text-navy-muted">
              {site.address}. Open Monday – Saturday, 8:30 AM – 6:30 PM.
            </p>
          </div>
          <div className="relative flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild variant="highlight" size="xl">
              <a href={whatsappLink()} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline-navy" size="xl">
              <Link to="/contact">Get directions</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
