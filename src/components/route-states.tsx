import { Link, useRouter } from "@tanstack/react-router";
import type { ErrorComponentProps } from "@tanstack/react-router";

import { container } from "@/components/page-header";
import { Button } from "@/components/ui/button";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className={`${container} flex flex-col items-center py-24 text-center`}>
      <h1 className="text-3xl font-extrabold">This page didn't load</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Something went wrong on our end. Please try again in a moment.
      </p>
      <Button
        className="mt-8 h-10"
        onClick={() => {
          router.invalidate();
          reset();
        }}
      >
        Try again
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className={`${container} flex flex-col items-center py-24 text-center`}>
      <h1 className="text-3xl font-extrabold">We couldn't find that</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        It may have been sold or the link is wrong. Have a look at what's in store now.
      </p>
      <Button asChild variant="highlight" size="xl" className="mt-8">
        <Link to="/shop">Back to the shop</Link>
      </Button>
    </div>
  );
}
