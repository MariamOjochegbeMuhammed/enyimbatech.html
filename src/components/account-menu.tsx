import {
  ManageAccountButton,
  SignInButton,
  SignOutButton,
  SignUpButton,
} from "@lovable.dev/lovable-auth-js";
import { Link, useLocation, useRouter } from "@tanstack/react-router";
import { Heart, LogOut, Package, Settings, User } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAccount } from "@/hooks/use-store";
import { lovable } from "@/integrations/lovable-client";

const AUTH_ERROR_PATH = "/auth-error";

/** Sign in and Create account, for wherever a signed-out visitor needs them. */
export function SignInButtons({
  callbackURL,
  layout = "stack",
  signInLabel = "Sign in",
}: {
  callbackURL?: string;
  layout?: "stack" | "row";
  signInLabel?: string;
}) {
  const router = useRouter();
  const location = useLocation();
  const target = callbackURL ?? (location.pathname === AUTH_ERROR_PATH ? "/" : location.href);
  const onSignedIn = () => {
    void router.invalidate();
  };

  return (
    <div className={layout === "row" ? "flex flex-col gap-3 sm:flex-row" : "grid gap-2"}>
      <SignInButton
        client={lovable.auth}
        callbackURL={target}
        errorCallbackURL={AUTH_ERROR_PATH}
        locale="en"
        onSignedIn={onSignedIn}
        render={(props, { error }) => (
          <div className="grid gap-2">
            <Button {...props} type="button" variant="highlight" size="xl">
              {signInLabel}
            </Button>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error.message}
              </p>
            )}
          </div>
        )}
      />
      <SignUpButton
        client={lovable.auth}
        callbackURL={target}
        errorCallbackURL={AUTH_ERROR_PATH}
        locale="en"
        onSignedIn={onSignedIn}
        render={(props, { error }) => (
          <div className="grid gap-2">
            <Button {...props} type="button" variant="outline" size="xl">
              Create account
            </Button>
            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error.message}
              </p>
            )}
          </div>
        )}
      />
    </div>
  );
}

const item =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-60";

/** The signed-in customer's links, Manage account and Sign out. */
export function AccountLinks({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { data: session } = lovable.auth.useSession();
  const account = useAccount();
  const [error, setError] = useState<string | null>(null);
  if (!session) return null;

  const { user } = session;
  const name = account.data?.fullName || user.name || user.email || "Your account";

  return (
    <div className="grid gap-1">
      <div className="flex items-center gap-3 px-3 pb-3 pt-1">
        {user.image ? (
          <img src={user.image} alt="" className="size-10 shrink-0 rounded-full object-cover" />
        ) : (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-highlight">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold">{name}</span>
          {user.email && name !== user.email && (
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          )}
        </span>
      </div>
      <Link to="/account" className={item} onClick={onNavigate}>
        <Package className="size-4 text-brand" />
        My account & orders
      </Link>
      <Link to="/wishlist" className={item} onClick={onNavigate}>
        <Heart className="size-4 text-brand" />
        Wishlist
      </Link>
      <ManageAccountButton
        client={lovable.auth}
        locale="en"
        onError={(failure) => setError(failure.message)}
      >
        <button type="button" className={item}>
          <Settings className="size-4 text-brand" />
          Manage account
        </button>
      </ManageAccountButton>
      <SignOutButton
        client={lovable.auth}
        callbackURL="/"
        onSignedOut={() => {
          void router.invalidate();
        }}
        onError={(failure) => setError(failure.message)}
      >
        <button type="button" className={item}>
          <LogOut className="size-4 text-brand" />
          Sign out
        </button>
      </SignOutButton>
      {error && (
        <p role="alert" className="px-3 pt-1 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function AccountMenu() {
  const { data: session } = lovable.auth.useSession();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-10"
          aria-label={session ? "Your account" : "Sign in or create an account"}
        >
          {session?.user.image ? (
            <img src={session.user.image} alt="" className="size-6 rounded-full object-cover" />
          ) : (
            <User />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3">
        {session ? (
          <AccountLinks onNavigate={() => setOpen(false)} />
        ) : (
          <div className="grid gap-3 p-1">
            <div>
              <p className="text-sm font-bold">Your Enyimba account</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Track orders, save delivery details and keep a wishlist.
              </p>
            </div>
            <SignInButtons />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
