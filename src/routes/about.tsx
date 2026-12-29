import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { container, PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/services";

const title = "About Us — Enyimba Tech Hub";
const description =
  "Built on trust, powered by tech. Learn how Enyimba Tech Hub checks every device and backs it with real warranties and human support in Aba.";

export const Route = createFileRoute("/about")({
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
  component: About,
});

const stats = [
  { value: "20-point", label: "hardware check on every UK-used device" },
  { value: "90 days", label: "hardware warranty on clean UK-used devices" },
  { value: "Full", label: "manufacturer warranty on brand-new devices" },
];

function About() {
  return (
    <>
      <PageHeader
        crumb="About"
        title="Built on Trust, Powered by Tech."
        description="Genuine Devices. Fair Prices. Delivered Nationwide."
      />

      <section
        className={`${container} grid gap-10 py-12 sm:py-16 lg:grid-cols-[1.4fr_1fr] lg:gap-14`}
      >
        <div className="space-y-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
          <p>
            <span className="font-semibold text-foreground">
              Buying a gadget shouldn't feel like a gamble.
            </span>{" "}
            At Enyimba Tech Hub, we started with a simple mission: to give students, professionals,
            and everyday hustlers in Aba a place where they can buy clean, authentic electronics
            without worrying about hidden faults or overpriced tags.
          </p>
          <p>
            Every UK-used device goes through a strict 20-point hardware check before it hits our
            shelves, and every brand-new device comes with its full manufacturer warranty. Whether
            you are walking into our Azikiwe Road store or ordering online from Umuahia, Port
            Harcourt, or Lagos, you get quality tech backed by real human support.
          </p>
          <Button asChild variant="highlight" size="xl">
            <Link to="/shop">
              Shop Gadgets
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <dl className="space-y-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border bg-card p-6 shadow-card">
              <dt className="text-3xl font-extrabold text-brand">{stat.value}</dt>
              <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t bg-card">
        <div className={`${container} py-12 sm:py-16`}>
          <h2 className="text-3xl font-extrabold">What you get with us</h2>
          <ul className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {services.map((service) => (
              <li key={service.title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy text-highlight">
                  <service.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-bold">{service.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {service.text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
