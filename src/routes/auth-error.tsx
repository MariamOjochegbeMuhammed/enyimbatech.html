import { createFileRoute, Link } from "@tanstack/react-router";

import { SignInButtons } from "@/components/account-menu";
import { container } from "@/components/page-header";

export const Route = createFileRoute("/auth-error")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { error?: string; error_description?: string } => {
    const result: { error?: string; error_description?: string } = {};
    const error = search["error"];
    const detail = search["error_description"];
    if (typeof error === "string" && error) result.error = error;
    if (typeof detail === "string" && detail) result.error_description = detail;
    return result;
  },
  head: () => ({
    meta: [
      { title: "Sign-in didn't complete — Enyimba Tech Hub" },
      { name: "description", content: "Your sign-in did not complete. You can try again." },
      { property: "og:title", content: "Sign-in didn't complete — Enyimba Tech Hub" },
      { property: "og:description", content: "Your sign-in did not complete. You can try again." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthError,
});

function AuthError() {
  const search = Route.useSearch();
  const denied = search.error === "access_denied";

  return (
    <div className={`${container} py-16 sm:py-24`}>
      <div className="mx-auto max-w-md rounded-3xl border bg-card px-6 py-12 text-center shadow-card">
        <h1 className="text-2xl font-extrabold">Sign-in didn't complete</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {denied
            ? "This account isn't allowed to sign in here. Please contact us if you think that's a mistake."
            : "Something interrupted your sign-in, so you are not signed in yet."}
        </p>
        {search.error_description && (
          <p className="mt-3 rounded-lg bg-secondary px-3 py-2 text-sm">
            {search.error_description}
          </p>
        )}
        <div className="mt-7">
          <SignInButtons callbackURL="/" signInLabel="Try signing in again" />
        </div>
        <Link
          to="/"
          className="mt-5 inline-block text-sm font-semibold text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Back to the home page
        </Link>
      </div>
    </div>
  );
}
