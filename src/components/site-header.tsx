import { Link } from "@tanstack/react-router";
import { Menu, Phone, ShoppingBag, Truck, Zap } from "lucide-react";
import { useState } from "react";

import { AccountLinks, AccountMenu, SignInButtons } from "@/components/account-menu";
import { useCart } from "@/components/cart-provider";
import { container } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { lovable } from "@/integrations/lovable-client";
import { site, whatsappLink } from "@/lib/site";

const links = [
  { to: "/", label: "Home" },
  { to: "/shop", label: "Shop" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-navy text-highlight">
        <Zap className="size-5 fill-current" />
      </span>
      <span className="text-lg font-extrabold tracking-tight">
        Enyimba <span className="text-brand">Tech Hub</span>
      </span>
    </span>
  );
}

function CartButton() {
  const { count, ready } = useCart();
  const label = ready && count > 0 ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart";
  return (
    <Button asChild variant="outline" size="icon" className="relative size-10">
      <Link to="/cart" aria-label={label}>
        <ShoppingBag />
        {ready && count > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-highlight px-1 text-[0.6875rem] font-bold text-highlight-foreground">
            {count}
          </span>
        )}
      </Link>
    </Button>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { data: session } = lovable.auth.useSession();

  return (
    <>
      <div className="bg-navy text-navy-foreground">
        <div className={`${container} flex h-9 items-center justify-between gap-4 text-xs`}>
          <p className="flex min-w-0 items-center gap-2 font-medium">
            <Truck className="size-3.5 shrink-0 text-highlight" />
            <span className="truncate">
              Same-day delivery in Aba on orders before 3:00 PM
              <span className="hidden text-navy-muted md:inline">
                {" "}
                · Pay on delivery within Aba
              </span>
            </span>
          </p>
          <a
            href={site.phoneHref}
            className="hidden shrink-0 items-center gap-1.5 font-semibold text-navy-muted transition-colors hover:text-highlight sm:flex"
          >
            <Phone className="size-3.5" />
            {site.phone}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md">
        <div className={`${container} flex h-16 items-center justify-between gap-3`}>
          <Link to="/" aria-label="Enyimba Tech Hub home" className="min-w-0">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.to === "/" }}
                className="relative rounded-md px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{
                  className:
                    "text-foreground after:absolute after:inset-x-3.5 after:-bottom-[0.9rem] after:h-0.5 after:rounded-full after:bg-highlight",
                }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Button asChild className="hidden h-10 lg:inline-flex">
              <a href={whatsappLink()} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
            </Button>
            <AccountMenu />
            <CartButton />

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-10 md:hidden"
                  aria-label="Open menu"
                >
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="flex w-80 max-w-[85vw] flex-col overflow-y-auto"
              >
                <SheetTitle className="px-4 pt-2">
                  <Logo />
                </SheetTitle>
                <nav className="mt-4 flex flex-col gap-1 px-4" aria-label="Mobile">
                  {links.map((link) => (
                    <Link
                      key={link.to}
                      to={link.to}
                      activeOptions={{ exact: link.to === "/" }}
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-3 py-3 text-base font-semibold text-foreground hover:bg-secondary"
                      activeProps={{ className: "bg-secondary" }}
                    >
                      {link.label}
                    </Link>
                  ))}
                  <Link
                    to="/cart"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-base font-semibold text-foreground hover:bg-secondary"
                    activeProps={{ className: "bg-secondary" }}
                  >
                    Your cart
                  </Link>
                </nav>
                <div className="mx-4 mt-4 border-t pt-4">
                  {session ? <AccountLinks onNavigate={() => setOpen(false)} /> : <SignInButtons />}
                </div>
                <div className="mt-auto space-y-3 border-t p-4">
                  <Button asChild variant="highlight" size="xl" className="w-full">
                    <a href={whatsappLink()} target="_blank" rel="noreferrer">
                      <WhatsAppIcon />
                      Chat on WhatsApp
                    </a>
                  </Button>
                  <Button asChild variant="outline" size="xl" className="w-full">
                    <a href={site.phoneHref}>
                      <Phone />
                      {site.phone}
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
