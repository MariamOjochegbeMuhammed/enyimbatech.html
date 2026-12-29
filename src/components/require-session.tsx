import { Lock } from "lucide-react";
import type { ReactNode } from "react";

import { SignInButtons } from "@/components/account-menu";
import { container } from "@/components/page-header";
import { useAccount } from "@/hooks/use-store";
import { lovable } from "@/integrations/lovable-client";

function Notice({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className={`${container} py-12 sm:py-16`}>
      <div className="mx-auto flex max-w-md flex-col items-center rounded-3xl border bg-card px-6 py-12 text-center shadow-card">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent text-brand">
          <Lock className="size-6" />
        </span>
        <h2 className="mt-5 text-2xl font-extrabold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
        {children && <div className="mt-7 w-full">{children}</div>}
      </div>
    </div>
  );
}

function Loading() {
  return (
    <p className={`${container} py-20 text-center text-sm text-muted-foreground`} role="status">
      Loading…
    </p>
  );
}

/** Shows its children to signed-in customers and a sign-in prompt to everyone else. */
export function RequireSession({ children, reason }: { children: ReactNode; reason: string }) {
  const { data: session, isPending } = lovable.auth.useSession();
  if (session) return <>{children}</>;
  if (isPending) return <Loading />;
  return (
    <Notice title="Sign in to continue" text={reason}>
      <SignInButtons />
    </Notice>
  );
}

/** Shapes the screen only: the database rules are what keep customers out of admin data. */
export function RequireAdmin({ children }: { children: ReactNode }) {
  const account = useAccount();
  if (account.isPending) return <Loading />;
  if (account.isError) {
    return (
      <Notice title="We couldn't check your access" text="Please refresh the page to try again." />
    );
  }
  if (!account.data.isAdmin) {
    return (
      <Notice
        title="Admins only"
        text="This area is for Enyimba Tech Hub staff. Your account doesn't have access to it."
      />
    );
  }
  return <>{children}</>;
}
