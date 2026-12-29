import { createFileRoute } from "@tanstack/react-router";
import { AtSign, Clock, Mail, MapPin, Phone } from "lucide-react";

import { container, PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { site, whatsappLink } from "@/lib/site";

const title = "Contact & Location — Enyimba Tech Hub";
const description =
  "Visit Enyimba Tech Hub at Suite 14, Tech Plaza, 42 Azikiwe Road, Aba, or chat with us on WhatsApp. Open Monday to Saturday, 8:30 AM – 6:30 PM.";

export const Route = createFileRoute("/contact")({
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
  component: Contact,
});

const mapsQuery = encodeURIComponent("42 Azikiwe Road, Aba, Abia State, Nigeria");

function Contact() {
  return (
    <>
      <PageHeader
        crumb="Contact"
        title="Visit us or send a message"
        description="Walk into our Azikiwe Road store, call, or chat on WhatsApp — a real person will answer."
      />
      <div className={`${container} py-8 sm:py-12`}>
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-4">
            <div className="rounded-2xl bg-navy p-7 text-navy-foreground">
              <h2 className="text-xl font-extrabold">Fastest way to reach us</h2>
              <p className="mt-2 text-sm text-navy-muted">
                Ask about availability, swap deals, or delivery to your area.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button asChild variant="highlight" size="xl">
                  <a href={whatsappLink()} target="_blank" rel="noreferrer">
                    <WhatsAppIcon />
                    Chat on WhatsApp
                  </a>
                </Button>
                <Button asChild variant="outline-navy" size="xl">
                  <a href={site.phoneHref}>
                    <Phone />
                    Call us
                  </a>
                </Button>
              </div>
            </div>

            <ul className="divide-y rounded-2xl border bg-card shadow-card">
              <li className="flex gap-4 p-5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-brand" />
                <div>
                  <h3 className="text-sm font-bold">Store address</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{site.address}</p>
                </div>
              </li>
              <li className="flex gap-4 p-5">
                <Phone className="mt-0.5 size-5 shrink-0 text-brand" />
                <div>
                  <h3 className="text-sm font-bold">Phone / WhatsApp</h3>
                  <a
                    href={site.phoneHref}
                    className="mt-1 block text-sm text-muted-foreground hover:text-brand"
                  >
                    {site.phone}
                  </a>
                </div>
              </li>
              <li className="flex gap-4 p-5">
                <Mail className="mt-0.5 size-5 shrink-0 text-brand" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold">Email</h3>
                  <a
                    href={`mailto:${site.email}`}
                    className="mt-1 block break-all text-sm text-muted-foreground hover:text-brand"
                  >
                    {site.email}
                  </a>
                </div>
              </li>
              <li className="flex gap-4 p-5">
                <Clock className="mt-0.5 size-5 shrink-0 text-brand" />
                <div className="flex-1">
                  <h3 className="text-sm font-bold">Opening hours</h3>
                  <dl className="mt-1 space-y-1 text-sm text-muted-foreground">
                    {site.hours.map((row) => (
                      <div key={row.days} className="flex justify-between gap-4">
                        <dt>{row.days}</dt>
                        <dd className="font-medium text-foreground">{row.time}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </li>
              <li className="flex gap-4 p-5">
                <AtSign className="mt-0.5 size-5 shrink-0 text-brand" />
                <div>
                  <h3 className="text-sm font-bold">Social media · {site.handle}</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {site.socials.map((social) => (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full border px-3 py-1 text-xs font-semibold hover:border-brand hover:text-brand"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              </li>
            </ul>
          </div>

          <div className="overflow-hidden rounded-2xl border bg-card shadow-card">
            <iframe
              title="Map showing Azikiwe Road, Aba"
              src={`https://www.google.com/maps?q=${mapsQuery}&output=embed`}
              loading="lazy"
              className="h-80 w-full border-0 lg:h-full lg:min-h-[32rem]"
            />
          </div>
        </div>
      </div>
    </>
  );
}
