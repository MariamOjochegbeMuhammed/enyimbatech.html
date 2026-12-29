import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export const container = "mx-auto w-full max-w-6xl px-4 sm:px-6";

export function Eyebrow({ children, onNavy = false }: { children: ReactNode; onNavy?: boolean }) {
  return (
    <p
      className={`text-xs font-bold uppercase tracking-[0.18em] ${onNavy ? "text-highlight" : "text-brand"}`}
    >
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Breadcrumbs({ current, shop = false }: { current: string; shop?: boolean }) {
  const link = "transition-colors hover:text-navy-foreground";
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1.5 text-xs text-navy-muted"
    >
      <Link to="/" className={link}>
        Home
      </Link>
      <ChevronRight className="size-3.5" />
      {shop && (
        <>
          <Link to="/shop" className={link}>
            Shop
          </Link>
          <ChevronRight className="size-3.5" />
        </>
      )}
      <span aria-current="page" className="font-semibold text-navy-foreground">
        {current}
      </span>
    </nav>
  );
}

export function PageHeader({
  crumb,
  title,
  description,
}: {
  crumb: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-navy text-navy-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-48 size-[30rem] rounded-full bg-brand/25 blur-3xl"
      />
      <div className={`${container} relative py-10 sm:py-14`}>
        <Breadcrumbs current={crumb} />
        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-[1.1] sm:text-5xl">
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-navy-muted sm:text-base">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
