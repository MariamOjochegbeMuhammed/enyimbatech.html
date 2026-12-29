import { Link } from "@tanstack/react-router";
import { Clock, Mail, MapPin, Phone, Zap } from "lucide-react";

import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-highlight text-highlight-foreground">
              <Zap className="size-5 fill-current" />
            </span>
            <span className="text-lg font-extrabold">{site.name}</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-muted">{site.altTagline}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {site.socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-navy-foreground/20 px-3 py-1 text-xs font-medium text-navy-muted transition-colors hover:border-highlight hover:text-highlight"
              >
                {social.label}
              </a>
            ))}
          </div>
          <p className="mt-3 text-xs text-navy-muted">{site.handle}</p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-highlight">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-muted">
            <li>
              <Link to="/shop" className="hover:text-navy-foreground">
                Shop gadgets
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-navy-foreground">
                Your cart
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-navy-foreground">
                About us
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-navy-foreground">
                Visit or contact us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-highlight">Find us</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-muted">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-highlight" />
              <span>{site.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-highlight" />
              <a href={site.phoneHref} className="hover:text-navy-foreground">
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-highlight" />
              <a href={`mailto:${site.email}`} className="break-all hover:text-navy-foreground">
                {site.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-highlight" />
              <span>Mon – Sat: 8:30 AM – 6:30 PM · Sunday: Closed</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-navy-muted sm:px-6">
          © 2026 {site.name}. {site.tagline}
        </p>
      </div>
    </footer>
  );
}
